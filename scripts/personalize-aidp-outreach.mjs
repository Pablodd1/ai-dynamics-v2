#!/usr/bin/env node
/**
 * Free ($0) Local Ollama Personalized Outreach Builder (http://localhost:11434)
 * Reads data/leads/miami-b2b-leads-enriched.json (or harvested fallback),
 * uses local Ollama (qwen2.5:3b) to craft concise YC-style cold outreach copy
 * paired with compliant CAN-SPAM + RFC 8058 unsubscribe footer (401 69th St, Miami Beach, FL 33141),
 * and exports send-ready batches to data/leads/outreach-ready-batch.{json,csv}.
 */
import fs from 'node:fs'
import path from 'node:path'
import { inspectOutboundEmail, isCleanDeliverableEmail } from './lib/deliverability-guard.mjs'

const ROOT = path.resolve(import.meta.dirname, '..')
const ENRICHED_JSON = path.join(ROOT, 'data', 'leads', 'miami-b2b-leads-enriched.json')
const HARVESTED_JSON = path.join(ROOT, 'data', 'leads', 'miami-b2b-leads-harvested.json')
const OUT_JSON = path.join(ROOT, 'data', 'leads', 'outreach-ready-batch.json')
const OUT_CSV = path.join(ROOT, 'data', 'leads', 'outreach-ready-batch.csv')
const SUPPRESS_JSON = path.join(ROOT, 'data', 'leads', 'bounced-suppressed.json')
const SENT_LOG = path.join(ROOT, 'data', 'leads', 'resend-sent-log.json')
const BAD_FILTER_RE = /(example\.com|mysite\.com|johndoe@|janedoe@|sample@|demo@|filler@|test@|mychart@|impallari@|119@mbchc|allianzassistance|wixpress|sentry|noreply|no-reply|donotreply|^1099@|^epleadings)/i

const OLLAMA_URL = process.env.OLLAMA_URL || 'http://127.0.0.1:11434/api/generate'
const OLLAMA_MODEL = process.env.OLLAMA_MODEL || 'qwen2.5:3b'

function csvEscape(v) {
  const s = String(v ?? '').replace(/\r?\n/g, ' ').trim()
  return /[",]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s
}

function segmentForLead(lead) {
  const cat = String(lead.category || '').toLowerCase()
  if (/medical|dental|clinic|therapy|medspa|chiro/.test(cat)) return 'medical'
  if (/law|legal|attorney/.test(cat)) return 'legal'
  if (/hotel|hospitality/.test(cat)) return 'hospitality'
  if (/real estate/.test(cat)) return 'realestate'
  if (/contractor|construction|trade|hvac|plumb|roof|auto|repair/.test(cat)) return 'construction'
  if (/account|cpa|tax/.test(cat)) return 'ceo_owners'
  return 'ceo_owners'
}

function sisterProofForSegment(seg) {
  if (seg === 'medical' || seg === 'legal') {
    return 'sister healthcare/legal RCM stack medicalbillingmb.com'
  }
  if (seg === 'hospitality') {
    return 'live South Florida hotel parity engine hotelrateintel.com'
  }
  return '21 production systems across Brickell & South Florida at aidynamic.pro'
}

async function generateWithOllama(lead) {
  const seg = segmentForLead(lead)
  const proof = sisterProofForSegment(seg)
  const greetingName = lead.decision_maker ? lead.decision_maker.split(' ')[0] : 'Team'

  const prompt = `You are Jasmel Acosta, Founder of AI Dynamics in Miami Beach (aidynamic.pro). You are writing to ${greetingName} at "${lead.business_name}".
Lead details:
- Recipient Company: ${lead.business_name}
- Industry: ${lead.category}
- Neighborhood: ${lead.neighborhood || 'Miami'}
- Focus: Lowering missed calls and repetitive admin work with staff-trained practical workflows.
- Known Bottleneck: ${lead.buying_signal}

Strict rules:
- Write FROM Jasmel TO ${greetingName} at ${lead.business_name}. NEVER pretend to work at ${lead.business_name}. Never say "our clinic" or "our practice" for the recipient.
- No urgency spam words ("urgent", "act fast", "limited time", "guaranteed", "risk-free", emojis, exclamation marks, em-dashes).
- No AI cliches ("I hope this finds you well", "delve", "unleash", "elevate", "game-changer", "seamless").
- No "re:" or "fwd:" prefix in subject.
- Output strictly valid JSON with two string keys:
{
  "subject": "calm lowercase 3 to 6 word subject about calls or workflow at ${lead.business_name}",
  "first_line": "one natural sentence (max 24 words) from Jasmel asking how ${lead.business_name} handles a specific ${lead.category} intake or call bottleneck in ${lead.neighborhood || 'Miami'}"
}`

  try {
    const res = await fetch(OLLAMA_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        model: OLLAMA_MODEL,
        prompt,
        stream: false,
        format: 'json',
        options: { temperature: 0.3, num_predict: 120 },
      }),
      signal: AbortSignal.timeout(25000),
    })
    if (!res.ok) throw new Error(`Ollama HTTP ${res.status}`)
    const data = await res.json()
    const parsed = JSON.parse(String(data.response || '{}'))
    if (parsed.subject && parsed.first_line) {
      return {
        subject: String(parsed.subject).trim().toLowerCase(),
        first_line: String(parsed.first_line).trim(),
        generated_by: `ollama:${OLLAMA_MODEL}`,
      }
    }
  } catch {
    // Deterministic fallback if Ollama times out
  }

  return {
    subject: `quick workflow note for ${lead.business_name.toLowerCase().slice(0, 32)}`,
    first_line: `I noticed ${lead.business_name} in ${lead.neighborhood || 'Miami'} handles busy inbound calls and scheduling, and many local ${lead.category.toLowerCase()} teams lose 30%+ of lunch/after-hours inquiries to voicemail.`,
    generated_by: 'deterministic_fallback',
  }
}

async function main() {
  const suppressed = new Set(
    fs.existsSync(SUPPRESS_JSON)
      ? (JSON.parse(fs.readFileSync(SUPPRESS_JSON, 'utf8')).emails || []).map((e) => String(e || '').toLowerCase().trim())
      : []
  )
  const sentEmails = new Set(
    fs.existsSync(SENT_LOG)
      ? (JSON.parse(fs.readFileSync(SENT_LOG, 'utf8')).sent || []).map((x) => String(x.email || '').toLowerCase().trim())
      : []
  )
  const mbmbSentPath = path.resolve(ROOT, '..', 'MBMB-website', 'MARKETING', 'leads', 'mbmb-resend-sent-log.json')
  const mbmbSent = new Set(
    fs.existsSync(mbmbSentPath)
      ? Object.keys(JSON.parse(fs.readFileSync(mbmbSentPath, 'utf8'))).map((e) => e.toLowerCase().trim())
      : []
  )
  const existingOutreach = fs.existsSync(OUT_JSON)
    ? JSON.parse(fs.readFileSync(OUT_JSON, 'utf8')).batch || []
    : []

  const existingByEmail = new Map(existingOutreach.map((x) => [String(x.email || '').toLowerCase().trim(), x]))
  const sourcePath = fs.existsSync(ENRICHED_JSON) ? ENRICHED_JSON : HARVESTED_JSON
  const raw = JSON.parse(fs.readFileSync(sourcePath, 'utf8'))
  const allLeads = Array.isArray(raw) ? raw : raw.leads || []

  // Target local Miami SMBs (Medical/Dental, Legal, Contractors, Real Estate, CPA/Auto) — skip hotels & suppressed/bad/MBMB emails
  const seen = new Set()
  const emailLeads = []
  for (const l of allLeads) {
    const em = String(l.email || '').toLowerCase().trim()
    if (!em || !l.mx_verified) continue
    if (suppressed.has(em) || mbmbSent.has(em) || BAD_FILTER_RE.test(em) || !isCleanDeliverableEmail(em).ok || seen.has(em)) continue
    if (segmentForLead(l) === 'hospitality' && !sentEmails.has(em)) continue
    seen.add(em)
    emailLeads.push(l)
  }

  // Keep any previously sent clean rows so follow-up telemetry always has lead metadata
  for (const prev of existingOutreach) {
    const em = String(prev.email || '').toLowerCase().trim()
    if (!em || !sentEmails.has(em) || suppressed.has(em) || seen.has(em)) continue
    seen.add(em)
    emailLeads.unshift(prev)
  }

  console.log(`Source: ${path.basename(sourcePath)} | Clean local SMB MX-verified leads: ${emailLeads.length}`)

  const batch = []
  for (const lead of emailLeads) {
    const em = String(lead.email || '').toLowerCase().trim()
    const prior = existingByEmail.get(em)
    if (prior && prior.text_body && sentEmails.has(em)) {
      batch.push(prior)
      continue
    }
    const copy = await generateWithOllama(lead)
    const seg = segmentForLead(lead)
    const greeting = lead.decision_maker ? lead.decision_maker.split(' ')[0] : 'there'
    const unsubUrl = `https://www.aidynamic.pro/api/email-campaign?action=unsubscribe&email=${encodeURIComponent(lead.email)}`

    const textBody = [
      `Hi ${greeting},`,
      '',
      copy.first_line,
      '',
      `I am Jasmel Acosta, founder of AI Dynamics in Miami Beach (${sisterProofForSegment(seg)}). We build practical bilingual (EN/ES) phone, WhatsApp, and intake workflows around your operation and train your staff to run them.`,
      '',
      `Happy to share a short 15-minute walkthrough or build a quick 48-hour working sample for ${lead.business_name} before you decide anything.`,
      '',
      `Book a quick call: https://www.aidynamic.pro/booking?industry=${seg}&company=${encodeURIComponent(lead.business_name)}`,
      '',
      'Jasmel Acosta',
      'AI Dynamics | +1 (786) 643-2099',
      '401 69th St, Miami Beach, FL 33141',
      `Opt out: ${unsubUrl}`,
    ].join('\n')

    const gate = inspectOutboundEmail({
      toEmail: lead.email,
      subject: copy.subject,
      textBody,
      isColdStep1: true,
      hasReplyThread: false,
      forbiddenBrandStrings: ['ai dynamic pro', 'ai dynamic.pro', '22+ production', '22 production'],
    })
    if (!gate.ok) {
      console.warn(`Skipped ${lead.email} (guard): ${gate.issues.join('; ')}`)
      continue
    }
    batch.push({
      business_name: lead.business_name,
      category: lead.category,
      segment: seg,
      neighborhood: lead.neighborhood || 'Miami',
      decision_maker: lead.decision_maker || '',
      email: lead.email,
      phone: lead.phone,
      website: lead.website || '',
      subject: copy.subject,
      first_line: copy.first_line,
      text_body: textBody,
      unsubscribe_url: unsubUrl,
      generated_by: copy.generated_by,
    })
  }

  const headers = [
    'business_name', 'category', 'segment', 'neighborhood', 'decision_maker',
    'email', 'phone', 'website', 'subject', 'first_line', 'unsubscribe_url', 'generated_by',
  ]
  const csvLines = [headers.join(',')]
  for (const r of batch) {
    csvLines.push(headers.map((h) => csvEscape(r[h])).join(','))
  }

  fs.writeFileSync(OUT_CSV, csvLines.join('\n'), 'utf8')
  fs.writeFileSync(
    OUT_JSON,
    JSON.stringify({ generated_at: new Date().toISOString(), count: batch.length, batch }, null, 2),
    'utf8'
  )

  console.log(
    JSON.stringify(
      {
        total_outreach_ready: batch.length,
        ollama_personalized: batch.filter((b) => b.generated_by.startsWith('ollama:')).length,
        outJson: OUT_JSON,
        outCsv: OUT_CSV,
        sample: batch[0] ? { business: batch[0].business_name, email: batch[0].email, subject: batch[0].subject, first_line: batch[0].first_line } : null,
      },
      null,
      2
    )
  )
}

main()
