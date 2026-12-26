#!/usr/bin/env node
/**
 * Build 20 Distinct, Related, Minimalist AI Dynamics Email Campaigns
 * Aligned with Owner Directive (Dec 25):
 * - Short, straight-to-the-point, minimalist cold emails (no fluff, no spam hype, no AI slop)
 * - Core theme across all 20 (each with a DIFFERENT research-based angle):
 *   assess & improve workflow + automate to cut expenses with AI +
 *   if already using AI, verify security & process health so it stays safe
 * - Two-way Call/Text CTA: "call me or I can call you, text me or I can text you"
 *   (+1 (786) 643-2099 + https://www.aidynamic.pro/call-me)
 * - Prioritizes personal/direct decision-maker emails and verified phone numbers
 * - Enforces deliverability-guard.mjs on EVERY SINGLE email (0 violations allowed)
 * - Strictly excludes bounced/suppressed, MBMB-emailed, HotelRateIntel hospitality, and duplicate domains
 *
 * Outputs:
 * - data/leads/campaigns-20-manifest.json
 * - data/leads/outreach-ready-batch.json & .csv (updated cleanly for send-outreach-resend.mjs)
 * - data/leads/campaigns-20-review.html (interactive minimalist review & call/text dashboard)
 */
import fs from 'node:fs'
import path from 'node:path'
import {
  PUBLIC_WEBMAIL_DOMAINS,
  cleanShortName,
  inspectOutboundEmail,
  isCleanDeliverableEmail,
} from './lib/deliverability-guard.mjs'

const ROOT = path.resolve(import.meta.dirname, '..')
const LEADS_DIR = path.join(ROOT, 'data', 'leads')
const ENRICHED_JSON = path.join(LEADS_DIR, 'miami-b2b-leads-enriched.json')
const RESEARCH_JSON = path.join(LEADS_DIR, 'smart-smb-research.json')
const SUPPRESS_JSON = path.join(LEADS_DIR, 'bounced-suppressed.json')
const SENT_LOG = path.join(LEADS_DIR, 'resend-sent-log.json')
const SEQ_JSON = path.join(LEADS_DIR, 'resend-sequence-state.json')
const SCRUB_LOG = path.join(LEADS_DIR, 'scrub-audit-log.json')
const MBMB_SENT_JSON = path.resolve(ROOT, '..', 'MBMB-website', 'MARKETING', 'leads', 'mbmb-resend-sent-log.json')

const OUT_MANIFEST = path.join(LEADS_DIR, 'campaigns-20-manifest.json')
const OUT_BATCH_JSON = path.join(LEADS_DIR, 'outreach-ready-batch.json')
const OUT_BATCH_CSV = path.join(LEADS_DIR, 'outreach-ready-batch.csv')
const OUT_HTML = path.join(LEADS_DIR, 'campaigns-20-review.html')

const CONNECT_URL = 'https://www.aidynamic.pro/connect'
const FORBIDDEN_BRAND = ['ai dynamic pro', 'ai dynamic.pro', '22+ production', '22 production']
const CHAIN_OR_INST_RX = /\b(jiffy lube|firestone|midas|valvoline|pep boys|autozone|advance auto|napa auto|o'reilly auto|take 5|brake check|caliber collision|maaco|carmax|autonation|enterprise rent|hertz|avis|best buy|geek squad|apple store|ubreakifix|batteries plus|t-mobile|verizon|at&t|metro by|boost mobile|cricket wireless|xfinity|comcast|ups store|fedex office|staples|office depot|u-haul|public storage|extra space|cubesmart|supercuts|great clips|sport clips|planet fitness|la fitness|orangetheory|anytime fitness|equinox|crunch fitness|petco|petsmart|banfield|lenscrafters|pearle vision|america's best|servpro|roto-rooter|terminix|orkin|stanley steemer|molly maid|merry maids|two men and a truck|walmart|target|walgreens|cvs|publix|starbucks|mcdonald|burger king|chipotle|subway|h&r block|liberty tax|jackson hewitt|state farm|allstate|geico|progressive|farmers insurance|coldwell banker corporate|hilton|marriott|hyatt|wyndham)\b/i
const INST_DOMAIN_RX = /\.(edu|gov|mil)$/i
const ROLE_LOCALS = new Set([
  'info', 'contact', 'contactus', 'office', 'admin', 'hello', 'hi', 'support', 'help',
  'sales', 'team', 'front', 'frontdesk', 'reception', 'appointments', 'appointment',
  'intake', 'scheduling', 'schedule', 'bookings', 'booking', 'service', 'services',
  'customerservice', 'inquiries', 'inquiry', 'general', 'mail', 'marketing', 'staff',
])

const normKey = (s) => String(s || '').toLowerCase().replace(/[^a-z0-9]/g, '')
const csvEscape = (v) => {
  const s = String(v ?? '').replace(/\r?\n/g, ' ').trim()
  return /[",]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s
}
const escHtml = (s) =>
  String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;')

function segmentFor(lead) {
  const c = String(lead.category || '').toLowerCase()
  if (/hotel|hospitality|resort/.test(c)) return 'hospitality'
  if (/computer|tech repair|it service|electronics|mobile_phone|software/.test(c)) return 'computers_it'
  if (/auto|car_repair|car wash|detailing|tyre|tire|towing|body shop/.test(c)) return 'auto'
  if (/dental|dentist/.test(c)) return 'dental'
  if (/medspa|aesthetic/.test(c)) return 'medspa'
  if (/vet|pet/.test(c)) return 'vet'
  if (/opti/.test(c)) return 'optometry'
  if (/medical|clinic|therapy|chiro|rehab/.test(c)) return 'medical'
  if (/law|legal|attorney|notary/.test(c)) return 'legal'
  if (/real estate|property/.test(c)) return 'realestate'
  if (/contractor|construction|trade|hvac|plumb|roof|electric|carpenter|paint|window|locksmith|pest|moving|mover|cleaning|laundry|dry_cleaning/.test(c)) return 'trades'
  if (/account|cpa|tax|financial/.test(c)) return 'accounting'
  if (/insurance/.test(c)) return 'insurance'
  if (/fitness|wellness|salon|beauty|hair|barber/.test(c)) return 'fitness'
  if (/architect|design|consult|advertising|copyshop|print/.test(c)) return 'pro_services'
  return 'smb_general'
}

function emailTypeFor(lead) {
  if (lead.email_type) return lead.email_type
  const em = String(lead.email || '').toLowerCase().trim()
  const [local, dom] = em.split('@')
  if (!local || !dom) return 'unknown'
  if (PUBLIC_WEBMAIL_DOMAINS.has(dom)) return 'personal_webmail'
  if (ROLE_LOCALS.has(local.replace(/[._-]/g, ''))) return 'role_corp'
  return 'personal_corp'
}

function prettyCompanyName(raw = '') {
  return String(raw || '')
    .split(':')[0]
    .split(',')[0]
    .replace(/\s+with\s+keller\s+williams.*$/i, '')
    .replace(/\b(p\.?a\.?|p\.?l\.?l\.?c\.?|l\.?l\.?c\.?|inc\.?|corp\.?|ltd\.?|co\.?)\b\.?/gi, '')
    .replace(/\s{2,}/g, ' ')
    .trim()
}

function prettyToolName(raw = '') {
  const map = {
    intercom: 'Intercom',
    drift: 'Drift',
    tidio: 'Tidio',
    crisp: 'Crisp',
    tawk: 'Tawk.to',
    livechat: 'LiveChat',
    zendesk: 'Zendesk',
    hubspot_chat: 'HubSpot chat',
    manychat: 'ManyChat',
    birdeye: 'Birdeye',
    podium: 'Podium',
  }
  return map[raw] || ''
}

// 20 DISTINCT, GENUINELY HUMAN, REGULAR-EMAIL CAMPAIGNS
// Written the way Jasmel would actually type from Gmail:
// - short, plain, uneven natural rhythm (NO shared template skeleton!)
// - focuses on cutting costs/expenses, automation & speed, building custom apps with AI,
//   and making sure any AI already in use is safe/secure
// - natural two-way call/text closing varied across campaigns
const CAMPAIGN_DEFS = [
  {
    id: 'c01_workflow_cost',
    label: 'Save money + automate daily work',
    match: () => true,
    priority: 10,
    subject: (co) => `Quick question about ${co}`,
    greeting: (f) => (f ? `Hi ${f},` : 'Hey there,'),
    body: (name, city) =>
      `I work with small businesses around ${city} looking to cut monthly costs and speed things up with AI and automation. Sometimes that means taking boring repeat work off your plate, and sometimes building a simple custom app around how you already operate.\n\nIf you're already using any AI tools, I also check them over to make sure your setup is safe and not leaking data.`,
    cta: `Feel free to call or text me at (786) 643-2099, or reply with your number and a good time and I'll reach out.`,
    signoff: 'Best,',
  },
  {
    id: 'c02_ai_security_health',
    label: 'Already using AI/chat — keep it safe & faster',
    match: (l, s, sig, rs) => Boolean(rs?.uses_ai_or_chat),
    priority: 100,
    subject: (co) => `Your chat setup at ${co}`,
    greeting: (f) => (f ? `Hey ${f},` : 'Hi,'),
    body: (name, city, sig, rs) => {
      const toolKey = (rs?.ai_tools || []).find((t) => t !== 'ai_mention')
      const tool = prettyToolName(toolKey)
      const firstLine = tool
        ? `Noticed ${name} is running ${tool} on your site.`
        : `Looks like ${name} is already using chat or AI tools on your site.`
      return `${firstLine} Most teams turn those tools on once and never check if they're actually saving money, slowing things down, or exposing customer info.\n\nI help local companies speed up workflows, automate what costs too much by hand, build custom apps when off-the-shelf software falls short, and lock down AI setups so they stay safe.`
    },
    cta: `Text or call me anytime at (786) 643-2099, or just send your number and I'll give you a quick call.`,
    signoff: 'Thanks,',
  },
  {
    id: 'c03_missed_calls',
    label: 'Stop losing lunch & after-hours calls',
    match: (l, s, sig) => ['trades', 'auto', 'medical', 'dental', 'smb_general'].includes(sig),
    priority: 40,
    subject: (co) => `Missed calls at ${co}`,
    greeting: (f) => (f ? `Hi ${f},` : 'Hello,'),
    body: (name, city) =>
      `Quick thought for ${name}. When phones roll to voicemail during lunch or after hours, most callers in ${city} just dial the next place.\n\nI build lightweight AI call/text setups and small custom tools that answer faster, automate follow-ups, and cut front-desk payroll spend without replacing your team. Also happy to check any AI tools you're already paying for to be sure they're safe.`,
    cta: `If it's worth a 5-minute chat, call or text me at (786) 643-2099, or reply with your cell and I'll call you.`,
    signoff: 'Cheers,',
  },
  {
    id: 'c04_computers_it_shops',
    label: 'Computers & IT services: ticket/repair automation & custom apps',
    match: (l, s, sig) => ['computers_it', 'pro_services', 'smb_general'].includes(sig),
    priority: 94,
    subject: (co) => `Repair & ticket workflow at ${co}`,
    greeting: (f) => (f ? `Hey ${f},` : 'Hi there,'),
    body: (name) =>
      `Between diagnostics, status updates, and parts quotes, tech and service shops lose a lot of hours to repeat messages. I help teams like ${name} automate status updates, cut monthly tool costs, and build fast custom apps with AI.\n\nIf you already run AI tools internally, I also double-check they're configured safely so client data stays private.`,
    cta: `Call or text me at (786) 643-2099 if you want to talk it through, or drop your number and I'll text you.`,
    signoff: 'Best,',
  },
  {
    id: 'c05_trades_quotes',
    label: 'Contractors: speed up quotes & cut office spend',
    match: (l, s, sig) => sig === 'trades',
    priority: 95,
    subject: (co) => `Estimates & calls at ${co}`,
    greeting: (f) => (f ? `Hi ${f},` : 'Hey,'),
    body: (name) =>
      `I know when crews are out on jobs, estimates and callbacks pile up fast. I build simple automation and small custom apps for ${name} that speed up quote follow-ups, answer phones faster, and lower monthly office costs.\n\nIf you're already trying AI tools, I'll also double-check they're configured safely so nothing breaks or leaks.`,
    cta: `You can call or text me directly at (786) 643-2099, or just reply with the best number to reach you.`,
    signoff: 'Thanks,',
  },
  {
    id: 'c06_legal_safe_intake',
    label: 'Law firms: faster intake + strict AI safety',
    match: (l, s, sig) => sig === 'legal',
    priority: 90,
    subject: (co) => `AI safety & intake at ${co}`,
    greeting: (f) => (f ? `Hello ${f},` : 'Hello,'),
    body: (name) =>
      `A lot of firms around Miami are testing AI for intake and routine paperwork, which saves money and time when done right, but creates real privacy risk if staff paste client details into random tools.\n\nI help law offices automate intake and admin faster, build private internal apps when needed, and verify your AI setup stays secure and clean.`,
    cta: `Happy to jump on a quick call or text. Reach me at (786) 643-2099, or reply with your number and preferred time.`,
    signoff: 'Best regards,',
  },
  {
    id: 'c07_accounting_docs',
    label: 'CPA & tax: cut chasing docs & manual work',
    match: (l, s, sig) => sig === 'accounting',
    priority: 92,
    subject: (co) => `Document chasing at ${co}`,
    greeting: (f) => (f ? `Hi ${f},` : 'Hi there,'),
    body: (name) =>
      `Chasing missing client documents and sorting PDFs eats up way too much staff time during busy season. I build simple automations and lightweight custom apps that cut that manual work down so your team runs faster at lower cost.\n\nIf your office already uses AI tools, I also check permissions and data safety so client tax records stay protected.`,
    cta: `Text or call me at (786) 643-2099, or send over your number and I'll reach out when works for you.`,
    signoff: 'Best,',
  },
  {
    id: 'c08_realestate_speed',
    label: 'Real estate: reply faster & build custom tools',
    match: (l, s, sig) => sig === 'realestate',
    priority: 88,
    subject: (co) => `Faster follow-up for ${co}`,
    greeting: (f) => (f ? `Hey ${f},` : 'Hi,'),
    body: (name, city) =>
      `In ${city} real estate, whoever replies first usually gets the showing. I help brokerages automate lead follow-up, clean up CRM grunt work, and even build quick custom apps so agents spend less money and move faster.\n\nAnd if your team already uses AI tools, I check them so client info and listings stay accurate and safe.`,
    cta: `Call or text me at (786) 643-2099, or reply with your cell and I'll text you back.`,
    signoff: 'Talk soon,',
  },
  {
    id: 'c09_dental_medspa_chairs',
    label: 'Dental/MedSpa: fewer empty chairs & lower spend',
    match: (l, s, sig) => ['dental', 'medspa'].includes(sig),
    priority: 85,
    subject: (co) => `Scheduling at ${co}`,
    greeting: (f) => (f ? `Hi ${f},` : 'Hello,'),
    body: (name) =>
      `Front desks spend hours every week confirming appointments and returning missed calls. I help practices automate those reminders, cut overhead, and build small custom tools that make booking faster for patients.\n\nIf you're already using AI software anywhere in the office, I can also do a quick safety check on it.`,
    cta: `Feel free to text or call (786) 643-2099, or reply with your number and I'll call you briefly.`,
    signoff: 'Best,',
  },
  {
    id: 'c10_auto_bay_calls',
    label: 'Auto shops: faster updates & less overhead',
    match: (l, s, sig) => sig === 'auto',
    priority: 93,
    subject: (co) => `Phone flow at ${co}`,
    greeting: (f) => (f ? `Hey ${f},` : 'Hey there,'),
    body: (name) =>
      `When your crew is under a hood, nobody wants to answer 20 calls asking if a car is ready or what a job costs. I build straightforward call/text automations and simple apps that speed up updates and save money on front-desk work.\n\nIf you're already using any AI software, I also make sure it's set up safely and actually helping.`,
    cta: `Give me a ring or shoot a text to (786) 643-2099, or reply with your number and I'll call you.`,
    signoff: 'Thanks,',
  },
  {
    id: 'c11_vet_optometry',
    label: 'Vet/Optometry: lighter phones & custom reminders',
    match: (l, s, sig) => ['vet', 'optometry'].includes(sig),
    priority: 89,
    subject: (co) => `Front desk help for ${co}`,
    greeting: (f) => (f ? `Hi ${f},` : 'Hello,'),
    body: (name) =>
      `I help local clinics automate repeat-visit reminders and routine phone questions so staff aren't buried all day and monthly costs stay lower. When clinics need something specific, I also build small custom apps with AI to make daily tasks faster.\n\nIf you're using AI tools already, I'll check them to keep patient data safe.`,
    cta: `Call or text me at (786) 643-2099, or drop your number and I'll follow up.`,
    signoff: 'Best,',
  },
  {
    id: 'c12_insurance_renewals',
    label: 'Insurance: automate renewals & protect data',
    match: (l, s, sig) => sig === 'insurance',
    priority: 91,
    subject: (co) => `Renewals at ${co}`,
    greeting: (f) => (f ? `Hi ${f},` : 'Hi there,'),
    body: (name) =>
      `Policy renewals and intake paperwork take a ton of repeat manual effort. I help agencies automate those follow-ups and build lightweight custom apps with AI to speed things up and lower admin expenses.\n\nSince client files are sensitive, I also review any AI tools you already use to make sure security and workflow health look good.`,
    cta: `You can text or call (786) 643-2099, or reply with the best number and time for me to call you.`,
    signoff: 'Best,',
  },
  {
    id: 'c13_spreadsheets_admin',
    label: 'Cut copy-paste spreadsheets & build mini-apps',
    match: (l, s, sig) => ['pro_services', 'accounting', 'realestate', 'smb_general', 'fitness'].includes(sig),
    priority: 35,
    subject: (co) => `Less spreadsheet work at ${co}`,
    greeting: (f) => (f ? `Hey ${f},` : 'Hi,'),
    body: (name) =>
      `If your team still copies info back and forth between emails, forms, and spreadsheets, that's usually the easiest money to save. I replace that manual stuff with clean automations or a fast custom app built with AI.\n\nIf you've already got AI tools running, I'll also double-check they're safe and working properly.`,
    cta: `Call or text me at (786) 643-2099 anytime, or send your number and I'll reach out.`,
    signoff: 'Cheers,',
  },
  {
    id: 'c14_staff_chatgpt_guardrails',
    label: 'Team using ChatGPT? Keep it safe & save hours',
    match: (l, s, sig) => ['pro_services', 'legal', 'medical', 'accounting', 'insurance', 'smb_general'].includes(sig),
    priority: 32,
    subject: (co) => `Team AI usage at ${co}`,
    greeting: (f) => (f ? `Hi ${f},` : 'Hello,'),
    body: (name) =>
      `Most small companies already have someone using ChatGPT on their own, which is great for speed, unless client data ends up in the wrong place. I help ${name} set simple safety guardrails, automate repetitive work to cut costs, and build small custom AI tools tailored to your team.`,
    cta: `Feel free to call or text (786) 643-2099, or reply with your number and I'll text you.`,
    signoff: 'Best,',
  },
  {
    id: 'c15_owner_cost_audit',
    label: 'Short look at software spend & bottlenecks',
    match: () => true,
    priority: 25,
    subject: (co) => `Cutting tool & admin costs at ${co}`,
    greeting: (f) => (f ? `Hi ${f},` : 'Hey there,'),
    body: (name) =>
      `I help local owners find where they're overpaying on slow manual work or bloated monthly software. Usually a couple quick AI automations, or a small custom app replacing three separate tools, cuts costs right away and speeds everything up.\n\nI also check any AI you're already using so security stays tight.`,
    cta: `Call or text me at (786) 643-2099, or reply with your number and I'll give you a quick ring.`,
    signoff: 'Thanks,',
  },
  {
    id: 'c16_quote_invoice_followup',
    label: 'Automate quote & invoice follow-ups',
    match: (l, s, sig) => ['trades', 'auto', 'pro_services', 'legal', 'accounting'].includes(sig),
    priority: 45,
    subject: (co) => `Quote follow-ups at ${co}`,
    greeting: (f) => (f ? `Hey ${f},` : 'Hi,'),
    body: (name) =>
      `Open quotes and late invoices slip through the cracks when everyone's busy. I build simple automations and custom mini-apps for ${name} that follow up automatically, move work faster, and lower admin expenses.\n\nIf you already use AI tools, I'll check them over so your workflow stays safe and reliable.`,
    cta: `Text or call me at (786) 643-2099, or drop your number and I'll reach out.`,
    signoff: 'Best,',
  },
  {
    id: 'c17_review_checkin_flow',
    label: 'Faster client check-ins & custom app ideas',
    match: (l, s, sig) => ['fitness', 'dental', 'medspa', 'auto', 'vet', 'optometry', 'trades'].includes(sig),
    priority: 42,
    subject: (co) => `Client follow-up at ${co}`,
    greeting: (f) => (f ? `Hi ${f},` : 'Hey there,'),
    body: (name) =>
      `After a job or appointment, quick text check-ins bring repeat business back without someone chasing people manually. I help local teams automate that, cut monthly overhead, and build custom AI tools to make daily work faster.\n\nAlso happy to check any AI you're already running to be sure it's safe.`,
    cta: `Call or text me at (786) 643-2099, or reply with your cell and I'll text you.`,
    signoff: 'Thanks,',
  },
  {
    id: 'c18_form_only_gap',
    label: 'Site form only — turn inquiries into instant texts',
    match: (l, s, sig, rs) => Boolean(rs?.has_form_only),
    priority: 75,
    subject: (co) => `Website form at ${co}`,
    greeting: (f) => (f ? `Hi ${f},` : 'Hello,'),
    body: (name) =>
      `I checked ${name}'s website and saw it uses a contact form without instant booking or text-back. Connecting that form to simple AI follow-up or a quick custom app speeds up responses and lowers the cost of handling new leads.\n\nIf you're using any AI tools behind the scenes already, I also check them for safety and clean processes.`,
    cta: `Shoot me a text or call at (786) 643-2099, or reply with your number and I'll call you.`,
    signoff: 'Best,',
  },
  {
    id: 'c19_ai_vendor_check',
    label: 'Consolidate software & build your own app',
    match: (l, s, sig) => ['pro_services', 'medical', 'dental', 'legal', 'accounting', 'insurance', 'realestate'].includes(sig),
    priority: 28,
    subject: (co) => `Software & AI check for ${co}`,
    greeting: (f) => (f ? `Hi ${f},` : 'Hi there,'),
    body: (name) =>
      `Before paying for another monthly subscription, sometimes it's cheaper and faster to automate what you have or build one small custom app around ${name}'s actual workflow.\n\nI also review existing AI tools and vendors to make sure client data isn't leaking and your processes stay healthy.`,
    cta: `Call or text me at (786) 643-2099 if that's helpful, or reply with your number and I'll reach out.`,
    signoff: 'Best,',
  },
  {
    id: 'c20_local_walkthrough',
    label: 'Local Miami coffee / quick app & workflow chat',
    match: (l) => /miami|brickell|gables|doral|aventura|hialeah|beach/i.test(l.neighborhood || l.address || 'Miami'),
    priority: 30,
    subject: (co) => `Local Miami intro (${co})`,
    greeting: (f) => (f ? `Hey ${f},` : 'Hi there,'),
    body: (name, city) =>
      `I'm right here in Miami Beach and help ${city} businesses save money, speed up daily operations with automation, and build custom apps using AI. If ${name} already uses AI, I also double-check security and processes so nothing slips.`,
    cta: `Happy to swing by for 10 minutes, hop on a call, or text. My line is (786) 643-2099, or send yours and I'll call or text you.`,
    signoff: 'Best,',
  },
]

function shortSubjectCompany(raw = '', maxWords = 3) {
  const cleaned = prettyCompanyName(raw)
  const words = cleaned
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, maxWords)
    .map((w) => (w.length >= 4 && w === w.toUpperCase() && /[A-Z]/.test(w) ? w[0] + w.slice(1).toLowerCase() : w))
  while (words.length > 1 && /^(by|of|for|at|the|and|or|to|in|on|with|from|a|an|&)$/i.test(words[words.length - 1])) {
    words.pop()
  }
  return words.join(' ').replace(/[,:\-&]+$/, '').trim() || 'your team'
}

function isExplicitSpanishLead(lead, rs) {
  if (rs?.explicit_spanish === true) return true
  const nm = String(lead.business_name || '')
  return /\b(taller|abogados|contabilidad|reparaci[oó]n|servicios|cl[ií]nica|seguros|peluquer[ií]a|imprenta)\b/i.test(nm)
}

function buildEmailText(def, lead, rs) {
  const company = prettyCompanyName(lead.business_name || 'your company') || 'your company'
  const shortCo = shortSubjectCompany(lead.business_name || company, 3)
  const city = (lead.neighborhood || 'Miami').replace(/,?\s*FL.*$/i, '').trim() || 'Miami'
  const seg = segmentFor(lead)
  const firstRaw = lead.decision_maker ? lead.decision_maker.split(/\s+/)[0] : ''
  const first = firstRaw && /^[A-Za-z]{2,18}$/.test(firstRaw) ? firstRaw : ''
  const unsubUrl = `https://www.aidynamic.pro/api/email-campaign?action=unsubscribe&email=${encodeURIComponent(lead.email)}`

  // Default English — ONLY use Spanish when the business explicitly operates in Spanish
  if (isExplicitSpanishLead(lead, rs)) {
    const subject = `Consulta rápida para ${shortCo}`
    const greeting = first ? `Hola ${first},` : 'Hola,'
    const textBody = [
      greeting,
      '',
      `Trabajo con negocios locales en ${city} para bajar costos mensuales, automatizar tareas repetitivas y crear aplicaciones simples a medida con IA para trabajar más rápido.`,
      '',
      `Si en ${company} ya usan herramientas de IA, también reviso que el proceso y la seguridad de sus datos estén bien cuidados.`,
      '',
      `Me puedes llamar o escribir por texto al (786) 643-2099, responder con tu número para llamarte, o dejarme un mensaje aquí: ${CONNECT_URL}`,
      '',
      'Saludos,',
      'Jasmel Acosta',
      'AI Dynamics · (786) 643-2099',
      '401 69th St, Miami Beach, FL 33141',
      `Not relevant? Unsubscribe: ${unsubUrl}`,
    ].join('\n')
    return { subject, textBody, unsubUrl, greeting, seg, shortCo, city, lang: 'es' }
  }

  const greeting = def.greeting ? def.greeting(first) : (first ? `Hi ${first},` : 'Hi there,')
  const subject = def.subject(shortCo)
  const bodyBlock = def.body(company, city, seg, rs)
  const signoff = def.signoff || 'Best,'
  const ctaLine = `${def.cta}\n\nYou can also reach me on my contact page: ${CONNECT_URL}`

  const textBody = [
    greeting,
    '',
    bodyBlock,
    '',
    ctaLine,
    '',
    signoff,
    'Jasmel Acosta',
    'AI Dynamics · (786) 643-2099',
    '401 69th St, Miami Beach, FL 33141',
    `Not relevant? Unsubscribe: ${unsubUrl}`,
  ].join('\n')

  return { subject, textBody, unsubUrl, greeting, seg, shortCo, city, lang: 'en' }
}

function main() {
  const enrObj = fs.existsSync(ENRICHED_JSON) ? JSON.parse(fs.readFileSync(ENRICHED_JSON, 'utf8')) : { leads: [] }
  const researchMap = fs.existsSync(RESEARCH_JSON) ? JSON.parse(fs.readFileSync(RESEARCH_JSON, 'utf8')).by_company || {} : {}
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
  const seqEmails = new Set(
    fs.existsSync(SEQ_JSON)
      ? Object.keys(JSON.parse(fs.readFileSync(SEQ_JSON, 'utf8')).contacts || {}).map((e) => e.toLowerCase().trim())
      : []
  )
  const mbmbSent = new Set(
    fs.existsSync(MBMB_SENT_JSON)
      ? Object.keys(JSON.parse(fs.readFileSync(MBMB_SENT_JSON, 'utf8'))).map((e) => e.toLowerCase().trim())
      : []
  )

  // Clean uncontacted email candidates (prioritize personal_corp > personal_webmail > role_corp, AND phone present!)
  const seenEmails = new Set()
  const candidates = []
  for (const l of enrObj.leads || []) {
    const em = String(l.email || '').toLowerCase().trim()
    if (!em || !l.mx_verified) continue
    if (seenEmails.has(em) || suppressed.has(em) || sentEmails.has(em) || seqEmails.has(em) || mbmbSent.has(em)) continue
    if (CHAIN_OR_INST_RX.test(l.business_name || '') || INST_DOMAIN_RX.test(em.split('@')[1] || '')) continue
    const seg = segmentFor(l)
    if (seg === 'hospitality') continue
    if (!isCleanDeliverableEmail(em).ok) continue
    seenEmails.add(em)
    const et = emailTypeFor(l)
    const rs = l.research_signals || researchMap[normKey(l.business_name)] || {}
    const score =
      (et === 'personal_corp' ? 100 : et === 'personal_webmail' ? 75 : et === 'other_corp' ? 40 : 20) +
      (l.phone ? 30 : 0) +
      (l.decision_maker ? 20 : 0) +
      (rs.uses_ai_or_chat ? 15 : 0) +
      (rs.has_form_only ? 10 : 0)
    candidates.push({ lead: l, email: em, email_type: et, seg, rs, score })
  }

  candidates.sort((a, b) => b.score - a.score)

  // 1) Guarantee each of the 20 campaigns gets a distinct lead when enough leads exist (or showcase template if fewer)
  const assignedByCampaign = Object.fromEntries(CAMPAIGN_DEFS.map((c) => [c.id, []]))
  const usedEmails = new Set()
  const usedDomains = new Set()
  const guardFailures = []

  // First pass: assign best matching uncontacted lead per campaign (strictly unique email + unique corporate domain)
  for (const def of CAMPAIGN_DEFS) {
    let pick = null
    for (const c of candidates) {
      if (usedEmails.has(c.email)) continue
      const dom = c.email.split('@')[1]
      if (!PUBLIC_WEBMAIL_DOMAINS.has(dom) && usedDomains.has(dom)) continue
      if (def.match(c.lead, c.email_type, c.seg, c.rs)) {
        pick = c
        break
      }
    }
    if (!pick) continue
    const rendered = buildEmailText(def, pick.lead, pick.rs)
    const gate = inspectOutboundEmail({
      toEmail: pick.email,
      subject: rendered.subject,
      textBody: rendered.textBody,
      isColdStep1: true,
      hasReplyThread: false,
      forbiddenBrandStrings: FORBIDDEN_BRAND,
    })
    if (!gate.ok) {
      guardFailures.push({ campaign: def.id, email: pick.email, issues: gate.issues })
      continue
    }
    usedEmails.add(pick.email)
    const dom = pick.email.split('@')[1]
    if (!PUBLIC_WEBMAIL_DOMAINS.has(dom)) usedDomains.add(dom)
    assignedByCampaign[def.id].push({
      campaign_id: def.id,
      campaign_label: def.label,
      business_name: pick.lead.business_name,
      category: pick.lead.category,
      segment: rendered.seg,
      neighborhood: rendered.city,
      decision_maker: pick.lead.decision_maker || '',
      email: pick.email,
      email_type: pick.email_type,
      phone: pick.lead.phone || '',
      website: pick.lead.website || '',
      research_signals: pick.rs,
      priority_score: pick.score,
      subject: rendered.subject,
      text_body: rendered.textBody,
      word_count: (rendered.textBody.match(/\b\w+\b/g) || []).length,
      unsubscribe_url: rendered.unsubUrl,
      guard_ok: true,
      generated_by: `campaign20:${def.id}`,
    })
  }

  // Second pass: assign remaining clean uncontacted leads round-robin to their best-matching campaign
  for (const c of candidates) {
    if (usedEmails.has(c.email)) continue
    const dom = c.email.split('@')[1]
    if (!PUBLIC_WEBMAIL_DOMAINS.has(dom) && usedDomains.has(dom)) continue
    const matching = CAMPAIGN_DEFS.filter((d) => d.match(c.lead, c.email_type, c.seg, c.rs)).sort(
      (a, b) => b.priority - a.priority || assignedByCampaign[a.id].length - assignedByCampaign[b.id].length
    )
    const def = matching[0] || CAMPAIGN_DEFS[0]
    const rendered = buildEmailText(def, c.lead, c.rs)
    const gate = inspectOutboundEmail({
      toEmail: c.email,
      subject: rendered.subject,
      textBody: rendered.textBody,
      isColdStep1: true,
      hasReplyThread: false,
      forbiddenBrandStrings: FORBIDDEN_BRAND,
    })
    if (!gate.ok) {
      guardFailures.push({ campaign: def.id, email: c.email, issues: gate.issues })
      continue
    }
    usedEmails.add(c.email)
    if (!PUBLIC_WEBMAIL_DOMAINS.has(dom)) usedDomains.add(dom)
    assignedByCampaign[def.id].push({
      campaign_id: def.id,
      campaign_label: def.label,
      business_name: c.lead.business_name,
      category: c.lead.category,
      segment: rendered.seg,
      neighborhood: rendered.city,
      decision_maker: c.lead.decision_maker || '',
      email: c.email,
      email_type: c.email_type,
      phone: c.lead.phone || '',
      website: c.lead.website || '',
      research_signals: c.rs,
      priority_score: c.score,
      subject: rendered.subject,
      text_body: rendered.textBody,
      word_count: (rendered.textBody.match(/\b\w+\b/g) || []).length,
      unsubscribe_url: rendered.unsubUrl,
      guard_ok: true,
      generated_by: `campaign20:${def.id}`,
    })
  }

  // Validate ALL 20 campaign templates even if a specific campaign had 0 matched leads
  const campaignTemplates = CAMPAIGN_DEFS.map((def) => {
    const sampleRendered = buildEmailText(
      def,
      { business_name: 'Miami Example Co', neighborhood: 'Miami', category: 'Business', email: 'owner@miamiexample.com', decision_maker: 'Alex' },
      { uses_ai_or_chat: true, ai_tools: ['tidio'], has_spanish: true, has_form_only: true }
    )
    const tplGate = inspectOutboundEmail({
      toEmail: 'owner@miamiexample.com',
      subject: sampleRendered.subject,
      textBody: sampleRendered.textBody,
      isColdStep1: true,
      hasReplyThread: false,
      forbiddenBrandStrings: FORBIDDEN_BRAND,
    })
    return {
      id: def.id,
      label: def.label,
      assigned_count: assignedByCampaign[def.id].length,
      template_guard_ok: tplGate.ok,
      template_guard_issues: tplGate.issues,
      sample_subject: sampleRendered.subject,
      sample_body: sampleRendered.textBody,
      sample_words: (sampleRendered.textBody.match(/\b\w+\b/g) || []).length,
    }
  })

  // Flatten round-robin so the first 20 queued emails cover ALL 20 distinct campaigns (1 each!)
  const newBatch = []
  const maxPerCamp = Math.max(0, ...CAMPAIGN_DEFS.map((d) => assignedByCampaign[d.id].length))
  for (let i = 0; i < maxPerCamp; i++) {
    for (const def of CAMPAIGN_DEFS) {
      if (assignedByCampaign[def.id][i]) newBatch.push(assignedByCampaign[def.id][i])
    }
  }

  const priorBatch = fs.existsSync(OUT_BATCH_JSON)
    ? (JSON.parse(fs.readFileSync(OUT_BATCH_JSON, 'utf8')).batch || []).filter((x) => {
        const em = String(x.email || '').toLowerCase().trim()
        return em && (sentEmails.has(em) || seqEmails.has(em)) && !suppressed.has(em) && isCleanDeliverableEmail(em).ok
      })
    : []
  const priorSeen = new Set()
  const keptPrior = priorBatch.filter((x) => {
    const em = x.email.toLowerCase().trim()
    if (priorSeen.has(em) || usedEmails.has(em)) return false
    priorSeen.add(em)
    return true
  })

  const fullBatch = [...newBatch, ...keptPrior]

  // Save manifest + outreach-ready-batch.{json,csv}
  const manifest = {
    generated_at: new Date().toISOString(),
    campaigns_total: CAMPAIGN_DEFS.length,
    campaigns_with_leads: campaignTemplates.filter((c) => c.assigned_count > 0).length,
    templates_passing_guard: campaignTemplates.filter((c) => c.template_guard_ok).length,
    new_uncontacted_assigned: newBatch.length,
    prior_contacted_retained_for_followups: keptPrior.length,
    total_candidates_available: candidates.length,
    guard_failures_count: guardFailures.length,
    guard_failures: guardFailures,
    email_type_breakdown: {
      personal_corp: newBatch.filter((x) => x.email_type === 'personal_corp').length,
      personal_webmail: newBatch.filter((x) => x.email_type === 'personal_webmail').length,
      role_corp: newBatch.filter((x) => x.email_type === 'role_corp').length,
      other_corp: newBatch.filter((x) => x.email_type === 'other_corp').length,
    },
    with_phone_count: newBatch.filter((x) => x.phone).length,
    campaigns: campaignTemplates,
    assignments: assignedByCampaign,
  }
  fs.writeFileSync(OUT_MANIFEST, JSON.stringify(manifest, null, 2), 'utf8')

  fs.writeFileSync(
    OUT_BATCH_JSON,
    JSON.stringify({ generated_at: new Date().toISOString(), count: fullBatch.length, batch: fullBatch }, null, 2),
    'utf8'
  )

  const headers = [
    'campaign_id', 'business_name', 'category', 'segment', 'neighborhood',
    'decision_maker', 'email', 'email_type', 'phone', 'website', 'subject', 'word_count', 'generated_by',
  ]
  const csvLines = [headers.join(',')]
  for (const r of fullBatch) {
    csvLines.push(headers.map((h) => csvEscape(r[h] ?? '')).join(','))
  }
  fs.writeFileSync(OUT_BATCH_CSV, csvLines.join('\n'), 'utf8')

  // Build interactive minimalist HTML review dashboard
  const scrubReport = fs.existsSync(SCRUB_LOG) ? JSON.parse(fs.readFileSync(SCRUB_LOG, 'utf8')) : null
  const html = `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8" />
<meta name="viewport" content="width=device-width,initial-scale=1" />
<title>AI Dynamics — 20 Minimalist Email Campaigns Review</title>
<style>
  :root { --bg:#0d1117; --card:#161b22; --border:#30363d; --text:#e6edf3; --muted:#8b949e; --accent:#2f81f7; --ok:#3fb950; --warn:#d29922; }
  * { box-sizing:border-box; }
  body { margin:0; padding:24px; font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,sans-serif; background:var(--bg); color:var(--text); line-height:1.45; }
  h1 { margin:0 0 6px; font-size:22px; }
  .sub { color:var(--muted); margin:0 0 20px; font-size:13px; }
  .stats { display:grid; grid-template-columns:repeat(auto-fit,minmax(160px,1fr)); gap:12px; margin-bottom:24px; }
  .stat { background:var(--card); border:1px solid var(--border); border-radius:10px; padding:14px; }
  .stat b { display:block; font-size:22px; color:#fff; }
  .stat span { font-size:12px; color:var(--muted); }
  .grid { display:grid; grid-template-columns:repeat(auto-fit,minmax(380px,1fr)); gap:14px; }
  .card { background:var(--card); border:1px solid var(--border); border-radius:10px; padding:16px; }
  .card h2 { margin:0 0 6px; font-size:15px; display:flex; justify-content:space-between; align-items:center; gap:8px; }
  .badge { font-size:11px; padding:2px 8px; border-radius:99px; background:#1f6feb22; color:#79c0ff; border:1px solid #1f6feb55; white-space:nowrap; }
  .badge.ok { background:#23863622; color:#56d364; border-color:#23863666; }
  .lead { font-size:12px; color:var(--muted); margin:8px 0; padding:8px 10px; background:#0d1117; border-radius:6px; border:1px solid var(--border); }
  .lead a { color:#79c0ff; text-decoration:none; }
  pre { margin:8px 0 0; white-space:pre-wrap; font-family:ui-monospace,SFMono-Regular,Consolas,monospace; font-size:12px; background:#0d1117; border:1px solid var(--border); padding:10px; border-radius:6px; color:#d0d7de; }
</style>
</head>
<body>
  <h1>AI Dynamics — 20 Minimalist Local SMB Campaigns</h1>
  <p class="sub">Generated ${escHtml(manifest.generated_at)} · Sender: <code>jasmel@aidynamic.pro</code> · Guard: <code>deliverability-guard.mjs</code> · 0 emails sent automatically (review first)</p>
  <div class="stats">
    <div class="stat"><b>${manifest.campaigns_total}</b><span>Distinct Campaigns (${manifest.templates_passing_guard}/20 pass guard)</span></div>
    <div class="stat"><b>${manifest.new_uncontacted_assigned}</b><span>Clean Uncontacted SMBs Assigned</span></div>
    <div class="stat"><b>${manifest.email_type_breakdown.personal_corp + manifest.email_type_breakdown.personal_webmail}</b><span>Personal / Direct Emails</span></div>
    <div class="stat"><b>${manifest.with_phone_count}</b><span>With Call/Text Phone #</span></div>
    <div class="stat"><b>${scrubReport ? scrubReport.scrub_summary.total_suppressed : 0}</b><span>Bounced/Spam Suppressed</span></div>
    <div class="stat"><b>${manifest.guard_failures_count}</b><span>Guard Failures (Target: 0)</span></div>
  </div>
  <div class="grid">
    ${campaignTemplates
      .map((t) => {
        const list = assignedByCampaign[t.id] || []
        const first = list[0]
        return `<div class="card">
          <h2>${escHtml(t.id)} — ${escHtml(t.label)} <span class="badge ${t.template_guard_ok ? 'ok' : ''}">${list.length} lead${list.length === 1 ? '' : 's'}</span></h2>
          ${
            first
              ? `<div class="lead"><strong>${escHtml(first.business_name)}</strong> (${escHtml(first.category)}, ${escHtml(first.neighborhood)})<br/>
                 Email: <code>${escHtml(first.email)}</code> [${escHtml(first.email_type)}]${first.phone ? ` · <a href="tel:${escHtml(first.phone.replace(/\D/g, ''))}">${escHtml(first.phone)}</a>` : ''}<br/>
                 Subject: <code>${escHtml(first.subject)}</code> (${first.word_count} words)</div>
                 <pre>${escHtml(first.text_body)}</pre>`
              : `<div class="lead">Template ready (no extra unmatched lead needed yet) · Sample Subject: <code>${escHtml(t.sample_subject)}</code> (${t.sample_words} words)</div>
                 <pre>${escHtml(t.sample_body)}</pre>`
          }
        </div>`
      })
      .join('\n')}
  </div>
</body>
</html>`
  fs.writeFileSync(OUT_HTML, html, 'utf8')

  console.log(
    JSON.stringify(
      {
        campaigns_total: manifest.campaigns_total,
        campaigns_with_leads: manifest.campaigns_with_leads,
        templates_passing_guard: manifest.templates_passing_guard,
        new_uncontacted_assigned: manifest.new_uncontacted_assigned,
        prior_contacted_retained: manifest.prior_contacted_retained_for_followups,
        email_type_breakdown: manifest.email_type_breakdown,
        with_phone_count: manifest.with_phone_count,
        guard_failures_count: manifest.guard_failures_count,
        outputs: { manifest: OUT_MANIFEST, batchJson: OUT_BATCH_JSON, batchCsv: OUT_BATCH_CSV, reviewHtml: OUT_HTML },
      },
      null,
      2
    )
  )
}

main()
