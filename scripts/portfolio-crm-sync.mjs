#!/usr/bin/env node
/**
 * Unified 4-Brand Portfolio CRM Sync & Command Center (Zero-Cost Local SQLite + HTML + Bigin CSV Export)
 * Consolidates MBMB, AI Dynamic Pro, HotelRateIntel (hri.db), and 305business.llc into:
 *   - data/leads/crm/portfolio-crm.db (SQLite)
 *   - data/leads/crm/portfolio-crm.json
 *   - data/leads/crm/bigin-import-contacts.csv
 *   - data/leads/crm/bigin-import-deals.csv
 *   - data/leads/crm/portfolio-crm.html
 */
import fs from 'node:fs'
import path from 'node:path'
import { DatabaseSync } from 'node:sqlite'

const ROOT = path.resolve(import.meta.dirname, '..')
const CRM_DIR = path.join(ROOT, 'data', 'leads', 'crm')
fs.mkdirSync(CRM_DIR, { recursive: true })

const PATHS = {
  mbmbEnriched: path.resolve(ROOT, '..', 'MBMB-website', 'MARKETING', 'leads', 'mbmb-leads-enriched.json'),
  mbmbSent: path.resolve(ROOT, '..', 'MBMB-website', 'MARKETING', 'leads', 'mbmb-resend-sent-log.json'),
  aidpEnriched: path.join(ROOT, 'data', 'leads', 'miami-b2b-leads-enriched.json'),
  aidpResendSent: path.join(ROOT, 'data', 'leads', 'resend-sent-log.json'),
  aidpSmtpSent: path.join(ROOT, 'data', 'leads', 'smtp2go-sent-log.json'),
  aidpSuppressed: path.join(ROOT, 'data', 'leads', 'bounced-suppressed.json'),
  aidpSeq: path.join(ROOT, 'data', 'leads', 'smtp2go-sequence-state.json'),
  hriDb: path.resolve(ROOT, '..', 'hotel-rate-intelligence', 'data', 'hri.db'),
  bizEnriched: path.resolve(ROOT, '..', 'projects', '305business-llc', 'data', 'leads', '305business-miami-leads-enriched.json'),
  bizSent: path.resolve(ROOT, '..', 'projects', '305business-llc', 'data', 'leads', 'sent-ledger.json'),
  bizUnsub: path.resolve(ROOT, '..', 'projects', '305business-llc', 'data', 'leads', 'unsubscribed.json'),
}

function readJsonSafe(fp, fallback) {
  try {
    return fs.existsSync(fp) ? JSON.parse(fs.readFileSync(fp, 'utf8')) : fallback
  } catch {
    return fallback
  }
}

function csvEscape(v) {
  const s = String(v ?? '').replace(/\r?\n/g, ' ').trim()
  return /[",]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s
}

function escHtml(v) {
  return String(v ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;')
}

function normKey(name) {
  return String(name || '').toLowerCase().replace(/[^a-z0-9]/g, '')
}

function loadUnifiedRecords() {
  const records = []
  const companyBrands = new Map()

  const suppressed = new Set(
    (readJsonSafe(PATHS.aidpSuppressed, { emails: [] }).emails || []).map((e) => String(e).toLowerCase().trim())
  )
  for (const e of readJsonSafe(PATHS.bizUnsub, [])) {
    suppressed.add(String(e).toLowerCase().trim())
  }

  const registerBrand = (company, brand) => {
    const k = normKey(company)
    if (!k) return
    if (!companyBrands.has(k)) companyBrands.set(k, new Set())
    companyBrands.get(k).add(brand)
  }

  // 1. MBMB
  const mbmbSent = readJsonSafe(PATHS.mbmbSent, {})
  for (const l of readJsonSafe(PATHS.mbmbEnriched, { leads: [] }).leads || []) {
    const em = String(l.email || '').toLowerCase().trim()
    const isSup = em && suppressed.has(em)
    const sentInfo = em ? mbmbSent[em] : null
    const stage = isSup ? 'Suppressed' : sentInfo ? 'Contacted' : em && l.mx_verified ? 'Ready_Email' : 'Call_Only'
    registerBrand(l.organization_name, 'MBMB')
    records.push({
      id: `mbmb_${normKey(l.organization_name).slice(0, 28)}_${records.length}`,
      brand: 'MBMB',
      company: l.organization_name || 'Unknown Practice',
      contact_name: l.decision_maker || '',
      title: l.decision_maker_title || '',
      category: l.specialty || l.audience || 'Healthcare / Legal',
      city: l.city || 'Miami',
      email: em,
      mx_verified: Boolean(l.mx_verified && em),
      phone: l.phone || '',
      website: l.website || '',
      stage,
      step_num: sentInfo ? 1 : 0,
      deal_value: l.audience === 'attorney' ? 1500 : 1200,
      offer_hook: l.offer_hook || 'Free 20-Claim Audit / 72h Chronology Pilot',
      cta_url: l.audience === 'attorney' ? 'https://medicalbillingmb.com/for-attorneys' : 'https://medicalbillingmb.com/for-providers',
      cross_sell: '',
    })
  }

  // 2. AI Dynamic Pro
  const aidpSentSet = new Set()
  for (const p of [PATHS.aidpResendSent, PATHS.aidpSmtpSent]) {
    for (const item of readJsonSafe(p, { sent: [] }).sent || []) {
      if (item.email) aidpSentSet.add(String(item.email).toLowerCase().trim())
    }
  }
  const aidpSeq = readJsonSafe(PATHS.aidpSeq, { contacts: {} }).contacts || {}
  for (const l of readJsonSafe(PATHS.aidpEnriched, { leads: [] }).leads || []) {
    const em = String(l.email || '').toLowerCase().trim()
    const isSup = em && suppressed.has(em)
    const seq = em ? aidpSeq[em] : null
    const sent = em && (aidpSentSet.has(em) || Boolean(seq))
    const stage = isSup ? 'Suppressed' : sent ? 'Contacted' : em && l.mx_verified ? 'Ready_Email' : 'Call_Only'
    registerBrand(l.business_name, 'AI Dynamic Pro')
    records.push({
      id: `aidp_${normKey(l.business_name).slice(0, 28)}_${records.length}`,
      brand: 'AI Dynamic Pro',
      company: l.business_name || 'Miami SMB',
      contact_name: l.decision_maker || '',
      title: '',
      category: l.category || l.segment || 'SMB Automation',
      city: l.neighborhood || 'Miami',
      email: em,
      mx_verified: Boolean(l.mx_verified && em),
      phone: l.phone || '',
      website: l.website || '',
      stage,
      step_num: seq?.lastStepSent || (sent ? 1 : 0),
      deal_value: 997,
      offer_hook: l.recommended_offer || '$99 Workflow Audit + Free 48h Prototype / $297 JAss',
      cta_url: `https://www.aidynamic.pro/booking?company=${encodeURIComponent(l.business_name || '')}`,
      cross_sell: '',
    })
  }

  // 3. HotelRateIntel (SQLite hri.db)
  if (fs.existsSync(PATHS.hriDb)) {
    try {
      const hri = new DatabaseSync(PATHS.hriDb, { readOnly: true })
      const tables = new Set(hri.prepare("SELECT name FROM sqlite_master WHERE type='table'").all().map((r) => r.name))
      if (tables.has('hotels')) {
        const hotels = hri.prepare('SELECT id, name, area, website, stars, est_rooms, deal_stage FROM hotels').all()
        const contacts = tables.has('contacts')
          ? hri.prepare('SELECT hotel_id, kind, value, context, person_title, verified_status FROM contacts').all()
          : []
        const sentEmails = new Set()
        if (tables.has('campaign_sends')) {
          for (const row of hri.prepare('SELECT email, status FROM campaign_sends').all()) {
            if (row.email && row.status === 'sent_live') sentEmails.add(String(row.email).toLowerCase().trim())
            if (row.email && row.status === 'bounced_erased') suppressed.add(String(row.email).toLowerCase().trim())
          }
        }
        const byHotel = new Map()
        for (const c of contacts) {
          if (!byHotel.has(c.hotel_id)) byHotel.set(c.hotel_id, [])
          byHotel.get(c.hotel_id).push(c)
        }
        for (const h of hotels) {
          const list = byHotel.get(h.id) || []
          const emObj = list.find((c) => c.kind === 'email')
          const phObj = list.find((c) => c.kind === 'phone')
          const personObj = list.find((c) => c.kind === 'person')
          const em = String(emObj?.value || '').toLowerCase().trim()
          const isSup = em && suppressed.has(em)
          const wasSent = em && sentEmails.has(em)
          const stage = isSup
            ? 'Suppressed'
            : h.deal_stage && h.deal_stage !== 'new'
              ? h.deal_stage
              : wasSent
                ? 'Contacted'
                : em
                  ? 'Ready_Email'
                  : 'Call_Only'
          registerBrand(h.name, 'HotelRateIntel')
          records.push({
            id: `hri_${h.id}`,
            brand: 'HotelRateIntel',
            company: h.name,
            contact_name: personObj?.value || '',
            title: personObj?.person_title || 'GM / Revenue Mgr',
            category: `Boutique Hotel (${h.est_rooms || '?'} rms)`,
            city: h.area || 'Miami Beach',
            email: em,
            mx_verified: Boolean(em && String(emObj?.verified_status || '').includes('mx')),
            phone: phObj?.value || '',
            website: h.website || '',
            stage,
            step_num: wasSent ? 1 : 0,
            deal_value: 199,
            offer_hook: '$99 Core / $199 Parity Pro ($3.30/day rate + OTA parity radar)',
            cta_url: 'https://hotelrateintel.com/#pricing',
            cross_sell: '',
          })
        }
      }
      hri.close()
    } catch (err) {
      console.warn('HRI SQLite sync warning:', err.message)
    }
  }

  // 4. 305business.llc
  const bizSent = readJsonSafe(PATHS.bizSent, {})
  for (const l of readJsonSafe(PATHS.bizEnriched, { leads: [] }).leads || []) {
    const em = String(l.email || '').toLowerCase().trim()
    const isSup = em && suppressed.has(em)
    const sent = em && Boolean(bizSent[em])
    const stage = isSup ? 'Suppressed' : sent ? 'Contacted' : em && l.mx_verified ? 'Ready_Email' : 'Call_Only'
    registerBrand(l.business_name, '305business')
    records.push({
      id: `biz_${normKey(l.business_name).slice(0, 28)}_${records.length}`,
      brand: '305business',
      company: l.business_name || 'Miami Business',
      contact_name: l.decision_maker || '',
      title: l.decision_maker_title || '',
      category: l.segment || l.persona || 'Business Brokerage',
      city: l.city || 'Miami',
      email: em,
      mx_verified: Boolean(l.mx_verified && em),
      phone: l.phone || '',
      website: l.website || '',
      stage,
      step_num: sent ? 1 : 0,
      deal_value: 0,
      offer_hook: l.offer_hook || '$0-Commission Business Valuation & Direct Listing',
      cta_url: 'https://305business.llc/valuation.html',
      cross_sell: '',
    })
  }

  for (const rec of records) {
    const others = [...(companyBrands.get(normKey(rec.company)) || [])].filter((b) => b !== rec.brand)
    if (others.length > 0) rec.cross_sell = `Also in: ${others.join(', ')}`
    else if (rec.brand === 'MBMB') rec.cross_sell = 'Cross-sell: AIDP JAss ($297/mo)'
    else if (rec.brand === 'HotelRateIntel') rec.cross_sell = 'Cross-sell: AIDP Voice ($997)'
  }

  return records
}

function writeSqlite(records) {
  const dbPath = path.join(CRM_DIR, 'portfolio-crm.db')
  const db = new DatabaseSync(dbPath)
  db.exec(`
    DROP TABLE IF EXISTS deals;
    CREATE TABLE deals (
      id TEXT PRIMARY KEY,
      brand TEXT NOT NULL,
      company TEXT NOT NULL,
      contact_name TEXT,
      title TEXT,
      category TEXT,
      city TEXT,
      email TEXT,
      mx_verified INTEGER,
      phone TEXT,
      website TEXT,
      stage TEXT,
      step_num INTEGER,
      deal_value REAL,
      offer_hook TEXT,
      cta_url TEXT,
      cross_sell TEXT,
      updated_at TEXT
    );
    CREATE INDEX idx_deals_brand_stage ON deals(brand, stage);
  `)
  const ins = db.prepare(`
    INSERT INTO deals (id,brand,company,contact_name,title,category,city,email,mx_verified,phone,website,stage,step_num,deal_value,offer_hook,cta_url,cross_sell,updated_at)
    VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)
  `)
  const now = new Date().toISOString()
  for (const r of records) {
    ins.run(r.id, r.brand, r.company, r.contact_name, r.title, r.category, r.city, r.email, r.mx_verified ? 1 : 0, r.phone, r.website, r.stage, r.step_num, r.deal_value, r.offer_hook, r.cta_url, r.cross_sell, now)
  }
  db.close()
}

function writeBiginCsvs(records) {
  const contactsHeaders = ['First Name', 'Last Name', 'Email', 'Phone', 'Account Name', 'Title', 'Lead Source', 'Description']
  const contactsRows = [contactsHeaders.join(',')]
  const seenEmails = new Set()

  const dealsHeaders = ['Deal Name', 'Pipeline', 'Sub Pipeline', 'Stage', 'Amount', 'Account Name', 'Contact Name', 'Description']
  const dealsRows = [dealsHeaders.join(',')]

  for (const r of records) {
    if (!r.email && !r.phone) continue
    const dedupeKey = r.email || `${normKey(r.company)}_${r.phone}`
    const parts = (r.contact_name || r.company || 'Owner').trim().split(/\s+/)
    const first = parts[0] || 'Team'
    const last = parts.slice(1).join(' ') || r.company || 'Owner'

    if (!seenEmails.has(dedupeKey)) {
      seenEmails.add(dedupeKey)
      contactsRows.push([
        csvEscape(first),
        csvEscape(last),
        csvEscape(r.email),
        csvEscape(r.phone),
        csvEscape(r.company),
        csvEscape(r.title || r.category),
        csvEscape(r.brand),
        csvEscape(`${r.offer_hook} | ${r.website}`),
      ].join(','))
    }

    dealsRows.push([
      csvEscape(`${r.brand}: ${r.company}`),
      csvEscape('Sales Pipeline'),
      csvEscape(r.brand),
      csvEscape(r.stage === 'Contacted' ? 'Contacted' : r.stage === 'Suppressed' ? 'Closed Lost' : 'New Lead'),
      csvEscape(r.deal_value),
      csvEscape(r.company),
      csvEscape(`${first} ${last}`.trim()),
      csvEscape(`${r.offer_hook} | ${r.cross_sell}`),
    ].join(','))
  }

  fs.writeFileSync(path.join(CRM_DIR, 'bigin-import-contacts.csv'), contactsRows.join('\n') + '\n', 'utf8')
  fs.writeFileSync(path.join(CRM_DIR, 'bigin-import-deals.csv'), dealsRows.join('\n') + '\n', 'utf8')
}

function writeHtmlDashboard(records, summary) {
  const html = `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8" />
<meta name="viewport" content="width=device-width,initial-scale=1" />
<title>Portfolio CRM Command Center — MBMB · AIDP · HotelRateIntel · 305business</title>
<style>
  :root { --bg:#0b1120; --card:#111a2e; --border:#23314d; --text:#e2e8f0; --muted:#94a3b8; --accent:#38bdf8; --green:#10b981; --amber:#f59e0b; --red:#ef4444; }
  body { margin:0; font-family:Inter,system-ui,-apple-system,sans-serif; background:var(--bg); color:var(--text); padding:24px; }
  h1 { margin:0 0 6px; font-size:22px; }
  .sub { color:var(--muted); font-size:13px; margin-bottom:20px; }
  .stats { display:grid; grid-template-columns:repeat(auto-fit,minmax(160px,1fr)); gap:12px; margin-bottom:20px; }
  .stat { background:var(--card); border:1px solid var(--border); border-radius:12px; padding:14px; }
  .stat .num { font-size:24px; font-weight:700; color:#fff; }
  .stat .lbl { font-size:12px; color:var(--muted); margin-top:4px; }
  .controls { display:flex; flex-wrap:wrap; gap:10px; margin-bottom:16px; }
  input, select { background:var(--card); color:var(--text); border:1px solid var(--border); border-radius:8px; padding:9px 12px; font-size:13px; }
  input { flex:1; min-width:220px; }
  table { width:100%; border-collapse:collapse; background:var(--card); border:1px solid var(--border); border-radius:12px; overflow:hidden; font-size:13px; }
  th, td { text-align:left; padding:10px 12px; border-bottom:1px solid var(--border); vertical-align:top; }
  th { background:#0f172a; color:var(--muted); font-weight:600; font-size:12px; text-transform:uppercase; }
  .pill { display:inline-block; padding:2px 8px; border-radius:999px; font-size:11px; font-weight:600; }
  .Contacted { background:rgba(16,185,129,.15); color:var(--green); }
  .Ready_Email { background:rgba(56,189,248,.15); color:var(--accent); }
  .Call_Only { background:rgba(245,158,11,.15); color:var(--amber); }
  .Suppressed { background:rgba(239,68,68,.15); color:var(--red); }
  .actions a { display:inline-block; margin-right:6px; margin-bottom:4px; padding:3px 8px; border-radius:6px; background:#1e293b; color:#e2e8f0; text-decoration:none; font-size:11px; border:1px solid #334155; }
  .actions a:hover { border-color:var(--accent); color:var(--accent); }
</style>
</head>
<body>
  <h1>Unified Portfolio CRM Command Center</h1>
  <div class="sub">Generated ${escHtml(summary.generatedAt)} · Total Records: ${summary.total} · Ready Emails: ${summary.byStage.Ready_Email || 0} · Contacted: ${summary.byStage.Contacted || 0} · Suppressed: ${summary.byStage.Suppressed || 0}</div>
  <div class="stats">
    ${Object.entries(summary.byBrand).map(([b, c]) => `<div class="stat"><div class="num">${c}</div><div class="lbl">${escHtml(b)}</div></div>`).join('')}
  </div>
  <div class="controls">
    <input id="q" placeholder="Search company, email, city, category, cross-sell..." />
    <select id="brand"><option value="">All Brands</option><option>MBMB</option><option>AI Dynamic Pro</option><option>HotelRateIntel</option><option>305business</option></select>
    <select id="stage"><option value="">All Stages</option><option>Ready_Email</option><option>Contacted</option><option>Call_Only</option><option>Suppressed</option></select>
  </div>
  <table>
    <thead><tr><th>Brand</th><th>Company &amp; Decision Maker</th><th>Contact</th><th>Stage</th><th>Offer &amp; Cross-Sell</th><th>Quick Action</th></tr></thead>
    <tbody id="rows"></tbody>
  </table>
<script>
const DATA = ${JSON.stringify(records.slice(0, 1200))};
const rowsEl = document.getElementById('rows');
function render() {
  const q = document.getElementById('q').value.toLowerCase();
  const b = document.getElementById('brand').value;
  const s = document.getElementById('stage').value;
  const filtered = DATA.filter(r =>
    (!b || r.brand === b) &&
    (!s || r.stage === s) &&
    (!q || [r.company,r.contact_name,r.email,r.city,r.category,r.cross_sell].join(' ').toLowerCase().includes(q))
  ).slice(0, 250);
  rowsEl.innerHTML = filtered.map(r => \`
    <tr>
      <td><strong>\${r.brand}</strong><br><span style="color:#94a3b8;font-size:11px">\${r.city || ''}</span></td>
      <td><strong>\${r.company}</strong><br><span style="color:#94a3b8;font-size:11px">\${r.contact_name || r.category}</span></td>
      <td>\${r.email ? \`<div>\${r.email}</div>\` : ''}\${r.phone ? \`<div style="color:#94a3b8">\${r.phone}</div>\` : ''}</td>
      <td><span class="pill \${r.stage}">\${r.stage}</span>\${r.step_num ? \`<div style="font-size:11px;color:#94a3b8">Step \${r.step_num}</div>\` : ''}</td>
      <td><div style="font-size:12px">\${r.offer_hook}</div>\${r.cross_sell ? \`<div style="color:#38bdf8;font-size:11px">\${r.cross_sell}</div>\` : ''}</td>
      <td class="actions">
        \${r.email ? \`<a href="mailto:\${encodeURIComponent(r.email)}?subject=\${encodeURIComponent('Quick question for ' + r.company)}">Email</a>\` : ''}
        \${r.phone ? \`<a href="tel:\${r.phone.replace(/[^\\d+]/g,'')}">Call</a>\` : ''}
        \${r.cta_url ? \`<a href="\${r.cta_url}" target="_blank">Offer</a>\` : ''}
      </td>
    </tr>\`).join('');
}
['q','brand','stage'].forEach(id => document.getElementById(id).addEventListener('input', render));
render();
</script>
</body>
</html>`
  fs.writeFileSync(path.join(CRM_DIR, 'portfolio-crm.html'), html, 'utf8')
}

function main() {
  const records = loadUnifiedRecords()
  const byBrand = {}
  const byStage = {}
  for (const r of records) {
    byBrand[r.brand] = (byBrand[r.brand] || 0) + 1
    byStage[r.stage] = (byStage[r.stage] || 0) + 1
  }
  const summary = { generatedAt: new Date().toISOString(), total: records.length, byBrand, byStage }
  writeSqlite(records)
  writeBiginCsvs(records)
  writeHtmlDashboard(records, summary)
  fs.writeFileSync(path.join(CRM_DIR, 'portfolio-crm.json'), JSON.stringify({ summary, records }, null, 2) + '\n', 'utf8')
  console.log(JSON.stringify(summary, null, 2))
}

main()
