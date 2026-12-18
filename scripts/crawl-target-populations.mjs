#!/usr/bin/env node
/**
 * Multi-Market South Florida Target Population Scraper ($0, zero Docker)
 * 1. Enriches existing AIDP & MBMB leads that have websites but no MX-verified emails
 *    by crawling /, /contact, /contact-us, /about for live emails & phones.
 * 2. Expands Miami-Dade & Broward lead pools via OpenStreetMap Overpass queries
 *    for lawyers, clinics, doctors, dentists, medspas/therapists, and trades.
 */
import fs from 'node:fs'
import path from 'node:path'
import dns from 'node:dns/promises'

const ROOT = path.resolve(import.meta.dirname, '..')
const AIDP_ENRICHED = path.join(ROOT, 'data', 'leads', 'miami-b2b-leads-enriched.json')
const MBMB_ENRICHED = path.resolve(ROOT, '..', 'MBMB-website', 'MARKETING', 'leads', 'mbmb-leads-enriched.json')

const BANNED_EMAIL_RX = /(example\.com|wixpress\.com|sentry\.io|domain\.com|email\.com|test\.com|noreply|no-reply|donotreply|support@godaddy|privacy@|abuse@|postmaster@|webmaster@|\.png$|\.jpg$|\.webp$|\.svg$|mysite\.com|johndoe@)/i

const mxCache = new Map()
async function hasValidMx(email) {
  const domain = String(email || '').split('@')[1]?.toLowerCase().trim()
  if (!domain || !domain.includes('.')) return false
  if (mxCache.has(domain)) return mxCache.get(domain)
  let ok = false
  try {
    const recs = await dns.resolveMx(domain)
    ok = Array.isArray(recs) && recs.length > 0
  } catch {
    ok = false
  }
  mxCache.set(domain, ok)
  return ok
}

function normKey(name) {
  return String(name || '').toLowerCase().replace(/[^a-z0-9]/g, '')
}

function normalizePhone(raw) {
  const d = String(raw || '').replace(/\D/g, '')
  if (d.length === 11 && d.startsWith('1')) return `(${d.slice(1, 4)}) ${d.slice(4, 7)}-${d.slice(7)}`
  if (d.length === 10) return `(${d.slice(0, 3)}) ${d.slice(3, 6)}-${d.slice(6)}`
  return String(raw || '').trim()
}

function extractEmailsAndPhones(html) {
  const emailSet = new Set()
  const mailtoRx = /mailto:([a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,})/gi
  const plainRx = /\b([a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,})\b/g
  for (const rx of [mailtoRx, plainRx]) {
    let m
    while ((m = rx.exec(html)) !== null) {
      const em = m[1].toLowerCase().trim()
      if (!BANNED_EMAIL_RX.test(em) && em.length <= 80) emailSet.add(em)
    }
  }
  const telRx = /tel:(\+?1?[-.\s]?\(?\d{3}\)?[-.\s]?\d{3}[-.\s]?\d{4})/gi
  const phones = []
  let tm
  while ((tm = telRx.exec(html)) !== null) {
    const p = normalizePhone(tm[1])
    if (p) phones.push(p)
  }
  return { emails: [...emailSet], phone: phones[0] || '', snippet: html.slice(0, 8000).toLowerCase() }
}

async function crawlSiteForContacts(websiteUrl) {
  if (!websiteUrl) return { emails: [], phone: '', snippet: '' }
  let base
  try {
    base = new URL(websiteUrl.startsWith('http') ? websiteUrl : `https://${websiteUrl}`)
  } catch {
    return { emails: [], phone: '', snippet: '' }
  }
  const paths = ['/', '/contact', '/contact-us', '/about']
  const foundEmails = new Set()
  let foundPhone = ''
  let snippet = ''

  for (const p of paths) {
    const target = `${base.origin}${p}`
    try {
      const res = await fetch(target, {
        headers: { 'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) Chrome/125.0 Safari/537.36' },
        signal: AbortSignal.timeout(5500),
        redirect: 'follow',
      })
      if (!res.ok) continue
      const ct = res.headers.get('content-type') || ''
      if (!ct.includes('text/html') && !ct.includes('application/xhtml')) continue
      const html = (await res.text()).slice(0, 180000)
      const ext = extractEmailsAndPhones(html)
      if (!snippet) snippet = ext.snippet
      for (const e of ext.emails) foundEmails.add(e)
      if (!foundPhone && ext.phone) foundPhone = ext.phone
      if (foundEmails.size >= 2) break
    } catch {
      // skip unreachable/timed-out sites
    }
  }
  return { emails: [...foundEmails], phone: foundPhone, snippet }
}

async function fetchOverpassSouthFlorida() {
  const endpoints = [
    'https://overpass-api.de/api/interpreter',
    'https://overpass.kumi.systems/api/interpreter',
  ]
  // Expanded South Florida box (Coral Gables / Doral / Brickell / Miami Beach / Aventura / Hollywood / Ft Lauderdale)
  const bbox = '25.62,-80.42,26.22,-80.08'
  const specs = [
    { filter: '["office"="lawyer"]["website"]', cat: 'Law Firm', seg: 'legal', mbmb: 'attorney' },
    { filter: '["amenity"~"clinic|doctors"]["website"]', cat: 'Medical Practice & Clinic', seg: 'medical', mbmb: 'provider' },
    { filter: '["amenity"="dentist"]["website"]', cat: 'Dental Practice', seg: 'medical', mbmb: 'provider' },
    { filter: '["healthcare"]["website"]', cat: 'Medical & Rehab Clinic', seg: 'medical', mbmb: 'provider' },
    { filter: '["craft"~"hvac|roofer|plumber|electrician"]["website"]', cat: 'Contractors & Trades', seg: 'construction', mbmb: null },
  ]
  const out = []
  for (const spec of specs) {
    const query = `[out:json][timeout:18];(node${spec.filter}(${bbox});way${spec.filter}(${bbox}););out center 50;`
    let data = null
    for (const ep of endpoints) {
      try {
        const res = await fetch(ep, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/x-www-form-urlencoded; charset=UTF-8',
            Accept: 'application/json',
            'User-Agent': 'AIDynamicPro-LeadHarvester/1.1',
          },
          body: `data=${encodeURIComponent(query)}`,
          signal: AbortSignal.timeout(16000),
        })
        if (res.ok) {
          data = await res.json()
          break
        }
      } catch {
        // try next mirror
      }
    }
    if (!data) continue
    for (const el of data.elements || []) {
      const t = el.tags || {}
      const name = String(t.name || '').trim()
      const website = String(t.website || t['contact:website'] || t.url || '').trim()
      const email = String(t.email || t['contact:email'] || '').trim().toLowerCase()
      const phone = normalizePhone(t.phone || t['contact:phone'] || '')
      if (!name || (!website && !email)) continue
      const city = t['addr:city'] || 'South Florida'
      out.push({
        business_name: name,
        category: spec.cat,
        segment: spec.seg,
        mbmbAudience: spec.mbmb,
        neighborhood: city,
        address: [t['addr:housenumber'], t['addr:street'], city, t['addr:state'] || 'FL', t['addr:postcode']].filter(Boolean).join(' '),
        phone,
        email,
        website,
        source: 'overpass_south_fl',
      })
    }
  }
  return out
}

async function main() {
  const aidpData = fs.existsSync(AIDP_ENRICHED)
    ? JSON.parse(fs.readFileSync(AIDP_ENRICHED, 'utf8'))
    : { generated_at: '', count: 0, leads: [] }
  const mbmbData = fs.existsSync(MBMB_ENRICHED)
    ? JSON.parse(fs.readFileSync(MBMB_ENRICHED, 'utf8'))
    : { generated_at: '', total: 0, mx_verified_emails: 0, leads: [] }

  // 1) Enrich up to 35 existing site-equipped leads missing verified emails
  let enrichedExisting = 0
  let crawledSites = 0
  const existingNeedEmail = [
    ...(mbmbData.leads || []).filter((l) => l.website && (!l.email || !l.mx_verified)).slice(0, 15).map((l) => ({ list: 'mbmb', item: l })),
    ...(aidpData.leads || []).filter((l) => l.website && (!l.email || !l.mx_verified)).slice(0, 20).map((l) => ({ list: 'aidp', item: l })),
  ]
  for (let i = 0; i < existingNeedEmail.length; i += 6) {
    await Promise.all(
      existingNeedEmail.slice(i, i + 6).map(async ({ item }) => {
        crawledSites++
        const scraped = await crawlSiteForContacts(item.website)
        for (const candidateEmail of scraped.emails) {
          if (await hasValidMx(candidateEmail)) {
            item.email = candidateEmail
            item.mx_verified = true
            enrichedExisting++
            break
          }
        }
        if (!item.phone && scraped.phone) item.phone = scraped.phone
      })
    )
  }

  // 2) Harvest fresh Overpass targets across Miami-Dade + Broward
  const aidpSeen = new Set((aidpData.leads || []).map((l) => normKey(l.business_name)))
  const mbmbSeen = new Set((mbmbData.leads || []).map((l) => normKey(l.organization_name)))

  const rawTargets = await fetchOverpassSouthFlorida()
  const uniqueMap = new Map()
  for (const t of rawTargets) {
    const k = normKey(t.business_name)
    if (k && !uniqueMap.has(k) && (!aidpSeen.has(k) || (t.mbmbAudience && !mbmbSeen.has(k)))) {
      uniqueMap.set(k, t)
    }
  }
  const candidates = [...uniqueMap.values()].slice(0, 60)

  for (let i = 0; i < candidates.length; i += 6) {
    await Promise.all(
      candidates.slice(i, i + 6).map(async (c) => {
        if (!c.email && c.website) {
          crawledSites++
          const scraped = await crawlSiteForContacts(c.website)
          for (const em of scraped.emails) {
            if (await hasValidMx(em)) {
              c.email = em
              c.mx_verified = true
              break
            }
          }
          if (!c.phone && scraped.phone) c.phone = scraped.phone
          if (c.mbmbAudience === 'attorney' && /injury|accident|malpractice|wrongful death/i.test(scraped.snippet)) {
            c.category = 'Personal Injury / Med-Mal Law Firm'
          }
        } else if (c.email) {
          c.mx_verified = await hasValidMx(c.email)
          if (!c.mx_verified) c.email = ''
        }
      })
    )
  }

  let newAidp = 0
  let newMbmb = 0
  for (const c of candidates) {
    const k = normKey(c.business_name)
    if (!c.email && !c.phone) continue

    if (!aidpSeen.has(k)) {
      aidpSeen.add(k)
      aidpData.leads.push({
        business_name: c.business_name,
        category: c.category,
        segment: c.segment,
        neighborhood: c.neighborhood,
        address: c.address,
        phone: c.phone,
        email: c.email || '',
        website: c.website,
        decision_maker: '',
        mx_verified: Boolean(c.mx_verified && c.email),
        source: c.source,
        recommended_offer:
          c.segment === 'legal'
            ? 'Tier 1 ($99 Audit) -> JAss $297/mo Bilingual Legal Intake + MBMB Chronologies'
            : 'Tier 1 ($99 Audit) -> JAss $297/mo Bilingual Voice Receptionist + $497 Bootcamp',
        buying_signal: `Crawled South Florida ${c.category} in ${c.neighborhood}`,
      })
      newAidp++
    }

    const allowMbmb =
      c.mbmbAudience === 'provider' ||
      (c.mbmbAudience === 'attorney' && /injury|accident|malpractice|trial|injury/i.test(`${c.business_name} ${c.category}`))

    if (allowMbmb && !mbmbSeen.has(k)) {
      mbmbSeen.add(k)
      mbmbData.leads.push({
        audience: c.mbmbAudience,
        npi: '',
        organization_name: c.business_name,
        specialty: c.category,
        city: c.neighborhood,
        state: 'FL',
        phone: c.phone,
        email: c.email || '',
        website: c.website,
        decision_maker: '',
        decision_maker_title: '',
        offer_hook:
          c.mbmbAudience === 'attorney'
            ? '72-Hour 1-Case PI Medical Bill Chronology & Duplicate-CPT Audit Pilot'
            : 'Free 20-Claim Denied/Underpaid Recovery Audit in 48 Hours',
        mx_verified: Boolean(c.mx_verified && c.email),
      })
      newMbmb++
    }
  }

  aidpData.generated_at = new Date().toISOString()
  aidpData.count = aidpData.leads.length
  fs.writeFileSync(AIDP_ENRICHED, JSON.stringify(aidpData, null, 2) + '\n', 'utf8')

  mbmbData.generated_at = new Date().toISOString()
  mbmbData.total = mbmbData.leads.length
  mbmbData.mx_verified_emails = mbmbData.leads.filter((x) => x.mx_verified && x.email).length
  fs.writeFileSync(MBMB_ENRICHED, JSON.stringify(mbmbData, null, 2) + '\n', 'utf8')

  console.log(
    JSON.stringify(
      {
        overpassDiscovered: rawTargets.length,
        crawledWebsites: crawledSites,
        enrichedExistingEmails: enrichedExisting,
        newAidpLeadsAdded: newAidp,
        newMbmbLeadsAdded: newMbmb,
        totalAidpPool: aidpData.count,
        totalMbmbPool: mbmbData.total,
        mbmbMxVerifiedEmails: mbmbData.mx_verified_emails,
      },
      null,
      2
    )
  )
}

main().catch((err) => {
  console.error(err.message || err)
  process.exitCode = 1
})
