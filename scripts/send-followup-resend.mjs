#!/usr/bin/env node
/**
 * Free ($0/mo) Instantly Replacement — Automated YC Multi-Step Follow-Up Runner via Resend
 * Reads data/leads/outreach-ready-batch.json, data/leads/resend-sent-log.json,
 * live Resend email events (delivery & bounce telemetry), data/leads/bounced-suppressed.json,
 * and Supabase aidynamic_leads (to exclude unsubscribed/booked/lost contacts).
 *
 * Uses the studied YC 4 follow-up sequence cadence focused on payroll cost savings ($999+/mo or $0),
 * 1 trained staff = 5x output ($497 Half-Day Corporate Bootcamp), JAss 24/7 ($297/mo), & Free 48h Prototype:
 *   Step 2 (Day >= 3):  Short Context Bump #1 (Free 48h prototype before any commitment)
 *   Step 3 (Day >= 7):  On-Site Staff AI Bootcamp ($497 for up to 15 staff — 1 employee = 5x output)
 *   Step 4 (Day >= 11): Live Proof Point (+21 systems, live test line (786) 643-2099, 20 failure cases)
 *   Step 5 (Day >= 16): Respectful Breakup Note (Free 15-min call or $99 HQ audit door stays open)
 *
 * Usage:
 *   node scripts/send-followup-resend.mjs              # safe --dry-run (also syncs Resend bounces)
 *   node scripts/send-followup-resend.mjs --send       # dispatches due follow-ups cleanly
 */
import fs from 'node:fs'
import path from 'node:path'

const ROOT = path.resolve(import.meta.dirname, '..')
const BATCH_JSON = path.join(ROOT, 'data', 'leads', 'outreach-ready-batch.json')
const SENT_LOG = path.join(ROOT, 'data', 'leads', 'resend-sent-log.json')
const SUPPRESS_JSON = path.join(ROOT, 'data', 'leads', 'bounced-suppressed.json')
const SEQ_STATE_JSON = path.join(ROOT, 'data', 'leads', 'resend-sequence-state.json')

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
const SUPABASE_KEY = (process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.VITE_SUPABASE_ANON_KEY || '').trim()
const FROM_EMAIL = (process.env.RESEND_FROM_EMAIL || 'Jasmel Acosta <jasmel@aidynamic.pro>').trim()
const SHOULD_SEND = process.argv.includes('--send')
const LIMIT = Number(process.env.FOLLOWUP_LIMIT || 15)

const step2Arg = process.argv.find((a) => a.startsWith('--step2-days='))
const STEP_SCHEDULE = [
  { step: 2, minDaysSinceStep1: step2Arg ? Number(step2Arg.split('=')[1]) : 3, minDaysSinceLast: 3 },
  { step: 3, minDaysSinceStep1: 7, minDaysSinceLast: 4 },
  { step: 4, minDaysSinceStep1: 11, minDaysSinceLast: 4 },
  { step: 5, minDaysSinceStep1: 16, minDaysSinceLast: 5 },
]

function buildFollowUpMessage(step, lead) {
  const company = lead.business_name || 'your company'
  const greeting = lead.decision_maker ? lead.decision_maker.split(' ')[0] : 'there'
  const seg = lead.segment || 'ceo_owners'
  const proof =
    seg === 'medical' || seg === 'legal'
      ? 'including healthcare/legal RCM systems like medicalbillingmb.com'
      : 'across 21+ Brickell and South Florida businesses at aidynamic.pro'
  const bookingUrl = `https://www.aidynamic.pro/booking?industry=${encodeURIComponent(seg)}&company=${encodeURIComponent(company)}&utm_source=resend&utm_medium=followup_step${step}`
  const unsubUrl = `https://www.aidynamic.pro/api/email-campaign?action=unsubscribe&email=${encodeURIComponent(lead.email)}`

  let subject = ''
  let paragraphs = []

  if (step === 2) {
    subject = `re: cutting admin payroll and missed calls at ${company.toLowerCase()}`
    paragraphs = [
      `Following up briefly on my note about capturing missed after-hours calls and repetitive admin at ${company}. One detail I wanted to make clear:`,
      `You do not need to buy software licenses or hire extra front-desk staff. We come in as hands-on engineers, map your exact bottleneck, and build a working bilingual (EN/ES) voice or workflow prototype in 48 hours before you commit—backed by our $999+/mo ($12,000/yr) savings guarantee or you pay $0.`,
      `Would a free 15-minute call or our $99 60-minute efficiency audit at ${company} make sense this week?`,
    ]
  } else if (step === 3) {
    subject = `training 1 staff to do the work of 5 at ${company.toLowerCase()}`
    paragraphs = [
      `Continuing from my earlier notes on lowering operating costs at ${company}: buying AI subscriptions rarely saves money unless someone sits with your team to wire them into daily operations.`,
      `Through our $497 Half-Day Corporate AI Bootcamp (for up to 15 employees, in English or Spanish), my engineering team visits ${company} on-site so 1 AI-trained coordinator produces the output of 5—paired with JAss ($297/mo or $997 turnkey) answering 100% of Ring-1 calls and scheduling.`,
      `Happy to start with a free 15-minute triage call or our $99 on-site efficiency audit + free 48-hour prototype ($0 if it does not prove $999+/mo saved).`,
    ]
  } else if (step === 4) {
    subject = `live test line + 20 audit checks for ${company.toLowerCase()}`
    paragraphs = [
      `Instead of just bumping this thread, here is live proof you can test in 30 seconds for ${company}:`,
      `You can call our live Ring-1 bilingual AI engine directly at (786) 643-2099 (${proof}), and see the exact 20 failure checks we run before putting any workflow in front of your customers.`,
      `If you want us to test ${company}'s call or intake flow on a free 15-minute call—or stop by for a $99 60-minute audit and ship a 48-hour prototype ($0 unless we prove $999+/mo saved)—pick any time below.`,
    ]
  } else {
    subject = `last note on cutting overhead at ${company.toLowerCase()}`
    paragraphs = [
      `I have sent a few notes on replacing missed calls, manual data entry, and extra payroll overhead at ${company}. I will not crowd your inbox further, so this is my last follow-up.`,
      `Whenever ${company} is ready to automate without long contracts—whether a 24/7 JAss voice agent ($297/mo), our $497 team AI bootcamp, or a $99 audit with our $999+/mo savings guarantee (or pay $0)—my calendar stays open below.`,
      `Wishing you and the ${company} team a strong close to the year.`,
    ]
  }

  const textBody = [
    `Hi ${greeting},`,
    '',
    ...paragraphs.flatMap((p) => [p, '']),
    `Book free 15-min call or $99 audit: ${bookingUrl}`,
    `Preview JAss for ${company}: https://www.aidynamic.pro/#instant-jass-preview`,
    '',
    'Jasmel Acosta',
    'AI Dynamic Pro · +1 (786) 643-2099',
    '401 69th St, Miami Beach, FL 33141',
    `Unsubscribe: ${unsubUrl}`,
  ].join('\n')

  return { subject, textBody, unsubUrl }
}

async function fetchSupabaseBlockedEmails() {
  if (!SUPABASE_URL || !SUPABASE_KEY) return new Set()
  try {
    const r = await fetch(`${SUPABASE_URL}/rest/v1/aidynamic_leads?select=email,status,notes`, {
      headers: { apikey: SUPABASE_KEY, Authorization: `Bearer ${SUPABASE_KEY}` },
    })
    const rows = await r.json()
    return new Set(
      (Array.isArray(rows) ? rows : [])
        .filter((x) => {
          const st = String(x.status || '').toLowerCase()
          const notes = String(x.notes || '').toLowerCase()
          return ['lost', 'booked', 'won', 'unsubscribed', 'replied'].includes(st) || notes.includes('unsubscribed')
        })
        .map((x) => String(x.email || '').toLowerCase().trim())
    )
  } catch {
    return new Set()
  }
}

async function fetchRecentResendTelemetry() {
  if (!RESEND_API_KEY) return { byRecipient: new Map(), bounced: [] }
  const res = await fetch('https://api.resend.com/emails?limit=100', {
    headers: { Authorization: `Bearer ${RESEND_API_KEY}` },
  })
  const j = await res.json().catch(() => ({}))
  const byRecipient = new Map()
  const bounced = new Set()

  for (const row of j.data || []) {
    const fromAddr = String(row.from || '').toLowerCase()
    if (!fromAddr.includes('aidynamic.pro')) continue
    const toAddr = String((row.to && row.to[0]) || '').toLowerCase().trim()
    if (!toAddr || toAddr === 'jasmel@aidynamic.pro') continue

    if (row.last_event === 'bounced' || row.last_event === 'complained') {
      bounced.add(toAddr)
    }

    const createdMs = new Date(String(row.created_at).replace(' ', 'T').replace(/\+00$/, 'Z')).getTime()
    const list = byRecipient.get(toAddr) || []
    list.push({ id: row.id, subject: row.subject, last_event: row.last_event, created_at: row.created_at, createdMs })
    byRecipient.set(toAddr, list)
  }

  return { byRecipient, bounced: [...bounced] }
}

async function main() {
  const batchList = fs.existsSync(BATCH_JSON) ? JSON.parse(fs.readFileSync(BATCH_JSON, 'utf8')).batch || [] : []
  const leadByEmail = new Map(batchList.map((b) => [String(b.email || '').toLowerCase().trim(), b]))
  const sentEmails = fs.existsSync(SENT_LOG)
    ? (JSON.parse(fs.readFileSync(SENT_LOG, 'utf8')).sent || []).map((x) => String(x.email || '').toLowerCase().trim())
    : []

  const suppressData = fs.existsSync(SUPPRESS_JSON)
    ? JSON.parse(fs.readFileSync(SUPPRESS_JSON, 'utf8'))
    : { updated_at: '', emails: [] }
  const suppressedSet = new Set((suppressData.emails || []).map((e) => String(e || '').toLowerCase().trim()))

  const seqState = fs.existsSync(SEQ_STATE_JSON)
    ? JSON.parse(fs.readFileSync(SEQ_STATE_JSON, 'utf8'))
    : { updatedAt: '', contacts: {} }

  const [{ byRecipient, bounced }, supabaseBlocked] = await Promise.all([
    fetchRecentResendTelemetry(),
    fetchSupabaseBlockedEmails(),
  ])

  // Sync newly detected Resend bounces/complaints directly into bounced-suppressed.json
  let addedBounces = 0
  for (const b of bounced) {
    if (!suppressedSet.has(b)) {
      suppressedSet.add(b)
      addedBounces++
    }
  }
  if (addedBounces > 0) {
    fs.writeFileSync(
      SUPPRESS_JSON,
      JSON.stringify({ updated_at: new Date().toISOString(), emails: [...suppressedSet] }, null, 2) + '\n',
      'utf8'
    )
  }

  // Reconcile sequence state with Resend telemetry + sent log
  for (const em of sentEmails) {
    if (!em || suppressedSet.has(em) || supabaseBlocked.has(em)) continue
    const events = (byRecipient.get(em) || []).sort((a, b) => a.createdMs - b.createdMs)
    const deliveredEvents = events.filter((e) => e.last_event !== 'bounced' && e.last_event !== 'complained')
    if (events.length > 0 && deliveredEvents.length === 0) continue

    const existing = seqState.contacts[em] || {
      email: em,
      business_name: leadByEmail.get(em)?.business_name || em.split('@')[1] || 'Company',
      step1At: deliveredEvents[0]?.created_at || null,
      lastStepSent: deliveredEvents.length > 0 ? Math.min(deliveredEvents.length, 5) : 1,
      lastSentAt: deliveredEvents[deliveredEvents.length - 1]?.created_at || null,
    }
    if (!existing.step1At && deliveredEvents[0]?.created_at) existing.step1At = deliveredEvents[0].created_at
    if (deliveredEvents.length > (existing.lastStepSent || 1)) {
      existing.lastStepSent = Math.min(deliveredEvents.length, 5)
      existing.lastSentAt = deliveredEvents[deliveredEvents.length - 1].created_at
    }
    seqState.contacts[em] = existing
  }

  const nowMs = Date.now()
  const DAY_MS = 86_400_000
  const dueQueue = []

  for (const [em, state] of Object.entries(seqState.contacts)) {
    if (suppressedSet.has(em) || supabaseBlocked.has(em)) continue
    const lead = leadByEmail.get(em)
    if (!lead) continue // lead dropped from clean batch (e.g., bounce/junk/duplicate)
    const nextStep = (state.lastStepSent || 1) + 1
    const rule = STEP_SCHEDULE.find((s) => s.step === nextStep)
    if (!rule || !state.step1At) continue

    const step1Ms = new Date(String(state.step1At).replace(' ', 'T').replace(/\+00$/, 'Z')).getTime()
    const lastMs = new Date(String(state.lastSentAt || state.step1At).replace(' ', 'T').replace(/\+00$/, 'Z')).getTime()
    const daysSince1 = (nowMs - step1Ms) / DAY_MS
    const daysSinceLast = (nowMs - lastMs) / DAY_MS

    if (daysSince1 >= rule.minDaysSinceStep1 && daysSinceLast >= rule.minDaysSinceLast) {
      dueQueue.push({
        email: em,
        nextStep,
        daysSinceStep1: Number(daysSince1.toFixed(1)),
        lead,
      })
    }
  }

  const dispatchBatch = dueQueue.slice(0, LIMIT)
  seqState.updatedAt = new Date().toISOString()
  fs.writeFileSync(SEQ_STATE_JSON, JSON.stringify(seqState, null, 2) + '\n', 'utf8')

  if (!SHOULD_SEND) {
    console.log(
      JSON.stringify(
        {
          mode: 'DRY_RUN_FOLLOWUP',
          provider: 'resend_free_sequence',
          sender: FROM_EMAIL,
          trackedContacts: Object.keys(seqState.contacts).length,
          suppressedCount: suppressedSet.size,
          supabaseBlockedCount: supabaseBlocked.size,
          newlySyncedBounces: addedBounces,
          dueNowCount: dispatchBatch.length,
          nextUp: dispatchBatch.map((x) => ({
            email: x.email,
            business: x.lead.business_name,
            step: x.nextStep,
            daysSinceStep1: x.daysSinceStep1,
          })),
        },
        null,
        2
      )
    )
    return
  }

  if (!RESEND_API_KEY) throw new Error('Missing RESEND_API_KEY.')
  const results = []
  for (const job of dispatchBatch) {
    const msg = buildFollowUpMessage(job.nextStep, job.lead)
    const res = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${RESEND_API_KEY}`,
      },
      body: JSON.stringify({
        from: FROM_EMAIL,
        to: [job.email],
        reply_to: 'jasmel@aidynamic.pro',
        subject: msg.subject,
        text: msg.textBody,
        headers: {
          'List-Unsubscribe': `<${msg.unsubUrl}>`,
          'List-Unsubscribe-Post': 'List-Unsubscribe=One-Click',
        },
      }),
    })
    const data = await res.json().catch(() => ({}))
    const ok = res.ok && Boolean(data?.id)
    results.push({ email: job.email, step: job.nextStep, ok, status: res.status, id: data?.id || null, error: data?.message || null })
    if (ok) {
      seqState.contacts[job.email].lastStepSent = job.nextStep
      seqState.contacts[job.email].lastSentAt = new Date().toISOString()
    }
    await new Promise((r) => setTimeout(r, 1200))
  }

  seqState.updatedAt = new Date().toISOString()
  fs.writeFileSync(SEQ_STATE_JSON, JSON.stringify(seqState, null, 2) + '\n', 'utf8')
  console.log(JSON.stringify({ mode: 'LIVE_FOLLOWUP_SEND', attempted: results.length, succeeded: results.filter((r) => r.ok).length, results }, null, 2))
}

main().catch((err) => {
  console.error(err.message || err)
  process.exitCode = 1
})
