# AI Dynamic Pro — Marketing Director Launch & Advertising Readiness

**Last Audited:** 2026-12-08  
**Repo:** `C:\Users\jasme\ai-dynamics-v2-gitrepo` (`main`)  
**Live Domain:** `https://www.aidynamic.pro/`  
**Apex Ecosystem Role:** Parent automation & custom AI engineering studio receiving cross-vertical traffic from **MBMB**, **HotelRateIntel**, and **305business.llc**.

---

## 1. Mission, Target Population & Offer

- **Mission:** Build, deploy, and scale custom AI receptionists, multi-channel workflow automation, and full-stack software systems that turn missed calls, slow manual operations, and fragmented data into measurable revenue for SMBs and mid-market operators.
- **Target Population:**
  1. **Miami / US Local Service & Multi-Location SMBs** (clinics, legal/accounting offices, hospitality groups, home services, B2B agencies) losing leads from slow response times.
  2. **Founders & Operators From Ecosystem Sister Brands** needing custom AI agents, revenue dashboards, or full web apps beyond off-the-shelf templates.
- **Monetization & Client-to-Cash / Demo / Contact Funnel:**
  - **Self-Serve Offer Checkout (`/offer` -> `api/checkout.js`):** Paid packages with instant **Stripe Checkout** once `STRIPE_SECRET_KEY` is added to Vercel. Currently falls back cleanly (`mode: 'booking_fallback'`) to priority booking (`/booking`) while saving the lead to Supabase and firing instant founder email + Telegram alert.
  - **Free 15-Min AI Consultation / Demo (`/booking`):** Live capture + Instant J-Ass Preview (`InstantJAssPreview.tsx`) + 15-min abandoned-checkout recovery email + Telegram alert + Google Review loop (`https://g.page/r/CfKIXrT-8wKyECE/review`).

---

## 2. Verified Department Status

| Area | Status | Verified Details |
| :--- | :---: | :--- |
| **Website & Funnel** | READY | `https://www.aidynamic.pro/` live, bilingual (`EN`/`ES`), `/offer`, `/booking`, Instant J-Ass Preview, and cross-ecosystem links verified. |
| **DNS & Email Deliverability** | READY (100%) | `aidynamic.pro` verified via live DNS lookup: ImprovMX MX (`mx1/mx2.improvmx.com`), SPF, `_dmarc`, `send.aidynamic.pro` MX/SPF (`amazonses.com`), and `resend._domainkey` DKIM. |
| **Social Automation (Buffer)** | LIVE & SCHEDULED | `https://www.aidynamic.pro/api/social-publish` returns `200 OK {"connected":true}` (`shadowjas@gmail.com`). Active channels: `AI Dynamics` Google Business Profile (posts scheduled Dec 8, 10, 15), `Jasmel Acosta` LinkedIn, and `@aidynamicspro` Instagram (**Muse owns Instagram posting**). |
| **Ad Tracking & Conversion API** | PARTIAL | GA4 `G-M1RHKRVS9M` live; Meta Pixel + CAPI code built in `src/lib/analytics.ts` and `api/checkout.js`, awaiting `VITE_META_PIXEL_ID` and `META_CAPI_ACCESS_TOKEN` in Vercel. |
| **Checkout & Booking Backend** | READY (CALENDAR LIVE) | `api/checkout.js` saves leads to Supabase, fires Telegram + Resend alerts, and falls back cleanly to `/booking`. **Google Calendar OAuth IS LIVE** (`/api/availability` returns `200 OK` with live slots). Needs `STRIPE_SECRET_KEY` + `STRIPE_WEBHOOK_SECRET` for instant card collection. |
| **Outbound Lead Engine** | READY LOCALLY | **209+ Miami B2B leads** harvested; **Ollama `qwen2.5:3b`** ready locally on PC. Dedicated outreach domain `getaidynamic.pro` is **not yet registered** (empty DNS). |

> **Copy Guardrail:** Never reference WatchFacts, Curated Luxury (CL), or Unitec USA in AI Dynamic Pro marketing copy.

---

## 3. Remaining User-Only Actions (Prioritized)

1. **Enable Instant Stripe Card Payments** — Add `STRIPE_SECRET_KEY` and `STRIPE_WEBHOOK_SECRET` in Vercel (plus optional `STRIPE_PRICE_*` overrides):
   - https://dashboard.stripe.com/apikeys
   - https://vercel.com/pablos-projects-0f79dff2/ai-dynamics-v2/settings/environment-variables
2. **Enable Meta Ads Pixel + Conversions API (CAPI)** — Create/select Pixel and CAPI token in Meta Events Manager, then set `VITE_META_PIXEL_ID` and `META_CAPI_ACCESS_TOKEN` in Vercel and redeploy:
   - https://business.facebook.com/events_manager2/
3. **Optional Dedicated Cold-Outreach Domain** — Register `getaidynamic.pro` on Namecheap to protect primary `aidynamic.pro` sender reputation when scaling outbound volume:
   - https://www.namecheap.com/domains/registration/results/?domain=getaidynamic.pro


---

## 4. Coordinated Portfolio Sync (`2026-12-26T20:59Z`) — Do Not Duplicate Work

> **Single Source of Truth for Agents / Chats / Codex / MUSE:** Read this section before launching crawls, outreach, or DNS/email edits.

### What AI Dynamics (`aidynamic.pro`) Now Owns & Has Live
- **Canonical Brand:** `AI Dynamics` (`21` production systems) · Sender: `jasmel@aidynamic.pro` · Contact link: `https://www.aidynamic.pro/connect` (`200 OK`) · Phone/SMS: `(786) 643-2099`.
- **Resend Account 1 Health (Live Dec 26):** `64/65` delivered, **`1` bounced (`1.54%`)**, `0` complaints. Self-test `01a2adf0-8976-7021-b0cd-21cf4d8df6e8` **`delivered`** Dec 25 `16:02Z`.
- **Scripts Added / Hardened (Committed, `data/` stays gitignored):**
  - `scripts/monitor-and-scrub-emails.mjs` — live Resend telemetry + bounce/spam/no-MX/system-role scrubber (`24` suppressed).
  - `scripts/crawl-smart-smb.mjs` — `811` local South Florida SMBs (`140` MX-verified, `756` phones) spanning **computers/IT, cars/auto repair/wash, trades/contractors, locksmiths, cleaning, salons/optical/fitness, accounting/insurance, law, real estate, dental/medspa** + website signals (`36` chat/AI widgets, `42` Spanish flag, `66` form-only).
  - `scripts/build-20-campaigns.mjs` — **20 distinct, human, Gmail-style plain-text campaigns** (cost reduction, automation/speed, building custom apps with AI, AI security/safety check, natural Call/Text CTA + `/connect` link, English-default unless explicitly Spanish-primary). **`131` clean uncontacted local SMBs** (`68` personal/direct emails, `124` with phone, **`0` guard failures**).
  - `scripts/send-outreach-resend.mjs`, `scripts/send-followup-resend.mjs` — **per-domain `3.0%` bounce breaker + account-wide complaint halt**, 28–62s jitter, 1/domain/wave, `OUTREACH_HOLD.lock` check. Removed `3` old hotel rows (`Setai`, `Miami Sun`, `Diplomat`) from AIDP sequence state so hotels stay solely with **HotelRateIntel**.
  - `scripts/send-outreach-smtp2go.mjs` & `scripts/personalize-aidp-outreach.mjs` — hardened with `deliverability-guard.mjs` + hold lock + cross-brand MBMB filter.
  - `scripts/portfolio-monitor.py` + `scripts/run-portfolio-monitor.cmd` — read-only 4-brand live monitor (`aidynamic.pro`, `medicalbillingmb.com`, `hotelrateintel.com`, `cedexx.net`).
- **Windows Scheduled Tasks (Live Dec 26):**
  - `\AIDP_Wave1_Mon_Dec28` — **`Ready`** (`12/28/2026 9:30 AM ET`, runs `run-aidp-wave-safe.cmd`: auto-scrubs first, then sends `15` clean human emails).
  - `\Portfolio_4Brand_Monitor` — **`Ready`** (`Daily 8:00 AM ET`, read-only zero sends).
  - `\AIDP_Daily_Followup_Resend` — **`Disabled`** (keep off until Wave 1 clean).

### Cross-Brand Lanes (DO NOT DOUBLE-EMAIL)
- **Hotels / Resorts / Inns** -> **HotelRateIntel** (`hotelrateintel.com`) ONLY (`\HotelRateIntel_Campaign_Wave` is `Ready` `12/27 8:30 AM`; overnight Telnyx calls `Disabled`; `3` Dec 24 bounces suppressed in Cloud Postgres + local `hri.db`).
- **Medical/Dental RCM & PI/Med-Mal Chronologies** -> **MBMB** (`medicalbillingmb.com`) ONLY (`24` fresh MBMB-only leads ready, domain-deduped against AIDP, `0.0%` bounce rate).
- **50-State Telehealth** -> **CEDEXX** (`cedexx.net`, inbound/admin-only; `_dmarc.cedexx.net` still points to dead closed Brevo — pending Namecheap login).
- **Never use Brevo** (closed/banned).

### Pending for AI Dynamics
- Monitor Wave 1 execution **Mon Dec 28 9:30 AM ET** (target `< 2%` bounce, `0` complaints) before enabling `\AIDP_Daily_Followup_Resend`.
- Stripe Checkout keys & Meta Pixel/CAPI env vars in Vercel (optional paid ads).
- Optional dedicated outreach domain (`getaidynamic.pro`).
