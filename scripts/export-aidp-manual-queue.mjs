#!/usr/bin/env node
/**
 * AI Dynamic Pro — $0 Zero-Ban Manual Inbox (mailto:) & Call Queue Exporter
 * Reads data/leads/outreach-ready-batch.json, excludes resend-sent-log,
 * bounced-suppressed.json, and MBMB's mbmb-resend-sent-log.json, and outputs:
 *   data/leads/aidp-manual-action-queue.html (gitignored)
 */
import fs from 'node:fs'
import path from 'node:path'

const ROOT = path.resolve(import.meta.dirname, '..')
const BATCH_JSON = path.join(ROOT, 'data', 'leads', 'outreach-ready-batch.json')
const SENT_LOG = path.join(ROOT, 'data', 'leads', 'resend-sent-log.json')
const SUPPRESS_JSON = path.join(ROOT, 'data', 'leads', 'bounced-suppressed.json')
const MBMB_SENT = path.resolve(ROOT, '..', 'MBMB-website', 'MARKETING', 'leads', 'mbmb-resend-sent-log.json')
const OUT_HTML = path.join(ROOT, 'data', 'leads', 'aidp-manual-action-queue.html')

function esc(s) {
  return String(s ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
}

function toTel(phone) {
  const d = String(phone || '').replace(/\D/g, '')
  if (d.length === 10) return `tel:+1${d}`
  if (d.length === 11 && d.startsWith('1')) return `tel:+${d}`
  return d ? `tel:+${d}` : ''
}

function main() {
  const batch = fs.existsSync(BATCH_JSON) ? JSON.parse(fs.readFileSync(BATCH_JSON, 'utf8')).batch || [] : []
  const skip = new Set()
  if (fs.existsSync(SENT_LOG)) {
    for (const x of JSON.parse(fs.readFileSync(SENT_LOG, 'utf8')).sent || []) {
      if (x?.email) skip.add(String(x.email).toLowerCase().trim())
    }
  }
  if (fs.existsSync(SUPPRESS_JSON)) {
    for (const em of JSON.parse(fs.readFileSync(SUPPRESS_JSON, 'utf8')).emails || []) {
      if (em) skip.add(String(em).toLowerCase().trim())
    }
  }
  if (fs.existsSync(MBMB_SENT)) {
    for (const em of Object.keys(JSON.parse(fs.readFileSync(MBMB_SENT, 'utf8')))) {
      skip.add(em.toLowerCase().trim())
    }
  }

  const queue = []
  const seen = new Set()
  for (const item of batch) {
    const em = String(item.email || '').toLowerCase().trim()
    if (!em || skip.has(em) || seen.has(em)) continue
    seen.add(em)
    queue.push(item)
  }

  const cards = queue
    .map((item, idx) => {
      const mailto = `mailto:${encodeURIComponent(item.email)}?subject=${encodeURIComponent(item.subject)}&body=${encodeURIComponent(item.text_body)}`
      const tel = toTel(item.phone)
      return `<div class="card">
        <div class="meta">${idx + 1}. <strong>${esc(item.business_name)}</strong> · ${esc(item.category || '')} · ${esc(item.neighborhood || 'Miami')}</div>
        <div class="sub">To: <code>${esc(item.email)}</code>${item.decision_maker ? ` · Decision-Maker: <strong>${esc(item.decision_maker)}</strong>` : ''}${tel ? ` · <a href="${tel}">${esc(item.phone)}</a>` : ''}</div>
        <div class="subj">Subject: ${esc(item.subject)}</div>
        <pre id="body-${idx}">${esc(item.text_body)}</pre>
        <div class="actions">
          <a class="btn primary" href="${mailto}">Open in Gmail / Mail App →</a>
          <button class="btn" onclick="navigator.clipboard.writeText(document.getElementById('body-${idx}').textContent)">Copy Body</button>
        </div>
      </div>`
    })
    .join('\n')

  const html = `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<title>AI Dynamic Pro — Clean Non-Overlapping Manual Queue (${queue.length})</title>
<style>
  body { font-family: system-ui, -apple-system, sans-serif; max-width: 1050px; margin: 24px auto; padding: 0 16px; background: #090d16; color: #e2e8f0; }
  h1 { color: #38bdf8; }
  .note { background: #1e293b; border-left: 4px solid #10b981; padding: 12px 16px; border-radius: 6px; margin-bottom: 20px; }
  .card { background: #111827; border: 1px solid #1f2937; border-radius: 10px; padding: 16px; margin-bottom: 14px; }
  .meta { font-size: 16px; margin-bottom: 4px; }
  .sub { font-size: 13px; color: #94a3b8; margin-bottom: 8px; }
  .subj { font-size: 13px; color: #38bdf8; margin-bottom: 8px; }
  pre { white-space: pre-wrap; background: #060911; padding: 10px; border-radius: 6px; font-size: 12.5px; color: #cbd5e1; border: 1px solid #1e293b; }
  .actions { display: flex; gap: 10px; margin-top: 8px; }
  .btn { display: inline-block; padding: 7px 12px; border-radius: 6px; background: #1e293b; color: #e2e8f0; text-decoration: none; border: 1px solid #334155; cursor: pointer; font-size: 13px; }
  .btn.primary { background: #0284c7; border-color: #0284c7; color: #fff; font-weight: 600; }
  a { color: #38bdf8; }
</style>
</head>
<body>
  <h1>AI Dynamic Pro — Clean Outbound Queue (${queue.length} B2B Targets)</h1>
  <div class="note">
    <strong>Safe Queue:</strong> All historical bounces, already-sent AIDP leads, and leads just contacted by MBMB today are excluded. Send 5–10/day directly from your personal Gmail/inbox, or set up free SMTP2GO (1,000/mo) to automate via <code>scripts/send-outreach-smtp2go.mjs</code>.
  </div>
  ${cards || '<p>No pending non-overlapping targets left.</p>'}
</body>
</html>`

  fs.writeFileSync(OUT_HTML, html, 'utf8')
  console.log(JSON.stringify({ outHtml: OUT_HTML, remaining_clean: queue.length, excluded_total: skip.size }, null, 2))
}

main()
