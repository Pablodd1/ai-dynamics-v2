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
    { city: 'CORAL GABLES', taxonomy_description: 'Dentist', category: 'Dental Practice' },
    { city: 'MIAMI BEACH', taxonomy_description: 'Clinic', category: 'Medical Clinic' },
    { city: 'DORAL', taxonomy_description: 'Physical Therapist', category: 'Physical Therapy & Rehab' },
    { city: 'DORAL', taxonomy_description: 'Dentist', category: 'Dental Practice' },
    { city: 'AVENTURA', taxonomy_description: 'Clinic', category: 'Medical Clinic' },
    { city: 'HIALEAH', taxonomy_description: 'Clinic', category: 'Medical Clinic' },
    { city: 'MIAMI', taxonomy_description: 'Chiropractor', category: 'Chiropractic & Rehab' },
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

async function fetchNominatimMiamiBusinesses() {
  const queries = [
    { q: 'law firm Miami FL', category: 'Law Firm', offer: 'Tier 1 ($99 Audit) -> JAss $297/mo Bilingual Legal Intake + $497 Staff Bootcamp', signal: 'Local Miami law firm losing after-hours leads & paralegal intake hours ($999+/mo payroll savings)' },
    { q: 'personal injury attorney Miami FL', category: 'Law Firm', offer: 'Tier 1 ($99 Audit) -> JAss $297/mo Bilingual Intake + MBMB Chronologies', signal: 'Miami PI law firm missing evening calls & spending hours on medical bill review' },
    { q: 'accounting CPA Miami FL', category: 'Accounting & CPA Firm', offer: 'Tier 1 ($99 Audit) -> Custom Document AI + $497 Staff Bootcamp (5x output)', signal: 'Miami CPA/tax practice handling repetitive manual document sorting & client follow-ups' },
    { q: 'hvac air conditioning repair Miami FL', category: 'Contractors & Trades', offer: 'Tier 1 ($99 Audit) -> JAss $297/mo 24/7 Dispatch + Photo-to-Quote', signal: 'Miami HVAC/trade company missing field dispatch calls & quote requests' },
    { q: 'roofing contractor Miami FL', category: 'Contractors & Trades', offer: 'Tier 1 ($99 Audit) -> JAss $297/mo 24/7 Dispatch + Estimate Intake', signal: 'Miami roofing/GC crew losing bids when office lines hit voicemail' },
    { q: 'med spa Coral Gables Miami FL', category: 'Medical Clinic & MedSpa', offer: 'Tier 1 ($99 Audit) -> JAss $297/mo Bilingual Booking Coordinator', signal: 'Miami MedSpa losing lunch/after-hours consultation bookings to voicemail' },
    { q: 'real estate brokerage Brickell Miami FL', category: 'Real Estate Brokerage', offer: 'Tier 1 ($99 Audit) -> $997 JAss Real Estate Lead Qualifier', signal: 'Brickell brokerage needing sub-60s EN/ES buyer & landlord response' },
    { q: 'auto repair shop Miami FL', category: 'Auto Repair & Service', offer: 'Tier 1 ($99 Audit) -> JAss $297/mo Bilingual Service Desk', signal: 'Miami auto service shop missing estimate calls while bays are busy' },
  ]
  const leads = []
  for (const spec of queries) {
    try {
      const url = new URL('https://nominatim.openstreetmap.org/search')
      url.searchParams.set('q', spec.q)
      url.searchParams.set('format', 'jsonv2')
      url.searchParams.set('addressdetails', '1')
      url.searchParams.set('extratags', '1')
      url.searchParams.set('limit', '35')
      const res = await fetch(url, {
        headers: { 'User-Agent': 'AIDynamicPro-LocalHarvester/1.0 (https://www.aidynamic.pro)' },
        signal: AbortSignal.timeout(12000),
      })
      if (!res.ok) continue
      const items = await res.json()
      for (const item of items || []) {
        const ext = item.extratags || {}
        const addrObj = item.address || {}
        const name = String(item.name || '').trim()
        const website = String(ext.website || ext['contact:website'] || ext.url || '').trim()
        const email = String(ext.email || ext['contact:email'] || '').trim().toLowerCase()
        const phone = normalizePhone(ext.phone || ext['contact:phone'] || '')
        if (!name || (!website && !email)) continue
        const city = addrObj.city || addrObj.town || 'Miami'
        leads.push({
          business_name: name,
          category: spec.category,
          neighborhood: city,
          address: [addrObj.house_number, addrObj.road, city, 'FL', addrObj.postcode].filter(Boolean).join(' '),
          phone,
          email,
          website,
          source: 'osm_nominatim_miami',
          recommended_offer: spec.offer,
          buying_signal: spec.signal,
        })
      }
    } catch (err) {
      console.warn(`Nominatim warning (${spec.q}):`, err.message)
    }
    await new Promise((r) => setTimeout(r, 1150))
  }
  return leads
}

async function fetchOsmMiamiBusinesses() {
  const endpoints = [
    'https://overpass-api.de/api/interpreter',
    'https://overpass.kumi.systems/api/interpreter',
  ]
  const specs = [
    { filter: '["office"="lawyer"]["website"]', category: 'Law Firm', offer: 'Tier 1 ($99 Efficiency Audit) -> JAss $297/mo Bilingual Legal Intake + $497 Staff Bootcamp', signal: 'Local law firm losing 78% of after-hours leads & manual intake hours ($999+/mo payroll savings)' },
    { filter: '["office"="accountant"]["website"]', category: 'Accounting & CPA Firm', offer: 'Tier 1 ($99 Efficiency Audit) -> Custom Document AI + $497 Staff AI Bootcamp (5x output)', signal: 'CPA/tax office drowning in manual PDF/invoice entry & client scheduling' },
    { filter: '["office"="estate_agent"]["website"]', category: 'Real Estate Brokerage', offer: 'Tier 1 ($99 Audit) -> $997 JAss Real Estate Lead Qualifier', signal: 'Local real estate brokerage needing sub-60s bilingual lead response' },
    { filter: '["amenity"="dentist"]["website"]', category: 'Dental Practice', offer: 'Tier 1 ($99 Audit) -> $297/mo JAss Patient Coordinator + $497 Staff Bootcamp', signal: 'Dental practice losing bookings & payroll efficiency to hold times and missed calls' },
  ]
  const leads = []
  for (const spec of specs) {
    const overpassQuery = `[out:json][timeout:18];(node${spec.filter}(25.68,-80.38,26.15,-80.10);way${spec.filter}(25.68,-80.38,26.15,-80.10););out center 50;`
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

  // Merge existing harvested + enriched + outreach-ready local leads first so prior websites/emails never get lost on flaky API runs
  for (const priorFile of ['miami-b2b-leads-harvested.json', 'miami-b2b-leads-enriched.json', 'outreach-ready-batch.json']) {
    const pPath = path.join(OUT_DIR, priorFile)
    if (!fs.existsSync(pPath)) continue
    try {
      const parsed = JSON.parse(fs.readFileSync(pPath, 'utf8'))
      const arr = parsed.leads || parsed.batch || []
      for (const row of arr) {
        const key = String(row.business_name || '').toLowerCase().replace(/[^a-z0-9]/g, '')
        if (!key) continue
        const prev = dedup.get(key) || {}
        dedup.set(key, {
          ...prev,
          ...row,
          phone: row.phone || prev.phone || '',
          email: row.email || prev.email || '',
          website: row.website || prev.website || '',
          address: row.address || prev.address || '',
        })
      }
    } catch {}
  }

  const [npiLeads, osmLeads, nomLeads] = await Promise.all([
    fetchNpiMiamiBusinesses(),
    fetchOsmMiamiBusinesses(),
    fetchNominatimMiamiBusinesses(),
  ])
  for (const item of [...nomLeads, ...osmLeads, ...npiLeads]) {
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
