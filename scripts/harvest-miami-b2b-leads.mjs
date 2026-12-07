import fs from 'node:fs'
import path from 'node:path'
import dns from 'node:dns/promises'

const ROOT = path.resolve(import.meta.dirname, '..')
const OUT_DIR = path.join(ROOT, 'data', 'leads')
const EXISTING_PUBLIC_CSV = path.join(ROOT, 'public', 'leads', 'miami-b2b-leads.csv')

function parseCsvLine(line) {
  const out = []
  let cur = ''
  let inQuotes = false
  for (let i = 0; i < line.length; i++) {
    const ch = line[i]
    if (ch === '"' && line[i + 1] === '"') {
      cur += '"'
      i++
    } else if (ch === '"') {
      inQuotes = !inQuotes
    } else if (ch === ',' && !inQuotes) {
      out.push(cur)
      cur = ''
    } else {
      cur += ch
    }
  }
  out.push(cur)
  return out
}

function csvEscape(v) {
  const s = String(v ?? '').replace(/\r?\n/g, ' ').trim()
  return /[",]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s
}

function normalizePhone(raw) {
  const digits = String(raw || '').replace(/\D/g, '')
  if (digits.length === 11 && digits.startsWith('1')) {
    return `(${digits.slice(1, 4)}) ${digits.slice(4, 7)}-${digits.slice(7)}`
  }
  if (digits.length === 10) {
    return `(${digits.slice(0, 3)}) ${digits.slice(3, 6)}-${digits.slice(6)}`
  }
  return String(raw || '').trim()
}

async function hasMxRecord(emailOrDomain) {
  const domain = emailOrDomain.includes('@') ? emailOrDomain.split('@')[1] : emailOrDomain
  if (!domain) return false
  try {
    const recs = await dns.resolveMx(domain)
    return Array.isArray(recs) && recs.length > 0
  } catch {
    return false
  }
}

async function fetchNpiMiamiBusinesses() {
  const queries = [
    { city: 'MIAMI', taxonomy_description: 'Clinic', category: 'Medical Clinic' },
    { city: 'MIAMI', taxonomy_description: 'Dentist', category: 'Dental Practice' },
    { city: 'CORAL GABLES', taxonomy_description: 'Internal Medicine', category: 'Medical Practice' },
    { city: 'MIAMI BEACH', taxonomy_description: 'Clinic', category: 'Medical Clinic' },
    { city: 'DORAL', taxonomy_description: 'Physical Therapist', category: 'Physical Therapy & Rehab' },
    { city: 'FORT LAUDERDALE', taxonomy_description: 'Clinic', category: 'Medical Clinic' },
  ]
  const leads = []
  for (const q of queries) {
    const url = new URL('https://npiregistry.cms.hhs.gov/api/')
    url.searchParams.set('version', '2.1')
    url.searchParams.set('enumeration_type', 'NPI-2')
    url.searchParams.set('state', 'FL')
    url.searchParams.set('city', q.city)
    url.searchParams.set('taxonomy_description', q.taxonomy_description)
    url.searchParams.set('limit', '35')
    try {
      const res = await fetch(url, { signal: AbortSignal.timeout(15000) })
      if (!res.ok) continue
      const data = await res.json()
      for (const item of data.results || []) {
        const basic = item.basic || {}
        const org = String(basic.organization_name || '').trim()
        if (!org) continue
        const loc =
          (item.addresses || []).find((a) => a.address_purpose === 'LOCATION') ||
          (item.addresses || [])[0] ||
          {}
        const phone = normalizePhone(loc.telephone_number || '')
        if (!phone) continue
        const addr = [loc.address_1, loc.address_2, loc.city, loc.state, String(loc.postal_code || '').slice(0, 5)]
          .filter(Boolean)
          .join(', ')
        leads.push({
          business_name: org,
          category: q.category,
          neighborhood: loc.city || q.city,
          address: addr,
          phone,
          email: '',
          website: '',
          source: 'cms_npi_v2_1',
          recommended_offer: 'Tier 1 ($99 Audit + Free 48h Bilingual Voice Prototype) -> JAss $297/mo + MBMB RCM',
          buying_signal: `Active FL NPI-2 ${q.category} in ${loc.city || q.city} — high bilingual patient call & no-show exposure`,
        })
      }
    } catch (err) {
      console.warn(`NPI query warning (${q.city} ${q.taxonomy_description}):`, err.message)
    }
  }
  return leads
}

async function fetchOsmMiamiBusinesses() {
  const endpoints = [
    'https://overpass.kumi.systems/api/interpreter',
    'https://maps.mail.ru/osm/tools/overpass/api/interpreter',
    'https://overpass-api.de/api/interpreter',
  ]
  const specs = [
    { filter: '["office"="lawyer"]["website"]', category: 'Law Firm', offer: 'Tier 1 ($99 Audit) -> JAss Bilingual Legal Intake + MBMB Chronologies', signal: 'Law firm needing 24/7 bilingual Ring-1 intake & PI bill reconciliation' },
    { filter: '["office"="estate_agent"]["website"]', category: 'Real Estate Brokerage', offer: 'Tier 1 ($99 Audit) -> $997 JAss Real Estate Lead Qualifier', signal: 'Real estate office needing sub-60s bilingual lead response' },
    { filter: '["amenity"="dentist"]["website"]', category: 'Dental Practice', offer: 'Tier 1 ($99 Audit) -> $297/mo JAss Patient Coordinator', signal: 'Dental practice losing bookings to hold times & missed calls' },
    { filter: '["amenity"~"clinic|doctors"]["website"]', category: 'Medical Clinic', offer: 'Tier 1 ($99 Audit) -> $297/mo JAss Patient Coordinator', signal: 'Clinic losing bookings to hold times & missed calls' },
    { filter: '["tourism"="hotel"]["website"]', category: 'Boutique Hotel', offer: 'HotelRateIntel ($99/mo Parity) + JAss 24/7 Hospitality Concierge', signal: 'Miami hotel — direct-booking rate parity & 24/7 multilingual concierge fit' },
  ]
  const leads = []
  for (const spec of specs) {
    const overpassQuery = `[out:json][timeout:15];(node${spec.filter}(25.68,-80.38,26.15,-80.10);way${spec.filter}(25.68,-80.38,26.15,-80.10););out center 80;`
    let data = null
    for (const ep of endpoints) {
      try {
        const res = await fetch(ep, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/x-www-form-urlencoded; charset=UTF-8',
            Accept: 'application/json',
            'User-Agent': 'AIDynamicPro-LeadHarvester/1.0 (https://www.aidynamic.pro)',
          },
          body: `data=${encodeURIComponent(overpassQuery)}`,
          signal: AbortSignal.timeout(15000),
        })
        if (res.ok) {
          data = await res.json()
          break
        }
        console.warn(`Overpass HTTP ${res.status} on ${new URL(ep).hostname} for ${spec.category}`)
      } catch (err) {
        console.warn(`Overpass error (${new URL(ep).hostname}, ${spec.category}):`, err.message)
      }
    }
    if (!data) continue
    for (const el of data.elements || []) {
      const t = el.tags || {}
      const name = String(t.name || '').trim()
      if (!name) continue
      const phone = normalizePhone(t.phone || t['contact:phone'] || '')
      const email = String(t.email || t['contact:email'] || '').trim().toLowerCase()
      const website = String(t.website || t['contact:website'] || '').trim()
      if (!website && !email) continue
      const city = t['addr:city'] || 'Miami'
      const addr = [t['addr:housenumber'], t['addr:street'], city, t['addr:state'] || 'FL', t['addr:postcode']]
        .filter(Boolean)
        .join(' ')
      leads.push({
        business_name: name,
        category: spec.category,
        neighborhood: city,
        address: addr,
        phone,
        email,
        website,
        source: 'osm_overpass_miami',
        recommended_offer: spec.offer,
        buying_signal: spec.signal,
      })
    }
    await new Promise((r) => setTimeout(r, 1200))
  }
  return leads
}

async function main() {
  fs.mkdirSync(OUT_DIR, { recursive: true })
  const dedup = new Map()

  if (fs.existsSync(EXISTING_PUBLIC_CSV)) {
    const lines = fs.readFileSync(EXISTING_PUBLIC_CSV, 'utf8').split(/\r?\n/).filter(Boolean)
    const headers = parseCsvLine(lines[0])
    for (const line of lines.slice(1)) {
      const cols = parseCsvLine(line)
      const row = {}
      headers.forEach((h, i) => {
        row[h] = cols[i] || ''
      })
      const key = String(row.business_name || '').toLowerCase().replace(/[^a-z0-9]/g, '')
      if (key) {
        dedup.set(key, { ...row, source: row.source || 'curated_seed' })
      }
    }
  }

  const [npiLeads, osmLeads] = await Promise.all([fetchNpiMiamiBusinesses(), fetchOsmMiamiBusinesses()])
  for (const item of [...osmLeads, ...npiLeads]) {
    const key = item.business_name.toLowerCase().replace(/[^a-z0-9]/g, '')
    if (!key) continue
    if (!dedup.has(key)) {
      dedup.set(key, item)
    } else {
      const prev = dedup.get(key)
      dedup.set(key, {
        ...prev,
        phone: prev.phone || item.phone,
        email: prev.email || item.email,
        website: prev.website || item.website,
        address: prev.address || item.address,
      })
    }
  }

  const rows = Array.from(dedup.values())
  for (const r of rows) {
    if (r.email) {
      r.mx_verified = await hasMxRecord(r.email)
    } else if (r.website) {
      try {
        const host = new URL(r.website.startsWith('http') ? r.website : `https://${r.website}`).hostname.replace(/^www\./, '')
        r.mx_verified = await hasMxRecord(host)
      } catch {
        r.mx_verified = false
      }
    } else {
      r.mx_verified = false
    }
  }

  const headers = [
    'business_name',
    'category',
    'neighborhood',
    'address',
    'phone',
    'email',
    'website',
    'mx_verified',
    'source',
    'recommended_offer',
    'buying_signal',
  ]
  const csvLines = [headers.join(',')]
  for (const r of rows) {
    csvLines.push(headers.map((h) => csvEscape(r[h])).join(','))
  }

  const csvPath = path.join(OUT_DIR, 'miami-b2b-leads-harvested.csv')
  const jsonPath = path.join(OUT_DIR, 'miami-b2b-leads-harvested.json')
  fs.writeFileSync(csvPath, csvLines.join('\n'), 'utf8')
  fs.writeFileSync(jsonPath, JSON.stringify({ generated_at: new Date().toISOString(), count: rows.length, leads: rows }, null, 2), 'utf8')

  const byCategory = {}
  for (const r of rows) {
    byCategory[r.category] = (byCategory[r.category] || 0) + 1
  }
  console.log(JSON.stringify({ total_leads: rows.length, with_phone: rows.filter((r) => r.phone).length, with_email: rows.filter((r) => r.email).length, with_website: rows.filter((r) => r.website).length, by_category: byCategory, csvPath }, null, 2))
}

main()
