#!/usr/bin/env node
/**
 * Free ($0/mo) Option 1 Outreach Sender via Existing Resend Free Plan (aidynamic.pro)
 * Reads data/leads/outreach-ready-batch.json, verifies Resend domain is verified before sending,
 * attaches RFC 8058 List-Unsubscribe + CAN-SPAM headers, and defaults to --dry-run.
 */
import fs from 'node:fs'
import path from 'node:path'
import {
  PUBLIC_WEBMAIL_DOMAINS,
  checkHoldLock,
  humanDelayMs,
  inspectOutboundEmail,
} from './lib/deliverability-guard.mjs'

const ROOT = path.resolve(import.meta.dirname, '..')
const BATCH_JSON = path.join(ROOT, 'data', 'leads', 'outreach-ready-batch.json')
const SENT_LOG = path.join(ROOT, 'data', 'leads', 'resend-sent-log.json')
const SUPPRESS_JSON = path.join(ROOT, 'data', 'leads', 'bounced-suppressed.json')

const ENV_LOCAL = path.join(ROOT, '.env.local')
if (fs.existsSync(ENV_LOCAL)) {
  for (const line of fs.readFileSync(ENV_LOCAL, 'utf8').split(/\r?\n/)) {
    const m = line.match(/^([A-Z0-9_]+)=(.*)$/)
    if (m && !process.env[m[1]]) {
      const val = m[2].replace(/^["']|["']$/g, '').trim()
      if (val && val !== '[SENSITIVE]') process.env[m[1]] = val
    }
  }
}

const RESEND_API_KEY = (process.env.RESEND_API_KEY || '').trim()
const SUPABASE_URL = (process.env.VITE_SUPABASE_URL || '').trim()
const SUPABASE_KEY = (process.env.VITE_SUPABASE_ANON_KEY || '').trim()
const FROM_EMAIL = (process.env.RESEND_FROM_EMAIL || 'Jasmel Acosta <jasmel@aidynamic.pro>').trim()
const SHOULD_SEND = process.argv.includes('--send')
const INCLUDE_PREVIOUSLY_CONTACTED = process.argv.includes('--include-contacted')
const SELF_TEST = process.argv.includes('--self-test')
const LIMIT = Number(process.env.OUTREACH_LIMIT || 15)

const PLACEHOLDER_RE = /(example\.com|mysite\.com|johndoe@|janedoe@|sample@|demo@|filler@|test@|mychart@|impallari@|119@mbchc|allianzassistance|wixpress|sentry|noreply|no-reply|donotreply|^1099@|^epleadings)/i

async function fetchContactedSupabaseEmails() {
  if (!SUPABASE_URL || !SUPABASE_KEY) return new Set()
  try {
    const r = await fetch(`${SUPABASE_URL}/rest/v1/aidynamic_leads?select=email,status`, {
      headers: { apikey: SUPABASE_KEY, Authorization: `Bearer ${SUPABASE_KEY}` },
    })
    const rows = await r.json()
    return new Set(
      (Array.isArray(rows) ? rows : [])
        .filter((x) => {
          const st = String(x.status || '').toLowerCase()
          const notes = String(x.notes || '').toLowerCase()
          return x.email && (['contacted', 'lost', 'booked', 'won', 'unsubscribed'].includes(st) || notes.includes('unsubscribed'))
        })
        .map((x) => String(x.email).toLowerCase())
    )
  } catch {
    return new Set()
  }
}

async function getDomainStatus(domainName) {
  if (!RESEND_API_KEY) return 'no_api_key'
  const r = await fetch('https://api.resend.com/domains', {
    headers: { Authorization: `Bearer ${RESEND_API_KEY}` },
  })
  const j = await r.json().catch(() => ({}))
  const match = (j.data || []).find((d) => d.name === domainName)
  return match ? match.status : 'not_registered'
}

async function main() {
  if (!fs.existsSync(BATCH_JSON)) {
    throw new Error(`Missing batch file: ${BATCH_JSON}. Run node scripts/personalize-aidp-outreach.mjs first.`)
  }
  const { batch = [] } = JSON.parse(fs.readFileSync(BATCH_JSON, 'utf8'))
  const alreadySent = new Set(
    fs.existsSync(SENT_LOG)
      ? (JSON.parse(fs.readFileSync(SENT_LOG, 'utf8')).sent || []).map((x) => String(x.email || '').toLowerCase())
      : []
  )
  const mbmbSentPath = path.resolve(ROOT, '..', 'MBMB-website', 'MARKETING', 'leads', 'mbmb-resend-sent-log.json')
  if (fs.existsSync(mbmbSentPath)) {
    const mbmbMap = JSON.parse(fs.readFileSync(mbmbSentPath, 'utf8'))
    for (const k of Object.keys(mbmbMap)) alreadySent.add(k.toLowerCase())
  }

  if (SELF_TEST) {
    if (!RESEND_API_KEY) throw new Error('Missing RESEND_API_KEY for --self-test.')
    const res = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${RESEND_API_KEY}` },
      body: JSON.stringify({
        from: FROM_EMAIL,
        to: ['jasmel@aidynamic.pro'],
        subject: 'AI Dynamic Pro DNS + ImprovMX Forwarding Self-Test',
        text: 'Resend verified send from jasmel@aidynamic.pro -> ImprovMX inbound forward check.',
      }),
    })
    const data = await res.json().catch(() => ({}))
    console.log(JSON.stringify({ mode: 'SELF_TEST', status: res.status, ok: res.ok, data }, null, 2))
    return
  }

  const suppressedEmails = new Set(
    fs.existsSync(SUPPRESS_JSON)
      ? (JSON.parse(fs.readFileSync(SUPPRESS_JSON, 'utf8')).emails || []).map((e) => String(e || '').toLowerCase().trim())
      : []
  )
  const seenBatchEmails = new Set()
  const supabaseContacted = INCLUDE_PREVIOUSLY_CONTACTED ? new Set() : await fetchContactedSupabaseEmails()
  const queue = batch
    .filter((item) => {
      const em = String(item.email || '').toLowerCase().trim()
      if (!em || PLACEHOLDER_RE.test(em) || alreadySent.has(em) || suppressedEmails.has(em) || supabaseContacted.has(em) || seenBatchEmails.has(em)) return false
      seenBatchEmails.add(em)
      return true
    })
    .slice(0, LIMIT)
  const senderDomain = (FROM_EMAIL.match(/@([^>\s]+)/) || [])[1] || 'aidynamic.pro'
  const domainStatus = await getDomainStatus(senderDomain)

  if (!SHOULD_SEND) {
    console.log(
      JSON.stringify(
        {
          mode: 'DRY_RUN',
          provider: 'resend',
          sender: FROM_EMAIL,
          domain: senderDomain,
          domainStatus,
          resendKeyPresent: Boolean(RESEND_API_KEY),
          skippedPreviouslyContacted: supabaseContacted.size,
          queuedCount: queue.length,
          preview: queue.slice(0, 5).map((x) => ({ to: x.email, business: x.business_name, subject: x.subject })),
        },
        null,
        2
      )
    )
    return
  }

  const hold = checkHoldLock(ROOT)
  if (hold.held && SHOULD_SEND) {
    throw new Error(`OUTREACH_HOLD active (${hold.file}): refusing live send until owner approves.`)
  }
  if (!RESEND_API_KEY) throw new Error('Missing RESEND_API_KEY in .env.local or environment.')
  if (domainStatus !== 'verified') {
    throw new Error(`Blocked: Resend domain "${senderDomain}" is currently "${domainStatus}" (must be "verified" first).`)
  }

  // Deliverability circuit breaker: sync live Resend bounces/complaints into suppression list and halt if >= 3%
  const recentRes = await fetch('https://api.resend.com/emails?limit=100', {
    headers: { Authorization: `Bearer ${RESEND_API_KEY}` },
  })
  if (recentRes.ok) {
    const recentJson = await recentRes.json()
    const rows = recentJson.data || []
    let aidpTotal = 0
    let aidpBounces = 0
    let aidpComplaints = 0
    let acctBounces = 0
    let acctComplaints = 0
    let syncedNew = false
    for (const r of rows) {
      const fromAddr = String(r.from || '').toLowerCase()
      const isAidp = fromAddr.includes(senderDomain.toLowerCase())
      if (isAidp) aidpTotal += 1
      if (r.last_event === 'bounced' || r.last_event === 'complained') {
        if (r.last_event === 'bounced') {
          acctBounces += 1
          if (isAidp) aidpBounces += 1
        }
        if (r.last_event === 'complained') {
          acctComplaints += 1
          if (isAidp) aidpComplaints += 1
        }
        for (const toAddr of r.to || []) {
          const clean = String(toAddr || '').toLowerCase().trim()
          if (clean && !suppressedEmails.has(clean)) {
            suppressedEmails.add(clean)
            syncedNew = true
          }
        }
      }
    }
    if (syncedNew) {
      fs.writeFileSync(
        SUPPRESS_JSON,
        JSON.stringify({ updated_at: new Date().toISOString(), emails: [...suppressedEmails].sort() }, null, 2),
        'utf8'
      )
    }
    const aidpBounceRate = aidpTotal ? (aidpBounces / aidpTotal) * 100 : 0
    const acctBounceRate = rows.length ? (acctBounces / rows.length) * 100 : 0
    if (acctComplaints > 0 || aidpComplaints > 0 || aidpBounceRate >= 3.0) {
      throw new Error(
        `CIRCUIT BREAKER TRIGGERED: ${senderDomain} bounce rate is ${aidpBounceRate.toFixed(1)}% ` +
          `(account-wide=${acctBounceRate.toFixed(1)}%, acctComplaints=${acctComplaints}). ` +
          `Cold --send is halted to protect aidynamic.pro / medicalbillingmb.com / cedexx.net.`
      )
    }
    if (acctBounceRate >= 3.0) {
      console.warn(
        `WARNING: Account-wide rolling bounce rate is ${acctBounceRate.toFixed(1)}% (driven by other sender domains), ` +
          `while ${senderDomain} is healthy at ${aidpBounceRate.toFixed(1)}% (${aidpBounces}/${aidpTotal}). Proceeding with caution.`
      )
    }
  }

  const results = []
  const sentDomains = new Set()
  for (const item of queue) {
    const dom = String(item.email || '').toLowerCase().split('@')[1] || ''
    if (dom && !PUBLIC_WEBMAIL_DOMAINS.has(dom) && sentDomains.has(dom)) {
      results.push({ email: item.email, ok: false, skipped: 'domain_cooldown_same_wave' })
      continue
    }
    const gate = inspectOutboundEmail({
      toEmail: item.email,
      subject: item.subject,
      textBody: item.text_body,
      isColdStep1: true,
      hasReplyThread: false,
      forbiddenBrandStrings: ['ai dynamic pro', 'ai dynamic.pro', '22+ production', '22 production'],
    })
    if (!gate.ok) {
      results.push({ email: item.email, ok: false, skipped: `deliverability_guard:${gate.issues.join(';')}` })
      continue
    }
    const res = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${RESEND_API_KEY}`,
      },
      body: JSON.stringify({
        from: FROM_EMAIL,
        to: [item.email],
        reply_to: 'jasmel@aidynamic.pro',
        subject: item.subject,
        text: item.text_body,
        headers: {
          'List-Unsubscribe': `<${item.unsubscribe_url}>`,
          'List-Unsubscribe-Post': 'List-Unsubscribe=One-Click',
        },
      }),
    })
    const data = await res.json().catch(() => ({}))
    const ok = res.ok && Boolean(data?.id)
    results.push({ email: item.email, ok, status: res.status, id: data?.id || null, error: data?.message || null })
    if (ok) {
      alreadySent.add(item.email.toLowerCase())
      if (dom && !PUBLIC_WEBMAIL_DOMAINS.has(dom)) sentDomains.add(dom)
      // Persist immediately after each accepted send so an interrupted run never double-sends
      fs.writeFileSync(
        SENT_LOG,
        JSON.stringify({ updatedAt: new Date().toISOString(), sent: [...alreadySent].map((email) => ({ email })), lastRun: results }, null, 2),
        'utf8'
      )
    }
    // Random human pacing (28-62s) instead of robotic 1.2s burst
    await new Promise((r) => setTimeout(r, humanDelayMs(28, 62)))
  }

  fs.writeFileSync(
    SENT_LOG,
    JSON.stringify({ updatedAt: new Date().toISOString(), sent: [...alreadySent].map((email) => ({ email })), lastRun: results }, null, 2),
    'utf8'
  )
  console.log(JSON.stringify({ mode: 'LIVE_SEND', provider: 'resend', attempted: results.length, succeeded: results.filter((r) => r.ok).length, results }, null, 2))
}

main().catch((err) => {
  console.error(err.message || err)
  process.exitCode = 1
})
