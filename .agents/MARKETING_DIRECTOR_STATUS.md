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
| **Checkout & Booking Backend** | READY (FALLBACK ACTIVE) | `api/checkout.js` saves leads to Supabase, fires Telegram + Resend alerts, and falls back cleanly to `/booking`. Needs `STRIPE_SECRET_KEY` + `STRIPE_WEBHOOK_SECRET` for instant card collection, plus Google OAuth vars for Calendar sync. |
| **Outbound Lead Engine** | READY LOCALLY | **209+ Miami B2B leads** harvested; **Ollama `qwen2.5:3b`** ready locally on PC. Dedicated outreach domain `getaidynamic.pro` is **not yet registered** (empty DNS). |

> **Copy Guardrail:** Never reference WatchFacts, Curated Luxury (CL), or Unitec USA in AI Dynamic Pro marketing copy.

---

## 3. Remaining User-Only Actions (Prioritized)

1. **Enable Instant Stripe Card Payments** — Add `STRIPE_SECRET_KEY` and `STRIPE_WEBHOOK_SECRET` in Vercel (plus optional `STRIPE_PRICE_*` overrides):
   - https://dashboard.stripe.com/apikeys
   - https://vercel.com/pablos-projects-0f79dff2/ai-dynamics-v2/settings/environment-variables
2. **Enable Meta Ads Pixel + Conversions API (CAPI)** — Create/select Pixel and CAPI token in Meta Events Manager, then set `VITE_META_PIXEL_ID` and `META_CAPI_ACCESS_TOKEN` in Vercel and redeploy:
   - https://business.facebook.com/events_manager2/
3. **Optional Google Calendar Direct Slot Sync** — Add `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`, and `GOOGLE_REFRESH_TOKEN` in Vercel:
   - https://console.cloud.google.com/apis/credentials
4. **Optional Dedicated Cold-Outreach Domain** — Register `getaidynamic.pro` on Namecheap to protect primary `aidynamic.pro` sender reputation when scaling outbound volume:
   - https://www.namecheap.com/domains/registration/results/?domain=getaidynamic.pro
