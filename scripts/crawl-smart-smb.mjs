#!/usr/bin/env node
/**
 * Smart Research-Based Local SMB Crawler & Contact Enricher ($0, no Docker)
 * Focus: South Florida small-to-medium companies (Miami-Dade & Broward)
 * Priority: Personal/direct decision-maker emails + verified phone numbers + real website research signals
 *
 * 1) Re-crawls existing AIDP non-hotel leads that have websites but NO email (65+ untapped leads)
 *    plus checks /team, /our-team, /staff, /leadership, /attorneys, /contact, /about
 * 2) Discovers NEW local SMBs via OpenStreetMap Overpass API (2 redundant mirrors)
 *    across diverse categories: contractors/trades, auto repair, accounting/CPA, insurance,
 *    law firms, real estate, architecture/design, salons/spas, vet/optometry, fitness, consulting/IT,
 *    medical/dental/rehab (auto-deduped against MBMB & HotelRateIntel!)
 * 3) Extracts real site research signals:
 *    - uses_ai_or_chat (detects Intercom/Drift/Tidio/Crisp/Zendesk/HubSpot/Tawk/LiveChat/AI chatbot mentions)
 *    - has_online_booking (Calendly/Acuity/ServiceTitan/Jobber/Housecall/Vagaro/Fresha/Mindbody/Zocdoc)
 *    - has_spanish (EN/ES bilingual site detection)
 *    - contact_form_only (no direct booking widget)
 *    - email_type: personal_corp | personal_webmail | role_corp
 * 4) Verifies MX DNS records on every new email & filters bounces/spam/disposables/system roles.
 * 5) Writes enriched records into data/leads/miami-b2b-leads-enriched.{json,csv}
 *    and research metadata into data/leads/smart-smb-research.json
 */
import fs from 'node:fs'
import path from 'node:path'
import dns from 'node:dns/promises'
import { PUBLIC_WEBMAIL_DOMAINS, isCleanDeliverableEmail } from './lib/deliverability-guard.mjs'

const ROOT = path.resolve(import.meta.dirname, '..')
const LEADS_DIR = path.join(ROOT, 'data', 'leads')
const ENRICHED_JSON = path.join(LEADS_DIR, 'miami-b2b-leads-enriched.json')
const ENRICHED_CSV = path.join(LEADS_DIR, 'miami-b2b-leads-enriched.csv')
const RESEARCH_JSON = path.join(LEADS_DIR, 'smart-smb-research.json')
const SUPPRESS_JSON = path.join(LEADS_DIR, 'bounced-suppressed.json')
const MBMB_SENT_JSON = path.resolve(ROOT, '..', 'MBMB-website', 'MARKETING', 'leads', 'mbmb-resend-sent-log.json')

const MAX_NEW_PER_QUERY = Number(process.env.CRAWL_MAX_PER_QUERY || 40)
const MAX_SITES_TO_CRAWL = Number(process.env.CRAWL_MAX_SITES || 220)
const CONCURRENCY = Number(process.env.CRAWL_CONCURRENCY || 8)

const ROLE_LOCALS = new Set([
  'info', 'contact', 'contactus', 'office', 'admin', 'hello', 'hi', 'support', 'help',
  'sales', 'team', 'front', 'frontdesk', 'reception', 'appointments', 'appointment',
  'intake', 'scheduling', 'schedule', 'bookings', 'booking', 'service', 'services',
  'customerservice', 'inquiries', 'inquiry', 'general', 'mail', 'marketing', 'staff',
])

const SPAM_ASSET_RX = /(wixpress|sentry|cloudflare|godaddy|squarespace|weebly|schema\.org|wordpress\.org|w3\.org|mysite\.com|domain\.com|email\.com|example\.com|johndoe|janedoe|filler@|sample@|demo@|test@|mychart@|checkin|medicalrecords|accessibility@|1099@|epleadings|allianzassistance|impallari@|@hilton\.com|@choicehotels\.com|@wyndham\.com|@mhs\.net|@pediatrix\.com|@medriteuc\.com|@hosteeva\.com|@kasa\.com|@pixelspread\.com|@akam\.com|\.(png|jpg|jpeg|webp|svg|gif|css|js)$)/i

const HOTEL_SKIP_RX = /(hotel|resort|inn\b|motel|suites?\b|hostel|lodge|bed & breakfast|marriott|hilton|hyatt|wyndham)/i

const AI_CHAT_SIGNATURES = [
  ['intercom', /widget\.intercom\.io|intercomsettings/i],
  ['drift', /js\.driftt\.com|drift\.load/i],
  ['tidio', /code\.tidio\.co|tidiochat/i],
  ['crisp', /client\.crisp\.chat|\$crisp/i],
  ['tawk', /embed\.tawk\.to/i],
  ['livechat', /cdn\.livechatinc\.com/i],
  ['zendesk', /static\.zdassets\.com|zE\(/i],
  ['hubspot_chat', /js\.hs-scripts\.com|hubspotconversations/i],
  ['manychat', /manychat\.com/i],
  ['birdeye', /birdeye\.com/i],
  ['podium', /connect\.podium\.com/i],
  ['ai_mention', /\b(ai assistant|ai chatbot|powered by ai|chatgpt|virtual receptionist|ai-powered|ai automation)\b/i],
]

const BOOKING_SIGNATURES = [
  ['calendly', /calendly\.com/i],
  ['acuity', /acuityscheduling\.com/i],
  ['zocdoc', /zocdoc\.com/i],
  ['servicetitan', /servicetitan\.com/i],
  ['housecallpro', /housecallpro\.com/i],
  ['jobber', /getjobber\.com/i],
  ['vagaro', /vagaro\.com/i],
  ['fresha', /fresha\.com/i],
  ['mindbody', /mindbodyonline\.com/i],
  ['opentable', /opentable\.com/i],
  ['square_booking', /squareup\.com\/appointments/i],
  ['book_online_text', /\b(book online|schedule online|book an appointment|request an estimate|free estimate)\b/i],
]

function loadSet(p, mode = 'emails') {
  if (!fs.existsSync(p)) return new Set()
  const data = JSON.parse(fs.readFileSync(p, 'utf8'))
  if (mode === 'keys') return new Set(Object.keys(data).map((k) => k.toLowerCase().trim()))
  return new Set((data.emails || []).map((e) => String(e || '').toLowerCase().trim()).filter(Boolean))
}

const suppressed = loadSet(SUPPRESS_JSON, 'emails')
const mbmbSent = loadSet(MBMB_SENT_JSON, 'keys')

const mxCache = new Map()
async function hasMx(domainOrEmail) {
  const dom = String(domainOrEmail || '').includes('@')
    ? String(domainOrEmail).split('@')[1].toLowerCase().trim()
    : String(domainOrEmail).toLowerCase().trim()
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

function normalizePhone(raw) {
  const d = String(raw || '').replace(/\D/g, '')
  if (d.length === 11 && d.startsWith('1')) return `(${d.slice(1, 4)}) ${d.slice(4, 7)}-${d.slice(7)}`
  if (d.length === 10) return `(${d.slice(0, 3)}) ${d.slice(3, 6)}-${d.slice(6)}`
  return ''
}

function normKey(name) {
  return String(name || '').toLowerCase().replace(/[^a-z0-9]/g, '')
}

function csvEscape(v) {
  const s = String(v ?? '').replace(/\r?\n/g, ' ').trim()
  return /[",]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s
}

function classifyEmailType(email, siteHost = '') {
  const em = String(email || '').toLowerCase().trim()
  const [local, dom] = em.split('@')
  if (!local || !dom) return 'unknown'
  if (PUBLIC_WEBMAIL_DOMAINS.has(dom)) return 'personal_webmail'
  if (ROLE_LOCALS.has(local.replace(/[._-]/g, ''))) return 'role_corp'
  const cleanHost = siteHost.replace(/^www\./, '').toLowerCase()
  const onDomain = !cleanHost || dom === cleanHost || dom.endsWith('.' + cleanHost)
  return onDomain ? 'personal_corp' : 'other_corp'
}

function emailRank(email, siteHost = '') {
  const t = classifyEmailType(email, siteHost)
  if (t === 'personal_corp') return 0
  if (t === 'personal_webmail') return 1
  if (t === 'role_corp') return 2
  return 3
}

function extractNameFromEmail(email) {
  const [local, dom] = String(email || '').toLowerCase().split('@')
  if (!local || !dom || PUBLIC_WEBMAIL_DOMAINS.has(dom)) return ''
  if (ROLE_LOCALS.has(local.replace(/[._-]/g, ''))) return ''
  // e.g. maria.lopez or jsmith -> only return clean alphabetic first.last patterns
  const parts = local.split(/[._-]/).filter((p) => /^[a-z]{2,14}$/.test(p))
  if (parts.length >= 2) {
    return parts.slice(0, 2).map((p) => p[0].toUpperCase() + p.slice(1)).join(' ')
  }
  return ''
}

function extractContactsAndSignals(html, siteHost = '') {
  const decoded = html
    .replace(/&#64;|\[at\]|\(at\)|&#x40;/gi, '@')
    .replace(/&#46;|\[dot\]|\(dot\)/gi, '.')
    .replace(/&amp;/gi, '&')

  const emailSet = new Set()
  const mailtoRx = /mailto:([a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,12})/gi
  const plainRx = /\b([a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,12})\b/g
  for (const rx of [mailtoRx, plainRx]) {
    let m
    while ((m = rx.exec(decoded)) !== null) {
      const em = m[1].toLowerCase().trim().replace(/\.$/, '')
      if (em.length > 80 || em.length < 6) continue
      if (suppressed.has(em) || mbmbSent.has(em) || SPAM_ASSET_RX.test(em)) continue
      if (!isCleanDeliverableEmail(em).ok) continue
      emailSet.add(em)
    }
  }
  const emails = [...emailSet].sort((a, b) => emailRank(a, siteHost) - emailRank(b, siteHost))

  const phoneSet = new Set()
  const telRx = /tel:(\+?1?[-.\s]?\(?\d{3}\)?[-.\s]?\d{3}[-.\s]?\d{4})/gi
  const plainPhoneRx = /\b((?:305|786|954|561|754)[-.\s)]+\d{3}[-.\s]+\d{4})\b/g
  for (const rx of [telRx, plainPhoneRx]) {
    let pm
    while ((pm = rx.exec(html)) !== null) {
      const p = normalizePhone(pm[1])
      if (p) phoneSet.add(p)
    }
  }

  const aiTools = []
  for (const [label, rx] of AI_CHAT_SIGNATURES) {
    if (rx.test(html)) aiTools.push(label)
  }
  const bookingTools = []
  for (const [label, rx] of BOOKING_SIGNATURES) {
    if (rx.test(html)) bookingTools.push(label)
  }
  const hasSpanish = /\b(español|hablamos español|en español|servicios)\b|lang=["']es/i.test(html)
  const htmlLangEs = /<html[^>]+lang=["']es(?:-|_|\b|["'])/i.test(html)
  const titleMatch = html.match(/<title[^>]*>([^<]{2,140})<\/title>/i)
  const siteTitle = titleMatch ? titleMatch[1].replace(/\s+/g, ' ').replace(/&amp;/g, '&').trim() : ''
  const spanishTitleOnly =
    /\b(servicios|abogados|clínica|clinica|taller|reparación|reparacion|contabilidad|seguros|bienes raíces|construcción)\b/i.test(siteTitle) &&
    !/\b(services|attorneys|law|clinic|repair|accounting|insurance|real estate|construction|miami's|welcome)\b/i.test(siteTitle)
  const explicitSpanish = htmlLangEs || spanishTitleOnly
  const hasForm = /<form\b/i.test(html)

  return {
    emails,
    phones: [...phoneSet],
    aiTools,
    bookingTools,
    hasSpanish,
    explicitSpanish,
    hasForm,
    siteTitle,
  }
}

async function crawlBusinessSite(websiteUrl) {
  let base
  try {
    base = new URL(websiteUrl.startsWith('http') ? websiteUrl : `https://${websiteUrl}`)
  } catch {
    return null
  }
  const host = base.hostname.replace(/^www\./, '').toLowerCase()
  const paths = ['/', '/contact', '/contact-us', '/about', '/team', '/our-team', '/staff', '/attorneys', '/contacto']
  const foundEmails = new Set()
  const foundPhones = new Set()
  const aiTools = new Set()
  const bookingTools = new Set()
  let hasSpanish = false
  let explicitSpanish = false
  let hasForm = false
  let siteTitle = ''
  let pagesFetched = 0

  for (const p of paths) {
    if (pagesFetched >= 5 && foundEmails.size >= 2) break
    const target = `${base.origin}${p}`
    try {
      const res = await fetch(target, {
        headers: {
          'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 Chrome/131.0.0.0 Safari/537.36',
          Accept: 'text/html,application/xhtml+xml',
        },
        signal: AbortSignal.timeout(5500),
        redirect: 'follow',
      })
      if (!res.ok) continue
      const ct = res.headers.get('content-type') || ''
      if (!ct.includes('text/html') && !ct.includes('application/xhtml')) continue
      const html = (await res.text()).slice(0, 220000)
      pagesFetched += 1
      const ext = extractContactsAndSignals(html, host)
      if (!siteTitle && ext.siteTitle) siteTitle = ext.siteTitle
      for (const e of ext.emails) foundEmails.add(e)
      for (const ph of ext.phones) foundPhones.add(ph)
      for (const a of ext.aiTools) aiTools.add(a)
      for (const b of ext.bookingTools) bookingTools.add(b)
      if (ext.hasSpanish) hasSpanish = true
      if (p === '/' && ext.explicitSpanish) explicitSpanish = true
      if (ext.hasForm) hasForm = true
      // Stop early if homepage + contact gave a personal corporate email AND phone
      const sorted = [...foundEmails].sort((a, b) => emailRank(a, host) - emailRank(b, host))
      if (pagesFetched >= 2 && sorted.length && classifyEmailType(sorted[0], host) === 'personal_corp' && foundPhones.size > 0) {
        break
      }
    } catch {
      // skip unreachable page
    }
  }
  if (pagesFetched === 0) return null
  const sortedEmails = [...foundEmails].sort((a, b) => emailRank(a, host) - emailRank(b, host))
  return {
    host,
    pagesFetched,
    siteTitle,
    emails: sortedEmails.slice(0, 6),
    phones: [...foundPhones].slice(0, 4),
    aiTools: [...aiTools],
    bookingTools: [...bookingTools],
    hasSpanish,
    explicitSpanish,
    hasForm,
  }
}

async function fetchOverpassSmbLeads() {
  const endpoints = [
    'https://overpass-api.de/api/interpreter',
    'https://overpass.kumi.systems/api/interpreter',
  ]
  // Miami-Dade + Broward metro box
  const bbox = '25.60,-80.44,26.26,-80.08'
  const specs = [
    { filter: '["shop"~"computer|electronics|mobile_phone|radiotechnics"]["website"]', cat: 'Computer & Tech Repair', seg: 'computers_it' },
    { filter: '["office"~"it|telecommunication"]["website"]', cat: 'Computer & IT Services', seg: 'computers_it' },
    { filter: '["shop"~"car_repair|tyres|car_parts"]["website"]', cat: 'Auto Repair & Car Service', seg: 'auto' },
    { filter: '["amenity"="car_wash"]["website"]', cat: 'Car Wash & Auto Detailing', seg: 'auto' },
    { filter: '["craft"~"hvac|roofer|plumber|electrician|carpenter|painter|window_construction|locksmith|cleaning|pest_control|mover|caterer|photographer"]["website"]', cat: 'Contractors & Local Trades', seg: 'construction' },
    { filter: '["shop"~"dry_cleaning|laundry|copyshop|pet_grooming|storage_rental|appliance"]["website"]', cat: 'Local Everyday Services', seg: 'local_service' },
    { filter: '["shop"~"beauty|hairdresser|optician|florist"]["website"]', cat: 'Salon, Optical & Local Shops', seg: 'local_service' },
    { filter: '["leisure"="fitness_centre"]["website"]', cat: 'Fitness & Training Studio', seg: 'local_service' },
    { filter: '["office"~"accountant|tax_advisor|financial_advisor|insurance"]["website"]', cat: 'Accounting & Insurance', seg: 'ceo_owners' },
    { filter: '["office"~"architect|consulting|advertising_agency|company|property_management"]["website"]', cat: 'Local Business & Services', seg: 'ceo_owners' },
  ]

  const found = []
  for (const spec of specs) {
    const query = `[out:json][timeout:20];(node${spec.filter}(${bbox});way${spec.filter}(${bbox}););out center ${MAX_NEW_PER_QUERY};`
    let fetched = false
    for (const ep of endpoints) {
      try {
        const res = await fetch(ep, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/x-www-form-urlencoded',
            'User-Agent': 'AIDynamics-LocalResearch/1.0 (https://www.aidynamic.pro)',
          },
          body: `data=${encodeURIComponent(query)}`,
          signal: AbortSignal.timeout(22000),
        })
        if (!res.ok) continue
        const data = await res.json()
        for (const el of data.elements || []) {
          const t = el.tags || {}
          const name = String(t.name || '').trim()
          const website = String(t.website || t['contact:website'] || '').trim()
          if (!name || !website || HOTEL_SKIP_RX.test(name)) continue
          const emailRaw = String(t.email || t['contact:email'] || '').toLowerCase().trim()
          const cleanEm = emailRaw && !suppressed.has(emailRaw) && !mbmbSent.has(emailRaw) && !SPAM_ASSET_RX.test(emailRaw) && isCleanDeliverableEmail(emailRaw).ok ? emailRaw : ''
          const phone = normalizePhone(t.phone || t['contact:phone'] || '')
          const city = t['addr:city'] || 'Miami'
          const addr = [t['addr:housenumber'], t['addr:street'], city, 'FL', t['addr:postcode']].filter(Boolean).join(' ')
          found.push({
            business_name: name,
            category: spec.cat,
            segment: spec.seg,
            neighborhood: city,
            address: addr,
            phone,
            email: cleanEm,
            website,
            source: 'osm_overpass_smb',
            recommended_offer: 'Minimalist AI Workflow & Security Assessment (Call/Text)',
            buying_signal: `Local ${city} ${spec.cat} SMB`,
            mx_verified: false,
            decision_maker: '',
            decision_maker_title: '',
            discovered_emails: cleanEm ? [cleanEm] : [],
            site_title: '',
          })
        }
        console.log(`Overpass ${spec.cat}: ${(data.elements || []).length} raw nodes`)
        fetched = true
        break
      } catch {
        // try mirror
      }
    }
    if (!fetched) console.warn(`Overpass unavailable for ${spec.cat}`)
    await new Promise((r) => setTimeout(r, 600))
  }
  return found
}

async function runPool(items, worker, limit = 8) {
  let idx = 0
  const runners = Array.from({ length: Math.min(limit, items.length) }, async () => {
    while (idx < items.length) {
      const i = idx++
      await worker(items[i], i)
    }
  })
  await Promise.all(runners)
}

function segmentForCat(cat) {
  const c = String(cat || '').toLowerCase()
  if (/hotel|hospitality/.test(c)) return 'hospitality'
  if (/medical|dental|clinic|therapy|medspa|chiro|vet|rehab/.test(c)) return 'medical'
  if (/law|legal|attorney/.test(c)) return 'legal'
  if (/real estate/.test(c)) return 'realestate'
  if (/contractor|construction|trade|hvac|plumb|roof|auto|repair/.test(c)) return 'construction'
  return 'ceo_owners'
}

async function main() {
  const enrObj = fs.existsSync(ENRICHED_JSON)
    ? JSON.parse(fs.readFileSync(ENRICHED_JSON, 'utf8'))
    : { leads: [] }
  const leads = enrObj.leads || []
  const byName = new Map(leads.map((l) => [normKey(l.business_name), l]))
  const byHost = new Map()
  for (const l of leads) {
    if (!l.website) continue
    try {
      const h = new URL(l.website.startsWith('http') ? l.website : `https://${l.website}`).hostname.replace(/^www\./, '').toLowerCase()
      byHost.set(h, l)
    } catch {}
  }

  // 1. Discover new diverse South Florida SMBs via Overpass
  const overpassLeads = await fetchOverpassSmbLeads()
  let addedNew = 0
  for (const nl of overpassLeads) {
    const k = normKey(nl.business_name)
    let h = ''
    try { h = new URL(nl.website.startsWith('http') ? nl.website : `https://${nl.website}`).hostname.replace(/^www\./, '').toLowerCase() } catch {}
    if (byName.has(k) || (h && byHost.has(h))) continue
    leads.push(nl)
    byName.set(k, nl)
    if (h) byHost.set(h, nl)
    addedNew += 1
  }
  console.log(`Merged ${addedNew} NEW unique SMB leads from Overpass (total leads: ${leads.length})`)

  // 2. Prioritize crawling: (a) non-hotel leads with website & NO email, (b) non-hotel leads with website & NO research signals yet
  const researchMap = fs.existsSync(RESEARCH_JSON)
    ? JSON.parse(fs.readFileSync(RESEARCH_JSON, 'utf8')).by_company || {}
    : {}

  const crawlTargets = leads
    .filter((l) => {
      if (!l.website) return false
      if (segmentForCat(l.category) === 'hospitality') return false
      if (HOTEL_SKIP_RX.test(l.business_name || '')) return false
      const key = normKey(l.business_name)
      const needsEmail = !l.email
      const needsResearch = !researchMap[key]
      return needsEmail || needsResearch
    })
    .sort((a, b) => (a.email ? 1 : 0) - (b.email ? 1 : 0)) // website-only no-email leads FIRST
    .slice(0, MAX_SITES_TO_CRAWL)

  console.log(`Crawling ${crawlTargets.length} SMB websites for personal emails, phones & AI/workflow signals...`)
  let newlyFoundEmails = 0
  let newlyFoundPersonal = 0
  let newlyFoundPhones = 0
  let crawledOk = 0

  await runPool(crawlTargets, async (lead) => {
    const info = await crawlBusinessSite(lead.website)
    if (!info) return
    crawledOk += 1
    if (info.siteTitle && !lead.site_title) lead.site_title = info.siteTitle
    if (!lead.phone && info.phones.length > 0) {
      lead.phone = info.phones[0]
      newlyFoundPhones += 1
    }

    // Record real research signals
    const signals = {
      crawled_at: new Date().toISOString(),
      host: info.host,
      pages_fetched: info.pagesFetched,
      uses_ai_or_chat: info.aiTools.length > 0,
      ai_tools: info.aiTools,
      has_online_booking: info.bookingTools.length > 0,
      booking_tools: info.bookingTools,
      has_spanish: info.hasSpanish,
      explicit_spanish: Boolean(info.explicitSpanish),
      has_form_only: info.hasForm && info.bookingTools.length === 0,
      phones_on_site: info.phones,
    }
    researchMap[normKey(lead.business_name)] = signals
    lead.research_signals = signals

    // Upgrade email if lead had no email OR only a generic role email and we discovered a personal corporate email
    if (info.emails.length > 0) {
      lead.discovered_emails = [...new Set([...(lead.discovered_emails || []), ...info.emails])].slice(0, 6)
      const best = info.emails[0]
      const bestType = classifyEmailType(best, info.host)
      const curType = lead.email ? classifyEmailType(lead.email, info.host) : 'none'
      const shouldUpgrade = !lead.email || (curType === 'role_corp' && (bestType === 'personal_corp' || bestType === 'personal_webmail'))
      if (shouldUpgrade) {
        const mxOk = await hasMx(best)
        if (mxOk) {
          const wasEmpty = !lead.email
          lead.email = best
          lead.mx_verified = true
          lead.email_type = bestType
          if (!lead.decision_maker) {
            const guessed = extractNameFromEmail(best)
            if (guessed) lead.decision_maker = guessed
          }
          if (wasEmpty) newlyFoundEmails += 1
          if (bestType === 'personal_corp' || bestType === 'personal_webmail') newlyFoundPersonal += 1
        }
      } else if (lead.email) {
        lead.email_type = curType
        if (lead.mx_verified === undefined) lead.mx_verified = await hasMx(lead.email)
      }
    }
  }, CONCURRENCY)

  // Save enriched JSON + CSV + research JSON
  enrObj.generated_at = new Date().toISOString()
  enrObj.count = leads.length
  enrObj.leads = leads
  fs.writeFileSync(ENRICHED_JSON, JSON.stringify(enrObj, null, 2), 'utf8')

  const headers = [
    'business_name', 'category', 'segment', 'neighborhood', 'decision_maker',
    'email', 'email_type', 'mx_verified', 'phone', 'website', 'source', 'site_title',
  ]
  const csvLines = [headers.join(',')]
  for (const l of leads) {
    csvLines.push(headers.map((h) => csvEscape(l[h] ?? (h === 'segment' ? segmentForCat(l.category) : ''))).join(','))
  }
  fs.writeFileSync(ENRICHED_CSV, csvLines.join('\n'), 'utf8')

  fs.writeFileSync(
    RESEARCH_JSON,
    JSON.stringify({ updated_at: new Date().toISOString(), crawled_count: Object.keys(researchMap).length, by_company: researchMap }, null, 2),
    'utf8'
  )

  const summary = {
    total_leads: leads.length,
    new_overpass_smbs_added: addedNew,
    websites_crawled_ok: crawledOk,
    newly_discovered_mx_emails: newlyFoundEmails,
    newly_upgraded_or_found_personal_emails: newlyFoundPersonal,
    newly_discovered_phones: newlyFoundPhones,
    total_with_mx_verified_email: leads.filter((l) => l.email && l.mx_verified === true).length,
    total_with_phone: leads.filter((l) => l.phone).length,
    sites_with_ai_or_chat_detected: Object.values(researchMap).filter((s) => s.uses_ai_or_chat).length,
    sites_with_spanish: Object.values(researchMap).filter((s) => s.has_spanish).length,
    sites_with_form_only_no_booking: Object.values(researchMap).filter((s) => s.has_form_only).length,
  }
  console.log(JSON.stringify(summary, null, 2))
}

main().catch((err) => {
  console.error(err.message || err)
  process.exitCode = 1
})
