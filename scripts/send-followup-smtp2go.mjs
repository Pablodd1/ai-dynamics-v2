#!/usr/bin/env node
/**
 * Free ($0/mo) Multi-Step Follow-Up Runner via SMTP2GO REST API v3
 * Reads data/leads/outreach-ready-batch.json, smtp2go-sent-log.json + resend-sent-log.json,
 * bounced-suppressed.json, and Supabase aidynamic_leads (to exclude unsubscribed/booked/replied).
 *
 * Usage:
 *   node scripts/send-followup-smtp2go.mjs         # safe dry-run
 *   node scripts/send-followup-smtp2go.mjs --send  # send due follow-ups via SMTP2GO
 */
import fs from 'node:fs'
import path from 'node:path'

const ROOT = path.resolve(import.meta.dirname, '..')
const BATCH_JSON = path.join(ROOT, 'data', 'leads', 'outreach-ready-batch.json')
const SMTP2GO_LOG = path.join(ROOT, 'data', 'leads', 'smtp2go-sent-log.json')
const RESEND_LOG = path.join(ROOT, 'data', 'leads', 'resend-sent-log.json')
const SUPPRESS_JSON = path.join(ROOT, 'data', 'leads', 'bounced-suppressed.json')
const SEQ_STATE_JSON = path.join(ROOT, 'data', 'leads', 'smtp2go-sequence-state.json')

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

const SMTP2GO_API_KEY = (process.env.SMTP2GO_API_KEY || '').trim()
const SENDER_EMAIL = (process.env.OUTREACH_FROM_EMAIL || 'Jasmel Acosta <jasmel@aidynamic.pro>').trim()
const SUPABASE_URL = (process.env.VITE_SUPABASE_URL || '').trim()
const SUPABASE_KEY = (process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.VITE_SUPABASE_ANON_KEY || '').trim()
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
  const bookingUrl = `https://www.aidynamic.pro/booking?industry=${encodeURIComponent(seg)}&company=${encodeURIComponent(company)}&utm_source=smtp2go&utm_medium=followup_step${step}`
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

async function main() {
  const batchList = fs.existsSync(BATCH_JSON) ? JSON.parse(fs.readFileSync(BATCH_JSON, 'utf8')).batch || [] : []
  const leadByEmail = new Map(batchList.map((b) => [String(b.email || '').toLowerCase().trim(), b]))

  const sentMap = new Map()
  for (const logPath of [RESEND_LOG, SMTP2GO_LOG]) {
    if (!fs.existsSync(logPath)) continue
    const parsed = JSON.parse(fs.readFileSync(logPath, 'utf8'))
    const defaultTs = parsed.updatedAt || new Date().toISOString()
    for (const item of parsed.sent || []) {
      const em = String(item.email || '').toLowerCase().trim()
      if (em && !sentMap.has(em)) {
        sentMap.set(em, item.sentAt || defaultTs)
      }
    }
  }

  const suppressData = fs.existsSync(SUPPRESS_JSON) ? JSON.parse(fs.readFileSync(SUPPRESS_JSON, 'utf8')) : { emails: [] }
  const suppressedSet = new Set((suppressData.emails || []).map((e) => String(e || '').toLowerCase().trim()))
  const supabaseBlocked = await fetchSupabaseBlockedEmails()

  const seqState = fs.existsSync(SEQ_STATE_JSON)
    ? JSON.parse(fs.readFileSync(SEQ_STATE_JSON, 'utf8'))
    : { updatedAt: '', contacts: {} }

  for (const [em, firstTs] of sentMap.entries()) {
    if (suppressedSet.has(em) || supabaseBlocked.has(em)) continue
    if (!seqState.contacts[em]) {
      seqState.contacts[em] = {
        email: em,
        business_name: leadByEmail.get(em)?.business_name || em.split('@')[1] || 'Company',
        step1At: firstTs,
        lastStepSent: 1,
        lastSentAt: firstTs,
      }
    }
  }

  const nowMs = Date.now()
  const DAY_MS = 86_400_000
  const dueQueue = []

  for (const [em, state] of Object.entries(seqState.contacts)) {
    if (suppressedSet.has(em) || supabaseBlocked.has(em)) continue
    const lead = leadByEmail.get(em)
    if (!lead) continue
    const nextStep = (state.lastStepSent || 1) + 1
    const rule = STEP_SCHEDULE.find((s) => s.step === nextStep)
    if (!rule || !state.step1At) continue

    const step1Ms = new Date(state.step1At).getTime()
    const lastMs = new Date(state.lastSentAt || state.step1At).getTime()
    if (!Number.isFinite(step1Ms) || !Number.isFinite(lastMs)) continue

    const daysSince1 = (nowMs - step1Ms) / DAY_MS
    const daysSinceLast = (nowMs - lastMs) / DAY_MS
    if (daysSince1 >= rule.minDaysSinceStep1 && daysSinceLast >= rule.minDaysSinceLast) {
      dueQueue.push({ email: em, nextStep, daysSinceStep1: Number(daysSince1.toFixed(1)), lead })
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
          provider: 'smtp2go',
          sender: SENDER_EMAIL,
          smtp2goKeyPresent: Boolean(SMTP2GO_API_KEY),
          trackedContacts: Object.keys(seqState.contacts).length,
          suppressedCount: suppressedSet.size,
          supabaseBlockedCount: supabaseBlocked.size,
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

  if (!SMTP2GO_API_KEY) throw new Error('Missing SMTP2GO_API_KEY in .env.local or environment.')
  const results = []
  for (const job of dispatchBatch) {
    const msg = buildFollowUpMessage(job.nextStep, job.lead)
    const res = await fetch('https://api.smtp2go.com/v3/email/send', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Accept: 'application/json',
        'X-Smtp2go-Api-Key': SMTP2GO_API_KEY,
      },
      body: JSON.stringify({
        sender: SENDER_EMAIL,
        to: [job.email],
        subject: msg.subject,
        text_body: msg.textBody,
        custom_headers: [
          { header: 'List-Unsubscribe', value: `<${msg.unsubUrl}>` },
          { header: 'List-Unsubscribe-Post', value: 'List-Unsubscribe=One-Click' },
          { header: 'X-Entity-Ref-ID', value: `aidp-seq${job.nextStep}-${Date.now()}` },
        ],
      }),
    })
    const data = await res.json().catch(() => ({}))
    const ok = res.ok && (data?.data?.succeeded || 0) > 0
    results.push({ email: job.email, step: job.nextStep, ok, status: res.status, requestId: data?.request_id || null, data: data?.data || data })
    if (ok) {
      seqState.contacts[job.email].lastStepSent = job.nextStep
      seqState.contacts[job.email].lastSentAt = new Date().toISOString()
    }
    await new Promise((r) => setTimeout(r, 1500))
  }

  seqState.updatedAt = new Date().toISOString()
  fs.writeFileSync(SEQ_STATE_JSON, JSON.stringify(seqState, null, 2) + '\n', 'utf8')
  console.log(JSON.stringify({ mode: 'LIVE_FOLLOWUP_SEND', provider: 'smtp2go', attempted: results.length, succeeded: results.filter((r) => r.ok).length, results }, null, 2))
}

main().catch((err) => {
  console.error(err.message || err)
  process.exitCode = 1
})
