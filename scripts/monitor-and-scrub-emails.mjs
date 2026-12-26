#!/usr/bin/env node
/**
 * AI Dynamics Email Monitor & Bounce/Spam Scrubber
 * - Pulls live Resend Account 1 telemetry (GET /emails?limit=100)
 * - Flags permanent bounces, complaints, disposable/typo domains, system roles,
 *   broken/asset emails, placeholders, and non-MX domains
 * - Writes all blocked addresses into data/leads/bounced-suppressed.json (audit trail)
 * - Erases bounced/spam/invalid emails from active outreach pools (outreach-ready-batch,
 *   miami-b2b-leads-enriched email field, resend-sequence-state active contacts)
 * - Checks per-domain bounce rate (aidynamic.pro) separately from legacy alerts
 */
import fs from 'node:fs'
import path from 'node:path'
import dns from 'node:dns/promises'
import { isCleanDeliverableEmail } from './lib/deliverability-guard.mjs'

const ROOT = path.resolve(import.meta.dirname, '..')
const LEADS_DIR = path.join(ROOT, 'data', 'leads')
const ENRICHED_JSON = path.join(LEADS_DIR, 'miami-b2b-leads-enriched.json')
const HARVESTED_JSON = path.join(LEADS_DIR, 'miami-b2b-leads-harvested.json')
const BATCH_JSON = path.join(LEADS_DIR, 'outreach-ready-batch.json')
const SEQ_JSON = path.join(LEADS_DIR, 'resend-sequence-state.json')
const SUPPRESS_JSON = path.join(LEADS_DIR, 'bounced-suppressed.json')
const AUDIT_LOG = path.join(LEADS_DIR, 'scrub-audit-log.json')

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

const SPAM_ASSET_RX = /(wixpress|sentry|cloudflare|godaddy|squarespace|weebly|schema\.org|wordpress\.org|w3\.org|mysite\.com|domain\.com|email\.com|example\.com|johndoe|janedoe|filler@|sample@|demo@|test@|mychart@|checkin|medicalrecords|accessibility@|1099@|epleadings|allianzassistance|impallari@|119@mbchc|@ndiscovered\.com|@rfuenzalida\.com|@hilton\.com|@choicehotels\.com|@wyndham\.com|@mhs\.net|@pediatrix\.com|@medriteuc\.com|@hosteeva\.com|@kasa\.com|@pixelspread\.com|@akam\.com|\.(png|jpg|jpeg|webp|svg|gif|css|js)$)/i

const mxCache = new Map()
async function checkMx(email) {
  const dom = String(email || '').toLowerCase().split('@')[1] || ''
  if (!dom || !dom.includes('.')) return false
  if (mxCache.has(dom)) return mxCache.get(dom)
  try {
    const recs = await Promise.race([
      dns.resolveMx(dom),
      new Promise((_, rej) => setTimeout(() => rej(new Error('DNS_TIMEOUT')), 3500)),
    ])
    const ok = Array.isArray(recs) && recs.length > 0
    mxCache.set(dom, ok)
    return ok
  } catch {
    mxCache.set(dom, false)
    return false
  }
}

function classifyBadEmail(em) {
  const clean = String(em || '').toLowerCase().trim()
  if (!clean) return 'empty'
  if (SPAM_ASSET_RX.test(clean)) return 'spam_or_placeholder_or_asset'
  const chk = isCleanDeliverableEmail(clean)
  if (!chk.ok) return chk.reason
  return null
}

async function fetchResendBounces() {
  const out = {
    checked: false,
    totalFetched: 0,
    aidpTotal: 0,
    aidpBounced: 0,
    aidpComplaints: 0,
    acctBounced: 0,
    acctComplaints: 0,
    byDomain: {},
    bouncedAddresses: [],
    complainedAddresses: [],
  }
  if (!RESEND_API_KEY) return out
  const res = await fetch('https://api.resend.com/emails?limit=100', {
    headers: { Authorization: `Bearer ${RESEND_API_KEY}`, 'User-Agent': 'aidp-hygiene/1.0' },
  })
  if (!res.ok) return out
  const json = await res.json().catch(() => ({}))
  const rows = Array.isArray(json.data) ? json.data : []
  out.checked = true
  out.totalFetched = rows.length

  const bouncedSet = new Set()
  const complainedSet = new Set()
  for (const r of rows) {
    const frm = String(r.from || '').toLowerCase()
    const dom = (frm.match(/@([^>\s]+)/) || [])[1] || 'unknown'
    out.byDomain[dom] = out.byDomain[dom] || { total: 0, delivered: 0, bounced: 0, complained: 0, canceled: 0, other: 0 }
    out.byDomain[dom].total += 1
    const ev = String(r.last_event || 'other').toLowerCase()
    if (ev in out.byDomain[dom]) out.byDomain[dom][ev] += 1
    else out.byDomain[dom].other += 1

    const isAidp = dom === 'aidynamic.pro'
    if (isAidp) out.aidpTotal += 1
    if (ev === 'bounced') {
      out.acctBounced += 1
      if (isAidp) out.aidpBounced += 1
      for (const t of r.to || []) bouncedSet.add(String(t).toLowerCase().trim())
    } else if (ev === 'complained') {
      out.acctComplaints += 1
      if (isAidp) out.aidpComplaints += 1
      for (const t of r.to || []) complainedSet.add(String(t).toLowerCase().trim())
    }
  }
  out.bouncedAddresses = [...bouncedSet]
  out.complainedAddresses = [...complainedSet]
  return out
}

async function main() {
  const suppressObj = fs.existsSync(SUPPRESS_JSON)
    ? JSON.parse(fs.readFileSync(SUPPRESS_JSON, 'utf8'))
    : { updated_at: '', emails: [] }
  const suppressed = new Set((suppressObj.emails || []).map((e) => String(e || '').toLowerCase().trim()).filter(Boolean))
  const reasons = {}
  for (const e of suppressed) reasons[e] = 'prior_suppressed'

  // 1. Live Resend telemetry
  const telemetry = await fetchResendBounces()
  let newlySuppressedFromResend = 0
  for (const b of telemetry.bouncedAddresses) {
    if (!suppressed.has(b)) newlySuppressedFromResend += 1
    suppressed.add(b)
    reasons[b] = 'resend_permanent_bounce'
  }
  for (const c of telemetry.complainedAddresses) {
    if (!suppressed.has(c)) newlySuppressedFromResend += 1
    suppressed.add(c)
    reasons[c] = 'resend_spam_complaint'
  }

  // 2. Scan enriched + harvested for spam/invalid/non-MX emails & erase bad emails
  let erasedFromEnriched = 0
  let erasedFromHarvested = 0
  let erasedDiscovered = 0
  const newlyFlaggedSpam = []

  if (fs.existsSync(ENRICHED_JSON)) {
    const enr = JSON.parse(fs.readFileSync(ENRICHED_JSON, 'utf8'))
    const leads = enr.leads || []
    for (const l of leads) {
      const em = String(l.email || '').toLowerCase().trim()
      if (em) {
        let badReason = suppressed.has(em) ? (reasons[em] || 'suppressed') : classifyBadEmail(em)
        if (!badReason) {
          const mxOk = await checkMx(em)
          l.mx_verified = mxOk
          if (!mxOk) badReason = 'no_mx_record'
        }
        if (badReason) {
          if (!suppressed.has(em)) {
            suppressed.add(em)
            reasons[em] = badReason
            newlyFlaggedSpam.push({ email: em, reason: badReason, source: 'enriched', company: l.business_name })
          }
          l.email = ''
          l.mx_verified = false
          l.scrubbed_reason = badReason
          erasedFromEnriched += 1
        }
      }
      if (Array.isArray(l.discovered_emails) && l.discovered_emails.length) {
        const before = l.discovered_emails.length
        l.discovered_emails = l.discovered_emails.filter((d) => {
          const clean = String(d || '').toLowerCase().trim()
          return clean && !suppressed.has(clean) && !classifyBadEmail(clean)
        })
        erasedDiscovered += before - l.discovered_emails.length
      }
    }
    enr.scrubbed_at = new Date().toISOString()
    fs.writeFileSync(ENRICHED_JSON, JSON.stringify(enr, null, 2), 'utf8')
  }

  if (fs.existsSync(HARVESTED_JSON)) {
    const harv = JSON.parse(fs.readFileSync(HARVESTED_JSON, 'utf8'))
    const leads = harv.leads || []
    for (const l of leads) {
      const em = String(l.email || '').toLowerCase().trim()
      if (!em) continue
      const badReason = suppressed.has(em) ? (reasons[em] || 'suppressed') : classifyBadEmail(em)
      if (badReason) {
        if (!suppressed.has(em)) {
          suppressed.add(em)
          reasons[em] = badReason
          newlyFlaggedSpam.push({ email: em, reason: badReason, source: 'harvested', company: l.business_name })
        }
        l.email = ''
        l.mx_verified = false
        erasedFromHarvested += 1
      }
    }
    harv.scrubbed_at = new Date().toISOString()
    fs.writeFileSync(HARVESTED_JSON, JSON.stringify(harv, null, 2), 'utf8')
  }

  // 3. Erase suppressed/spam/bounced from outreach-ready-batch.json
  let erasedFromBatch = 0
  if (fs.existsSync(BATCH_JSON)) {
    const bObj = JSON.parse(fs.readFileSync(BATCH_JSON, 'utf8'))
    const before = (bObj.batch || []).length
    bObj.batch = (bObj.batch || []).filter((item) => {
      const em = String(item.email || '').toLowerCase().trim()
      return em && !suppressed.has(em) && !classifyBadEmail(em)
    })
    erasedFromBatch = before - bObj.batch.length
    bObj.count = bObj.batch.length
    bObj.scrubbed_at = new Date().toISOString()
    fs.writeFileSync(BATCH_JSON, JSON.stringify(bObj, null, 2), 'utf8')
  }

  // 4. Erase suppressed/bounced/spam from active sequence tracking (keep suppression audit trail)
  let erasedFromSeq = 0
  if (fs.existsSync(SEQ_JSON)) {
    const sObj = JSON.parse(fs.readFileSync(SEQ_JSON, 'utf8'))
    const nextContacts = {}
    for (const [k, v] of Object.entries(sObj.contacts || {})) {
      const em = k.toLowerCase().trim()
      if (suppressed.has(em) || classifyBadEmail(em)) {
        erasedFromSeq += 1
        continue
      }
      nextContacts[em] = v
    }
    sObj.contacts = nextContacts
    sObj.updatedAt = new Date().toISOString()
    fs.writeFileSync(SEQ_JSON, JSON.stringify(sObj, null, 2) + '\n', 'utf8')
  }

  // 5. Persist updated suppression list + audit log
  fs.writeFileSync(
    SUPPRESS_JSON,
    JSON.stringify({ updated_at: new Date().toISOString(), emails: [...suppressed].sort() }, null, 2) + '\n',
    'utf8'
  )

  const aidpBouncePct = telemetry.aidpTotal ? Number(((telemetry.aidpBounced / telemetry.aidpTotal) * 100).toFixed(2)) : 0
  const acctBouncePct = telemetry.totalFetched ? Number(((telemetry.acctBounced / telemetry.totalFetched) * 100).toFixed(2)) : 0

  const report = {
    checked_at: new Date().toISOString(),
    resend_telemetry: {
      checked: telemetry.checked,
      total_fetched: telemetry.totalFetched,
      aidp_total: telemetry.aidpTotal,
      aidp_bounced: telemetry.aidpBounced,
      aidp_bounce_pct: aidpBouncePct,
      aidp_complaints: telemetry.aidpComplaints,
      account_bounced: telemetry.acctBounced,
      account_bounce_pct: acctBouncePct,
      account_complaints: telemetry.acctComplaints,
      by_domain: telemetry.byDomain,
    },
    scrub_summary: {
      total_suppressed: suppressed.size,
      newly_suppressed_from_resend: newlySuppressedFromResend,
      newly_flagged_spam_or_invalid: newlyFlaggedSpam.length,
      erased_from_enriched: erasedFromEnriched,
      erased_from_harvested: erasedFromHarvested,
      erased_from_discovered_lists: erasedDiscovered,
      erased_from_outreach_batch: erasedFromBatch,
      erased_from_sequence_state: erasedFromSeq,
    },
    newly_flagged_details: newlyFlaggedSpam,
  }
  fs.writeFileSync(AUDIT_LOG, JSON.stringify(report, null, 2) + '\n', 'utf8')
  console.log(JSON.stringify(report, null, 2))
}

main().catch((err) => {
  console.error(err.message || err)
  process.exitCode = 1
})
