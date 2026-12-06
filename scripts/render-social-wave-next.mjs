#!/usr/bin/env node
/**
 * Renders:
 * 1) Two new VisionOS Obsidian & Champagne-Gold slides (vision_slide_08.png, vision_slide_09.png)
 *    matching the exact visual architecture of vision_slide_01..07.png.
 * 2) Clean high-res recreation of the original white/navy/cyan workflow infographic post
 *    (original_workflow_audit.png, 1080x1080) with clean typography and corrected copy.
 */
import fs from 'node:fs'
import path from 'node:path'
import { execFileSync } from 'node:child_process'
import { fileURLToPath } from 'node:url'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const ROOT = path.resolve(__dirname, '..')
const OUT_DIR = path.resolve(ROOT, 'public/social/vision-deck')
const ORIG_DIR = path.resolve(ROOT, 'public/social')
const ARTIFACT_DIR =
  'C:/Users/jasme/.gemini/antigravity/brain/27484f43-9086-42f6-97e8-7b5227184c22'
const CHROME_PATH = 'C:/Program Files/Google/Chrome/Application/chrome.exe'

for (const d of [OUT_DIR, ORIG_DIR]) {
  if (!fs.existsSync(d)) fs.mkdirSync(d, { recursive: true })
}

function toDataUri(relPath) {
  const fullPath = path.resolve(ROOT, relPath)
  const ext = path.extname(fullPath).toLowerCase()
  const mime = ext === '.png' ? 'image/png' : 'image/jpeg'
  return `data:${mime};base64,${fs.readFileSync(fullPath).toString('base64')}`
}

const BG_AGENTIC_WEB = toDataUri('public/miami-ai-neural-cube.jpg')
const BG_WORKFLOW_AUTO = toDataUri('public/images/projects/consulting-boardroom.jpg')

const AI_LOGO_SVG = (size = 84) => `
<svg width="${size}" height="${size}" viewBox="0 0 100 100" fill="none" xmlns="http://www.w3.org/2000/svg">
  <defs>
    <linearGradient id="goldGrad" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#f7e7ce" />
      <stop offset="45%" stop-color="#c9a96e" />
      <stop offset="100%" stop-color="#9a7b3e" />
    </linearGradient>
    <linearGradient id="goldGradLight" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#ffffff" />
      <stop offset="100%" stop-color="#f7e7ce" />
    </linearGradient>
  </defs>
  <path d="M50 5 L93.3 30 V80 L50 95 L6.7 80 V30 Z" stroke="url(#goldGrad)" stroke-width="3.2" fill="rgba(201, 169, 110, 0.14)" />
  <path d="M50 18 L50 40 M33 31 L50 40 L67 31" stroke="url(#goldGrad)" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" fill="none" />
  <circle cx="50" cy="18" r="3.8" fill="url(#goldGradLight)" />
  <circle cx="33" cy="31" r="3.2" fill="url(#goldGradLight)" />
  <circle cx="67" cy="31" r="3.2" fill="url(#goldGradLight)" />
  <circle cx="50" cy="40" r="3.8" fill="url(#goldGrad)" />
  <text x="50" y="73" text-anchor="middle" fill="url(#goldGrad)" font-size="25" font-weight="800" font-family="Georgia, 'Playfair Display', serif" letter-spacing="2">AI</text>
  <circle cx="20" cy="52" r="2" fill="rgba(247, 231, 206, 0.75)" />
  <circle cx="80" cy="52" r="2" fill="rgba(247, 231, 206, 0.75)" />
  <circle cx="50" cy="87" r="2" fill="rgba(247, 231, 206, 0.75)" />
</svg>`

const NEW_VISION_SLIDES = [
  {
    file: 'vision_slide_08.png',
    step: 5,
    index: '07',
    bgUri: BG_AGENTIC_WEB,
    bgSize: 'auto 152%',
    bgPos: '50% 44%',
    bgFilter: 'brightness(0.96) contrast(1.08) saturate(1.18)',
    sector: 'AGENTIC WEBSITES & AI SEARCH ENGINE AEO',
    metric: '5–10 DAY LAUNCH • GOOGLE MAPS, CHATGPT & GEMINI READY',
    title: 'Self-Selling Websites',
    desc: '8.2 seconds is all a visitor spends on a static brochure site before bouncing. We build custom apps and agentic websites in 5 to 10 days—wired with bilingual voice and Direct Connect so buyers book immediately.',
    pills: ['5–10 DAY CUSTOM BUILD', 'CHATGPT & GOOGLE AEO', 'DIRECT CONNECT HUB'],
  },
  {
    file: 'vision_slide_09.png',
    step: 6,
    index: '08',
    bgUri: BG_WORKFLOW_AUTO,
    bgSize: 'auto 152%',
    bgPos: '46% 44%',
    bgFilter: 'brightness(0.96) contrast(1.08) saturate(1.16)',
    sector: 'WORKFLOW AUTOMATION & CRM PIPELINE',
    metric: '$999+/MO SAVINGS GUARANTEE • TRAINED UNTIL GOLD',
    title: 'Zero Manual Copy-Paste',
    desc: 'If your team spends 2+ hours a day copying leads across WhatsApp, email, and spreadsheets, you are burning payroll. We wire your intake, quotes, and calendar in 48 hours and train your staff until it runs cold.',
    pills: ['48-HOUR PROTOTYPE', 'CRM & WHATSAPP SYNC', '$497 STAFF BOOTCAMP'],
  },
]

function buildVisionSlideHtml(slide) {
  const barsHtml = [1, 2, 3, 4, 5, 6]
    .map((b) => {
      const active = b === slide.step
      const done = b < slide.step
      const bg = active
        ? '#f7e7ce'
        : done
        ? 'rgba(247, 231, 206, 0.65)'
        : 'rgba(255, 255, 255, 0.25)'
      return `<div style="width:68px;height:5px;border-radius:99px;background:${bg};box-shadow:${
        active ? '0 0 14px rgba(247,231,206,0.95)' : 'none'
      };"></div>`
    })
    .join('')

  return `<!DOCTYPE html>
<html>
<head>
<meta charset="utf-8" />
<style>
  * { box-sizing: border-box; margin: 0; padding: 0; }
  body {
    width: 1080px;
    height: 1920px;
    overflow: hidden;
    font-family: Inter, 'Segoe UI', -apple-system, BlinkMacSystemFont, sans-serif;
    background: #0d111e;
    position: relative;
  }
  .bg {
    position: absolute;
    inset: 0;
    background-image: url('${slide.bgUri}');
    background-size: ${slide.bgSize};
    background-position: ${slide.bgPos};
    background-repeat: no-repeat;
    filter: ${slide.bgFilter};
  }
  .vignette {
    position: absolute;
    inset: 0;
    background: linear-gradient(180deg, rgba(10,13,24,0.42) 0%, rgba(10,13,24,0.12) 45%, rgba(10,13,24,0.48) 100%);
  }
  .brand-header {
    position: absolute;
    top: 88px;
    left: 76px;
    right: 76px;
    display: flex;
    align-items: center;
    justify-content: space-between;
    padding: 18px 30px;
    border-radius: 22px;
    background: rgba(14, 17, 29, 0.54);
    backdrop-filter: blur(16px) saturate(140%);
    border: 1.5px solid rgba(247, 231, 206, 0.58);
    box-shadow: 0 18px 50px rgba(0, 0, 0, 0.45);
    z-index: 12;
  }
  .brand-left {
    display: flex;
    align-items: center;
    gap: 18px;
  }
  .brand-wordmark {
    font-family: Georgia, 'Playfair Display', serif;
    font-size: 34px;
    font-weight: 700;
    color: #ffffff;
    letter-spacing: -0.5px;
    text-shadow: 0 2px 10px rgba(0,0,0,0.75);
  }
  .brand-wordmark span {
    color: #f7e7ce;
  }
  .brand-tag {
    font-size: 14px;
    font-weight: 700;
    letter-spacing: 3px;
    color: #f7e7ce;
    margin-top: 2px;
  }
  .brand-badge {
    padding: 10px 20px;
    border-radius: 99px;
    background: rgba(201, 169, 110, 0.28);
    border: 1.5px solid rgba(247, 231, 206, 0.75);
    font-size: 15px;
    font-weight: 700;
    letter-spacing: 2.5px;
    color: #ffffff;
  }
  .hook {
    position: absolute;
    top: 244px;
    left: 76px;
    right: 76px;
    padding: 20px 28px;
    border-radius: 22px;
    background: rgba(12, 15, 26, 0.46);
    backdrop-filter: blur(12px) saturate(135%);
    border: 1px solid rgba(255, 255, 255, 0.24);
    text-align: center;
    z-index: 10;
  }
  .hook-line-1 {
    font-family: Georgia, 'Playfair Display', serif;
    font-size: 48px;
    font-weight: 700;
    color: #ffffff;
    line-height: 1.14;
    letter-spacing: -0.5px;
    text-shadow: 0 4px 18px rgba(0,0,0,0.85);
  }
  .hook-line-2 {
    font-family: Georgia, 'Playfair Display', serif;
    font-size: 42px;
    font-style: italic;
    font-weight: 400;
    color: #f7e7ce;
    line-height: 1.2;
    margin-top: 6px;
    text-shadow: 0 4px 18px rgba(0,0,0,0.85);
  }
  .glass-card {
    position: absolute;
    top: 438px;
    left: 76px;
    width: 928px;
    height: 970px;
    border-radius: 36px;
    background: linear-gradient(145deg, rgba(18, 22, 36, 0.56) 0%, rgba(12, 15, 26, 0.62) 100%);
    backdrop-filter: blur(18px) saturate(145%);
    border: 2px solid rgba(247, 231, 206, 0.68);
    box-shadow: 0 36px 90px rgba(0,0,0,0.55), inset 0 1px 1px rgba(255,255,255,0.35);
    padding: 44px 64px 56px 64px;
    display: flex;
    flex-direction: column;
    z-index: 10;
  }
  .bars {
    display: flex;
    align-items: center;
    justify-content: center;
    gap: 16px;
    margin-bottom: 42px;
  }
  .footer {
    position: absolute;
    bottom: 60px;
    left: 76px;
    right: 76px;
    padding: 16px 28px;
    border-radius: 18px;
    background: rgba(12, 15, 26, 0.56);
    backdrop-filter: blur(14px) saturate(140%);
    border: 1.5px solid rgba(247, 231, 206, 0.48);
    display: flex;
    align-items: center;
    justify-content: center;
    gap: 16px;
    font-size: 21px;
    font-weight: 700;
    color: #ffffff;
    letter-spacing: 3px;
    z-index: 10;
  }
</style>
</head>
<body>
  <div class="bg"></div>
  <div class="vignette"></div>

  <div class="brand-header">
    <div class="brand-left">
      ${AI_LOGO_SVG(68)}
      <div>
        <div class="brand-wordmark">AI Dynamic<span>.PRO</span></div>
        <div class="brand-tag">AI DEVELOPERS &bull; CUSTOM APPS &bull; STAFF TRAINING</div>
      </div>
    </div>
    <div class="brand-badge">MIAMI &bull; EN / ES</div>
  </div>

  <div class="hook">
    <div class="hook-line-1">We Build Custom AI In Your Business</div>
    <div class="hook-line-2">&amp; Train Your Staff So 1 Employee = 5</div>
  </div>

  <div class="glass-card">
    <div class="bars">${barsHtml}</div>
    <div style="display:flex;align-items:flex-start;justify-content:space-between;padding-bottom:30px;margin-bottom:36px;border-bottom:1px solid rgba(255,255,255,0.22);">
      <div>
        <div style="font-size:20px;font-weight:700;letter-spacing:3px;color:#f7e7ce;margin-bottom:12px;text-shadow:0 2px 10px rgba(0,0,0,0.75);">
          ${slide.sector}
        </div>
        <div style="font-size:19px;font-weight:700;letter-spacing:1.6px;color:#67e8f9;text-shadow:0 2px 10px rgba(0,0,0,0.75);">
          ${slide.metric}
        </div>
      </div>
      <div style="font-family:Georgia, 'Playfair Display', serif;font-size:106px;font-weight:300;color:#f7e7ce;line-height:0.82;letter-spacing:-3px;text-shadow:0 4px 18px rgba(0,0,0,0.75);">
        ${slide.index}
      </div>
    </div>

    <div style="font-family:Georgia, 'Playfair Display', serif;font-size:60px;font-weight:700;color:#ffffff;letter-spacing:-1px;line-height:1.1;margin-bottom:30px;text-shadow:0 4px 20px rgba(0,0,0,0.85);">
      ${slide.title}
    </div>

    <div style="font-size:35px;font-weight:500;color:#ffffff;line-height:1.45;margin-bottom:46px;text-shadow:0 2px 14px rgba(0,0,0,0.85);">
      ${slide.desc}
    </div>

    <div style="margin-top:auto;">
      <div style="font-size:18px;font-weight:700;letter-spacing:3.2px;color:#f7e7ce;margin-bottom:20px;text-shadow:0 2px 10px rgba(0,0,0,0.75);">
        DEPLOYED INSIDE YOUR COMPANY &bull; HABLAMOS ESPA&Ntilde;OL
      </div>
      <div style="display:flex;flex-wrap:wrap;align-items:center;gap:14px;">
        <div style="padding:14px 24px;border-radius:12px;background:rgba(12,15,26,0.62);border:1.5px solid rgba(255,255,255,0.38);font-size:21px;font-weight:700;letter-spacing:1.5px;color:#ffffff;">
          ${slide.pills[0]}
        </div>
        <span style="font-size:26px;font-weight:700;color:#f7e7ce;">/</span>
        <div style="padding:14px 24px;border-radius:12px;background:rgba(12,15,26,0.62);border:1.5px solid rgba(255,255,255,0.38);font-size:21px;font-weight:700;letter-spacing:1.5px;color:#ffffff;">
          ${slide.pills[1]}
        </div>
      </div>
      <div style="display:flex;align-items:center;gap:14px;margin-top:16px;">
        <span style="font-size:26px;font-weight:700;color:#f7e7ce;padding-left:4px;">/</span>
        <div style="padding:14px 26px;border-radius:12px;background:rgba(201,169,110,0.28);border:1.5px solid rgba(247,231,206,0.85);font-size:21px;font-weight:700;letter-spacing:1.5px;color:#ffffff;">
          ${slide.pills[2]}
        </div>
      </div>
    </div>
  </div>

  <div class="footer">
    ${AI_LOGO_SVG(38)}
    <span>AI DYNAMIC PRO &nbsp;|&nbsp; AIDYNAMIC.PRO/BOOKING &nbsp;|&nbsp; MIAMI, FL</span>
  </div>
</body>
</html>`
}

function buildOriginalStyleWorkflowHtml() {
  return `<!DOCTYPE html>
<html>
<head>
<meta charset="utf-8" />
<style>
  * { box-sizing: border-box; margin: 0; padding: 0; }
  body {
    width: 1080px;
    height: 1080px;
    overflow: hidden;
    background: radial-gradient(circle at 50% 42%, #ffffff 0%, #f8fafc 68%, #eef2f7 100%);
    font-family: 'Segoe UI', Inter, -apple-system, BlinkMacSystemFont, sans-serif;
    color: #0e223d;
    position: relative;
    display: flex;
    flex-direction: column;
    align-items: center;
    padding: 58px 56px 52px 56px;
  }
  .badge {
    position: absolute;
    top: 26px;
    right: 30px;
    width: 172px;
    height: 172px;
    border-radius: 50%;
    background: radial-gradient(circle at 32% 28%, #ff8547 0%, #f9571c 78%, #ea4810 100%);
    color: #ffffff;
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    text-align: center;
    transform: rotate(10deg);
    box-shadow: 0 18px 40px rgba(249, 87, 28, 0.28), inset 0 2px 6px rgba(255, 255, 255, 0.35);
    z-index: 20;
  }
  .badge-price {
    font-size: 48px;
    font-weight: 900;
    line-height: 1;
    letter-spacing: -1.5px;
    margin-bottom: 3px;
  }
  .badge-label {
    font-size: 18px;
    font-weight: 800;
    line-height: 1.14;
    letter-spacing: 0.7px;
    text-transform: uppercase;
  }
  .brand-header {
    text-align: center;
    margin-top: 4px;
    margin-bottom: 12px;
  }
  .brand-title {
    font-size: 76px;
    line-height: 1;
    letter-spacing: -2px;
    color: #0e223d;
  }
  .brand-title .bold { font-weight: 900; }
  .brand-title .light { font-weight: 400; letter-spacing: -1px; }
  .brand-sub {
    margin-top: 8px;
    font-size: 27px;
    font-weight: 800;
    letter-spacing: 2.2px;
    color: #102642;
    text-transform: uppercase;
  }
  .diagram-wrap {
    width: 960px;
    height: 550px;
    display: flex;
    align-items: center;
    justify-content: center;
    margin-top: 2px;
  }
  .footer-block {
    margin-top: auto;
    text-align: center;
    display: flex;
    flex-direction: column;
    align-items: center;
    width: 100%;
  }
  .footer-title {
    font-size: 39px;
    font-weight: 900;
    letter-spacing: -0.3px;
    color: #0e223d;
    text-transform: uppercase;
    line-height: 1.12;
    white-space: nowrap;
  }
  .footer-services {
    margin-top: 10px;
    font-size: 22px;
    font-weight: 800;
    letter-spacing: 1.4px;
    color: #102642;
    text-transform: uppercase;
  }
  .contact-pill {
    margin-top: 24px;
    display: inline-flex;
    align-items: center;
    gap: 26px;
    background: #0e223d;
    color: #ffffff;
    padding: 16px 40px;
    border-radius: 999px;
    box-shadow: 0 14px 32px rgba(14, 34, 61, 0.22);
    font-size: 30px;
    font-weight: 800;
    letter-spacing: 0.6px;
  }
  .phone-group {
    display: inline-flex;
    align-items: center;
    gap: 14px;
  }
  .phone-circle {
    width: 42px;
    height: 42px;
    border-radius: 50%;
    background: #ffffff;
    display: flex;
    align-items: center;
    justify-content: center;
  }
</style>
</head>
<body>
  <div class="badge">
    <div class="badge-price">$99</div>
    <div class="badge-label">Discount<br/>Audit<br/>Special</div>
  </div>

  <div class="brand-header">
    <div class="brand-title"><span class="bold">AIDYNAMIC</span><span class="light">PRO</span></div>
    <div class="brand-sub">TAILORED AI SOLUTIONS</div>
  </div>

  <div class="diagram-wrap">
    <svg width="960" height="550" viewBox="0 0 960 550" fill="none" xmlns="http://www.w3.org/2000/svg">
      <!-- Top horizontal trunk from Workflow Audit to ROI -->
      <path d="M 162 246 V 134 Q 162 114 182 114 H 566" stroke="#0e223d" stroke-width="5.5" stroke-linecap="round" stroke-linejoin="round"/>
      <path d="M 552 100 L 570 114 L 552 128" stroke="#0e223d" stroke-width="5.5" stroke-linecap="round" stroke-linejoin="round"/>

      <!-- Branch down from trunk to Custom AI App box -->
      <path d="M 426 114 V 216" stroke="#0e223d" stroke-width="5.5" stroke-linecap="round"/>
      <path d="M 412 202 L 426 220 L 440 202" stroke="#0e223d" stroke-width="5.5" stroke-linecap="round" stroke-linejoin="round"/>

      <!-- ROI Chart Block (Top Right) -->
      <g transform="translate(595, 22)">
        <!-- Grid / Axis -->
        <path d="M 0 188 H 242" stroke="#0e223d" stroke-width="5" stroke-linecap="round"/>
        <!-- Label -->
        <text x="20" y="54" fill="#0e223d" font-size="44" font-weight="800" font-family="Segoe UI, Inter, sans-serif">ROI</text>
        <!-- Bars -->
        <rect x="20" y="138" width="28" height="50" rx="3" stroke="#18a8d8" stroke-width="4" fill="#ffffff"/>
        <rect x="64" y="114" width="28" height="74" rx="3" stroke="#18a8d8" stroke-width="4" fill="#e6f7fc"/>
        <rect x="108" y="90" width="28" height="98" rx="3" stroke="#18a8d8" stroke-width="4" fill="#ffffff"/>
        <rect x="152" y="64" width="28" height="124" rx="3" stroke="#18a8d8" stroke-width="4" fill="#e6f7fc"/>
        <rect x="196" y="42" width="28" height="146" rx="3" stroke="#18a8d8" stroke-width="4" fill="#ffffff"/>
        <!-- Upward trend line with arrow -->
        <path d="M 8 154 L 78 96 L 116 112 L 222 10" stroke="#0e223d" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/>
        <path d="M 192 8 L 226 6 L 220 40" stroke="#0e223d" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/>
      </g>

      <!-- Node 1: Workflow Audit (Magnifying Glass) -->
      <g transform="translate(80, 248)">
        <circle cx="80" cy="68" r="52" stroke="#0e223d" stroke-width="8" fill="#ffffff"/>
        <circle cx="80" cy="68" r="38" stroke="#18a8d8" stroke-width="5" fill="#f0fbff"/>
        <path d="M 60 54 A 24 24 0 0 1 94 48" stroke="#18a8d8" stroke-width="4.5" stroke-linecap="round"/>
        <path d="M 118 106 L 154 142" stroke="#0e223d" stroke-width="11" stroke-linecap="round"/>
        <path d="M 122 110 L 146 134" stroke="#18a8d8" stroke-width="4" stroke-linecap="round"/>
        <line x1="0" y1="168" x2="178" y2="168" stroke="#0e223d" stroke-width="4" stroke-linecap="round"/>
        <text x="89" y="206" text-anchor="middle" fill="#0e223d" font-size="25" font-weight="800">Workflow</text>
        <text x="89" y="236" text-anchor="middle" fill="#0e223d" font-size="25" font-weight="800">Audit</text>
      </g>

      <!-- Arrow 1 -> 2 -->
      <path d="M 272 316 H 340" stroke="#0e223d" stroke-width="5.5" stroke-linecap="round"/>
      <path d="M 326 302 L 344 316 L 326 330" stroke="#0e223d" stroke-width="5.5" stroke-linecap="round" stroke-linejoin="round"/>

      <!-- Node 2: Custom AI App & Voice Receptionist (Browser + Gears) -->
      <g transform="translate(360, 240)">
        <rect x="0" y="0" width="176" height="140" rx="12" stroke="#0e223d" stroke-width="6.5" fill="#ffffff"/>
        <line x1="0" y1="30" x2="176" y2="30" stroke="#0e223d" stroke-width="5"/>
        <circle cx="20" cy="15" r="4" fill="#0e223d"/>
        <circle cx="34" cy="15" r="4" fill="#0e223d"/>
        <circle cx="48" cy="15" r="4" fill="#0e223d"/>
        <!-- Data lines inside window -->
        <line x1="108" y1="54" x2="154" y2="54" stroke="#18a8d8" stroke-width="5" stroke-linecap="round"/>
        <line x1="108" y1="70" x2="146" y2="70" stroke="#18a8d8" stroke-width="5" stroke-linecap="round"/>
        <line x1="126" y1="86" x2="154" y2="86" stroke="#18a8d8" stroke-width="5" stroke-linecap="round"/>
        <!-- Big Gear Left -->
        <g transform="translate(56, 76)">
          <circle cx="0" cy="0" r="24" stroke="#18a8d8" stroke-width="6" fill="#ffffff"/>
          <circle cx="0" cy="0" r="9" stroke="#18a8d8" stroke-width="5" fill="#e6f7fc"/>
          <path d="M0 -31 V-24 M0 24 V31 M-31 0 H-24 M24 0 H31 M-22 -22 L-17 -17 M17 17 L22 22 M-22 22 L-17 17 M17 -17 L22 -22" stroke="#18a8d8" stroke-width="6" stroke-linecap="round"/>
        </g>
        <!-- Small Gear Right -->
        <g transform="translate(110, 108)">
          <circle cx="0" cy="0" r="16" stroke="#18a8d8" stroke-width="5" fill="#ffffff"/>
          <circle cx="0" cy="0" r="6" stroke="#18a8d8" stroke-width="4" fill="#e6f7fc"/>
          <path d="M0 -21 V-16 M0 16 V21 M-21 0 H-16 M16 0 H21 M-15 -15 L-11 -11 M11 11 L15 15 M-15 15 L-11 11 M11 -11 L15 -15" stroke="#18a8d8" stroke-width="5" stroke-linecap="round"/>
        </g>
        <line x1="-18" y1="176" x2="194" y2="176" stroke="#0e223d" stroke-width="4" stroke-linecap="round"/>
        <text x="88" y="214" text-anchor="middle" fill="#0e223d" font-size="25" font-weight="800">Custom AI App</text>
        <text x="88" y="244" text-anchor="middle" fill="#0e223d" font-size="25" font-weight="800">&amp; Voice Receptionist</text>
      </g>

      <!-- Arrow 2 -> 3 -->
      <path d="M 556 316 H 620" stroke="#0e223d" stroke-width="5.5" stroke-linecap="round"/>
      <path d="M 606 302 L 624 316 L 606 330" stroke="#0e223d" stroke-width="5.5" stroke-linecap="round" stroke-linejoin="round"/>

      <!-- Vertical arrow from Node 3 up to ROI Chart -->
      <path d="M 730 286 V 230" stroke="#0e223d" stroke-width="5.5" stroke-linecap="round"/>
      <path d="M 716 244 L 730 226 L 744 244" stroke="#0e223d" stroke-width="5.5" stroke-linecap="round" stroke-linejoin="round"/>

      <!-- Node 3: Corporate Staff Training (Team of 3) -->
      <g transform="translate(640, 290)">
        <!-- Left Person -->
        <circle cx="34" cy="28" r="17" stroke="#0e223d" stroke-width="5.5" fill="#ffffff"/>
        <path d="M 6 94 V 74 Q 6 54 34 54 Q 50 54 56 62" stroke="#0e223d" stroke-width="5.5" fill="#ffffff" stroke-linecap="round"/>
        <!-- Right Person -->
        <circle cx="146" cy="28" r="17" stroke="#0e223d" stroke-width="5.5" fill="#ffffff"/>
        <path d="M 174 94 V 74 Q 174 54 146 54 Q 130 54 124 62" stroke="#0e223d" stroke-width="5.5" fill="#ffffff" stroke-linecap="round"/>
        <!-- Center Executive -->
        <circle cx="90" cy="22" r="21" stroke="#0e223d" stroke-width="6" fill="#ffffff"/>
        <path d="M 48 104 V 78 Q 48 52 90 52 Q 132 52 132 78 V 104 Z" stroke="#0e223d" stroke-width="6" fill="#ffffff" stroke-linejoin="round"/>
        <path d="M 90 52 L 82 76 L 90 96 L 98 76 Z" fill="#18a8d8"/>
        <line x1="0" y1="126" x2="180" y2="126" stroke="#0e223d" stroke-width="4" stroke-linecap="round"/>
        <text x="90" y="164" text-anchor="middle" fill="#0e223d" font-size="25" font-weight="800">Corporate</text>
        <text x="90" y="194" text-anchor="middle" fill="#0e223d" font-size="25" font-weight="800">Staff Training</text>
      </g>
    </svg>
  </div>

  <div class="footer-block">
    <div class="footer-title">AI CONSULTING &amp; CUSTOM APP SOLUTIONS</div>
    <div class="footer-services">WORKFLOW AUDITS &bull; BESPOKE AUTOMATION &bull; STAFF TRAINING</div>
    <div class="contact-pill">
      <div class="phone-group">
        <div class="phone-circle">
          <svg width="24" height="24" viewBox="0 0 24 24" fill="#0e223d" xmlns="http://www.w3.org/2000/svg">
            <path d="M6.62 10.79a15.05 15.05 0 0 0 6.59 6.59l2.2-2.2a1 1 0 0 1 1.01-.24c1.12.37 2.33.57 3.58.57a1 1 0 0 1 1 1V20a1 1 0 0 1-1 1C10.61 21 3 13.39 3 4a1 1 0 0 1 1-1h3.5a1 1 0 0 1 1 1c0 1.25.2 2.46.57 3.58a1 1 0 0 1-.25 1.01l-2.2 2.2z"/>
          </svg>
        </div>
        <span>786-643-2099</span>
      </div>
      <span>WWW.AIDYNAMIC.PRO</span>
    </div>
  </div>
</body>
</html>`
}

function renderHtmlToPng(htmlContent, outPath, width, height) {
  const tmpHtml = `${outPath}.tmp.html`
  fs.writeFileSync(tmpHtml, htmlContent, 'utf8')
  execFileSync(CHROME_PATH, [
    '--headless=new',
    '--disable-gpu',
    '--hide-scrollbars',
    `--window-size=${width},${height}`,
    `--screenshot=${outPath}`,
    `file:///${tmpHtml.replace(/\\/g, '/')}`,
  ])
  fs.unlinkSync(tmpHtml)
}

for (const slide of NEW_VISION_SLIDES) {
  const outPath = path.join(OUT_DIR, slide.file)
  renderHtmlToPng(buildVisionSlideHtml(slide), outPath, 1080, 1920)
  fs.copyFileSync(outPath, path.join(ARTIFACT_DIR, slide.file))
  console.log(`Rendered Current-Style Slide: ${outPath}`)
}

const origOutPath = path.join(OUT_DIR, 'original_workflow_audit.png')
renderHtmlToPng(buildOriginalStyleWorkflowHtml(), origOutPath, 1080, 1080)
fs.copyFileSync(origOutPath, path.join(ARTIFACT_DIR, 'original_workflow_audit.png'))
console.log(`Rendered Original-Style Graphic: ${origOutPath}`)
