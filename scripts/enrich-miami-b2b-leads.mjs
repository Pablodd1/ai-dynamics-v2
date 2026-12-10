#!/usr/bin/env node
/**
 * Free ($0) Miami B2B Lead Enrichment Pipeline:
 * 1) Re-queries CMS NPI v2.1 for authorized official (decision-maker name + title) & endpoints
 * 2) Discovers missing official business websites via DuckDuckGo HTML (skipping directory aggregators)
 * 3) Crawls homepage + /contact + /contact-us + /about pages to extract public emails
 * 4) Verifies MX DNS records (dns.resolveMx) on discovered email domains
 *
 * Output: gitignored data/leads/miami-b2b-leads-enriched.json & .csv
 */
import fs from 'node:fs'
import path from 'node:path'
import dns from 'node:dns/promises'

const ROOT = path.resolve(import.meta.dirname, '..')
const IN_JSON = path.join(ROOT, 'data', 'leads', 'miami-b2b-leads-harvested.json')
const OUT_JSON = path.join(ROOT, 'data', 'leads', 'miami-b2b-leads-enriched.json')
const OUT_CSV = path.join(ROOT, 'data', 'leads', 'miami-b2b-leads-enriched.csv')
const SUPPRESS_JSON = path.join(ROOT, 'data', 'leads', 'bounced-suppressed.json')
const SUPPRESSED_SET = new Set(
  fs.existsSync(SUPPRESS_JSON)
    ? (JSON.parse(fs.readFileSync(SUPPRESS_JSON, 'utf8')).emails || []).map((e) => String(e || '').toLowerCase().trim())
    : []
)

const AGGREGATOR_HOSTS = new Set([
  'yelp.com', 'npidb.org', 'npiprofile.com', 'nppes.cms.hhs.gov', 'healthgrades.com',
  'zocdoc.com', 'yellowpages.com', 'facebook.com', 'instagram.com', 'linkedin.com',
  'mapquest.com', 'webmd.com', 'doximity.com', 'vitals.com', 'sharecare.com',
  'hipaaspace.com', 'opencorporates.com', 'bizapedia.com', 'sunbiz.org', 'manta.com',
  'bbb.org', 'whitepages.com', 'chamberofcommerce.com', 'wellness.com', 'doctor.com',
  'carecredit.com', 'usnews.com', 'medicare.gov', 'bloomberg.com', 'dnb.com',
  'zoominfo.com', 'rocketreach.co', 'apollo.io', 'duckduckgo.com', 'google.com',
  'bing.com', 'yahoo.com', 'youtube.com', 'x.com', 'twitter.com', 'tiktok.com',
  'wikipedia.org', 'foursquare.com', 'nextdoor.com', 'alignable.com', 'angi.com',
])

const BAD_EMAIL_PARTS = [
  'example.com', 'mysite.com', 'domain.com', 'wixpress.com', 'sentry.io', 'sentry-next.', 'schema.org',
  'w3.org', 'wordpress.org', 'squarespace.com', 'weebly.com', 'godaddy.com', 'cloudflare',
  'noreply@', 'no-reply@', 'donotreply@', '.png', '.jpg', '.jpeg', '.webp', '.svg',
  '.gif', '.css', '.js', 'filler@', 'you@', 'name@', 'email@', 'test@',
  'johndoe@', 'janedoe@', 'sample@', 'demo@', 'user@', 'impallari@', '119@mbchc', 'allianzassistance',
  '1099@', 'epleadings', '@ndiscovered.com', '@rfuenzalida.com',
  'mychart@', 'checkin', 'medicalrecords', 'accessibility@', 'press@', 'media@',
  'web@', 'careers@', 'jobs@', 'privacy@', 'compliance@', 'security@',
  '@hilton.com', '@choicehotels.com', '@wyndham.com', '@mhs.net', '@pediatrix.com',
  '@medriteuc.com', '@hosteeva.com', '@kasa.com', '@pixelspread.com', '@akam.com',
]

const mxCache = new Map()
async function hasMxRecord(domainOrEmail) {
  const dom = String(domainOrEmail || '').includes('@')
    ? String(domainOrEmail).split('@')[1].toLowerCase().trim()
    : String(domainOrEmail).toLowerCase().trim()
  if (!dom || !dom.includes('.')) return false
  if (mxCache.has(dom)) return mxCache.get(dom)
  try {
    const recs = await Promise.race([
      dns.resolveMx(dom),
      new Promise((_, reject) => setTimeout(() => reject(new Error('DNS_TIMEOUT')), 3500)),
    ])
    const ok = Array.isArray(recs) && recs.length > 0
    mxCache.set(dom, ok)
    return ok
  } catch {
    mxCache.set(dom, false)
    return false
  }
}

function csvEscape(v) {
  const s = String(v ?? '').replace(/\r?\n/g, ' ').trim()
  return /[",]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s
}

function cleanEmailsFromHtml(html, expectedHost = '') {
  if (!html) return []
  const decoded = html
    .replace(/&#64;|\[at\]|\(at\)/gi, '@')
    .replace(/&amp;/gi, '&')
  const matches = decoded.match(/[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,12}/g) || []
  const valid = []
  for (const raw of matches) {
    const e = raw.toLowerCase().trim()
    if (e.length > 80 || e.length < 6) continue
    if (SUPPRESSED_SET.has(e)) continue
    if (BAD_EMAIL_PARTS.some((bad) => e.includes(bad))) continue
    if (!valid.includes(e)) valid.push(e)
  }
  const cleanHost = String(expectedHost || '').replace(/^www\./, '').toLowerCase()
  const priority = (em) => {
    const [local, dom] = em.split('@')
    const domPenalty = cleanHost && dom && dom !== cleanHost && !dom.endsWith('.' + cleanHost) ? 10 : 0
    if (/^(privacy|abuse|legal|dmca|webmaster|hostmaster|postmaster|billing)$/.test(local)) return 4 + domPenalty
    if (/^(info|contact|office|admin|hello|appointments|intake|frontdesk|support)$/.test(local)) return 1 + domPenalty
    return 0 + domPenalty
  }
  return valid.sort((a, b) => priority(a) - priority(b))
}

async function fetchTextSafe(url, timeoutMs = 5000) {
  const ac = new AbortController()
  const timer = setTimeout(() => ac.abort(), timeoutMs)
  try {
    const res = await fetch(url, {
      redirect: 'follow',
      headers: {
        'User-Agent':
          'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 Chrome/131.0.0.0 Safari/537.36',
        Accept: 'text/html,application/xhtml+xml',
      },
      signal: ac.signal,
    })
    if (!res.ok) return ''
    const ct = res.headers.get('content-type') || ''
    if (!ct.includes('text') && !ct.includes('html') && !ct.includes('json')) return ''
    return await res.text()
  } catch {
    return ''
  } finally {
    clearTimeout(timer)
  }
}

function extractDuckDuckGoCandidateUrls(html) {
  const urls = []
  const re = /uddg=([^"&]+)/g
  let m
  while ((m = re.exec(html)) !== null) {
    try {
      const target = decodeURIComponent(m[1])
      if (!target.startsWith('http')) continue
      const host = new URL(target).hostname.replace(/^www\./, '').toLowerCase()
      if ([...AGGREGATOR_HOSTS].some((bad) => host === bad || host.endsWith('.' + bad))) continue
      if (!urls.includes(`${new URL(target).origin}`)) urls.push(new URL(target).origin)
    } catch {
      // ignore invalid URL
    }
  }
  return urls.slice(0, 2)
}

async function enrichNpiDetails(lead) {
  if (lead.source !== 'cms_npi_v2_1' || lead.decision_maker) return
  try {
    const url = new URL('https://npiregistry.cms.hhs.gov/api/')
    url.searchParams.set('version', '2.1')
    url.searchParams.set('enumeration_type', 'NPI-2')
    url.searchParams.set('state', 'FL')
    url.searchParams.set('organization_name', lead.business_name.slice(0, 45))
    url.searchParams.set('limit', '3')
    const raw = await fetchTextSafe(url.toString(), 6000)
    if (!raw) return
    const data = JSON.parse(raw)
    const match = (data.results || [])[0]
    if (!match) return
    const b = match.basic || {}
    const fullName = [b.authorized_official_first_name, b.authorized_official_last_name]
      .filter(Boolean)
      .join(' ')
      .trim()
    if (fullName) {
      lead.decision_maker = fullName
      lead.decision_maker_title = String(b.authorized_official_title_or_position || '').trim()
    }
    for (const ep of match.endpoints || []) {
      const val = String(ep.endpoint || '').trim()
      if (val.includes('@') && !lead.email) {
        lead.email = val.toLowerCase()
      }
    }
  } catch {
    // ignore NPI API blip
  }
}

async function scrapeWebsiteEmails(websiteUrl) {
  let base
  let host = ''
  try {
    const u = new URL(websiteUrl.startsWith('http') ? websiteUrl : `https://${websiteUrl}`)
    base = u.origin
    host = u.hostname
  } catch {
    return { emails: [], pageTitle: '' }
  }

  const paths = ['', '/contact', '/contact-us', '/about', '/about-us', '/team']
  const found = []
  let pageTitle = ''

  for (const p of paths) {
    const html = await fetchTextSafe(`${base}${p}`, 5500)
    if (!html) continue
    if (!pageTitle) {
      const tm = html.match(/<title[^>]*>([^<]{3,120})<\/title>/i)
      if (tm) pageTitle = tm[1].replace(/\s+/g, ' ').trim()
    }
    const emails = cleanEmailsFromHtml(html, host)
    for (const e of emails) {
      if (!found.includes(e)) found.push(e)
    }
    if (found.some((e) => host && e.endsWith('@' + host.replace(/^www\./, '')))) break
  }
  return { emails: found, pageTitle }
}

async function runWithConcurrency(items, limit, fn) {
  let idx = 0
  const workers = Array.from({ length: limit }, async () => {
    while (idx < items.length) {
      const cur = idx++
      await fn(items[cur], cur)
    }
  })
  await Promise.all(workers)
}

async function main() {
  const existingMap = new Map()
  if (fs.existsSync(OUT_JSON)) {
    const prev = JSON.parse(fs.readFileSync(OUT_JSON, 'utf8')).leads || []
    for (const p of prev) {
      const em = String(p.email || '').toLowerCase().trim()
      if (em && !SUPPRESSED_SET.has(em) && !BAD_EMAIL_PARTS.some((b) => em.includes(b))) {
        existingMap.set(String(p.business_name || '').toLowerCase().replace(/[^a-z0-9]/g, ''), p)
      }
    }
  }

  const raw = JSON.parse(fs.readFileSync(IN_JSON, 'utf8'))
  const leads = (Array.isArray(raw) ? raw : raw.leads || []).map((x) => {
    const prev = existingMap.get(String(x.business_name || '').toLowerCase().replace(/[^a-z0-9]/g, ''))
    const rawEmail = String(x.email || prev?.email || '').toLowerCase().trim()
    const cleanEmail = rawEmail && !SUPPRESSED_SET.has(rawEmail) && !BAD_EMAIL_PARTS.some((b) => rawEmail.includes(b)) ? rawEmail : ''
    return {
      ...x,
      email: cleanEmail,
      website: x.website || prev?.website || '',
      decision_maker: x.decision_maker || prev?.decision_maker || '',
      decision_maker_title: x.decision_maker_title || prev?.decision_maker_title || '',
      discovered_emails: prev?.discovered_emails || [],
      site_title: prev?.site_title || '',
    }
  })

  console.log(`Loaded ${leads.length} leads. Running NPI official + website email enrichment...`)

  // Pass 1: Enrich decision-makers & endpoints from CMS NPI (capped concurrency)
  const npiSubset = leads.filter((l) => l.source === 'cms_npi_v2_1' && !l.decision_maker).slice(0, 80)
  await runWithConcurrency(npiSubset, 8, async (lead) => {
    await enrichNpiDetails(lead)
  })
  console.log(`Pass 1 (NPI) complete: ${leads.filter((l) => l.decision_maker).length} decision makers.`)

  // Pass 2: Discover missing websites on DuckDuckGo HTML for top 25 leads without website/email
  const missingSite = leads.filter((l) => !l.website && !l.email).slice(0, 25)
  await runWithConcurrency(missingSite, 5, async (lead) => {
    const q = `"${lead.business_name}" ${lead.neighborhood || 'Miami'} FL`
    const ddgHtml = await fetchTextSafe(`https://html.duckduckgo.com/html/?q=${encodeURIComponent(q)}`, 4500)
    const cands = extractDuckDuckGoCandidateUrls(ddgHtml)
    if (cands[0]) {
      lead.website = cands[0]
      lead.website_discovered = true
    }
  })
  console.log(`Pass 2 (DDG) complete: ${leads.filter((l) => l.website).length} websites.`)

  // Pass 3: Scrape emails from leads with websites that still need an email
  const withWeb = leads.filter((l) => l.website && !l.email)
  await runWithConcurrency(withWeb, 10, async (lead) => {
    const { emails, pageTitle } = await scrapeWebsiteEmails(lead.website)
    if (pageTitle) lead.site_title = pageTitle
    if (emails.length > 0) {
      lead.discovered_emails = emails
      lead.email = emails[0]
    }
  })
  console.log(`Pass 3 (Scrape) complete: ${leads.filter((l) => l.email).length} emails.`)

  // Pass 4: MX verification concurrently on every lead with an email or website
  await runWithConcurrency(leads, 15, async (l) => {
    if (l.email) {
      l.mx_verified = await hasMxRecord(l.email)
    } else if (l.website) {
      try {
        const host = new URL(l.website.startsWith('http') ? l.website : `https://${l.website}`).hostname.replace(/^www\./, '')
        l.mx_verified = await hasMxRecord(host)
      } catch {
        l.mx_verified = false
      }
    } else {
      l.mx_verified = false
    }
  })

  const headers = [
    'business_name', 'category', 'neighborhood', 'address', 'phone', 'email',
    'website', 'decision_maker', 'decision_maker_title', 'mx_verified',
    'source', 'recommended_offer', 'buying_signal',
  ]
  const csvLines = [headers.join(',')]
  for (const r of leads) {
    csvLines.push(headers.map((h) => csvEscape(r[h])).join(','))
  }

  fs.writeFileSync(OUT_CSV, csvLines.join('\n'), 'utf8')
  fs.writeFileSync(
    OUT_JSON,
    JSON.stringify({ generated_at: new Date().toISOString(), count: leads.length, leads }, null, 2),
    'utf8'
  )

  console.log(
    JSON.stringify(
      {
        total_leads: leads.length,
        with_decision_maker: leads.filter((l) => l.decision_maker).length,
        with_website: leads.filter((l) => l.website).length,
        with_email: leads.filter((l) => l.email).length,
        mx_verified_emails: leads.filter((l) => l.email && l.mx_verified).length,
        outJson: OUT_JSON,
        outCsv: OUT_CSV,
      },
      null,
      2
    )
  )
}

main()
