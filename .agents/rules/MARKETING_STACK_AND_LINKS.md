# Unified Free vs. Paid Marketing Stack, Namecheap DNS & Links (AIDP / MBMB / HRI)

## 1. Domain & DNS Configuration (Namecheap)
All domains are managed in **Namecheap**. For any primary or secondary cold-sending domain (`getaidynamic.pro`, `mbmbpartners.com`, `tryhotelrateintel.com`), configure **Namecheap -> Domain List -> Manage -> Advanced DNS** (`Namecheap BasicDNS`, omit root domain from `Host`):
- **MX:** `Host=send`, `Value=<Resend SES target>`, `Priority=10`
- **SPF TXT:** `Host=send`, `Value=v=spf1 include:amazonses.com ~all`
- **DKIM TXT/CNAME:** `Host=<selector>._domainkey`, `Value=<Resend key>`
- **DMARC TXT:** `Host=_dmarc`, `Value=v=DMARC1; p=none; rua=mailto:jasmel@aidynamic.pro;`
- Reference: https://resend.com/docs/dashboard/domains/namecheap

## 2. `$0/mo` Free Stack (Antigravity + Local Apps + Free Tiers)
- **Antigravity IDE & Agents:** Campaigns, SEO/AEO audits, browser automation, repo deploys, lead harvesting.
- **Local Ollama LLM (`localhost:11434`):** Already installed at `ollama.exe` (31.8 GB RAM / RTX 3050 4GB). Pull `ollama pull qwen2.5:3b` (fast 4GB VRAM) or `ollama pull qwen2.5:7b` for `$0` unlimited bilingual copy, audit scoring, and outreach personalization.
- **Free Lead Harvesters (`$0`):**
  - AIDP: `node scripts/harvest-miami-b2b-leads.mjs` (CMS NPI v2.1 -> 209 leads) -> https://npiregistry.cms.hhs.gov/api/
  - MBMB: `node scripts/harvest-mbmb-leads.mjs` (CMS NPI v2.1 + Nominatim -> 371 clinics + 10 law firms)
  - HRI: `python run.py collect` (Xotelo + hotel websites -> 49 Miami hotels)
- **Resend Free Tier:** `3,000 emails/mo` (`$0`) — https://resend.com/signup
- **Telegram Bot (`@BotFather`):** `$0/mo` instant founder mobile alerts — https://t.me/BotFather
- **Google Business Profile & Search Console:** `$0` local SEO + reviews — https://business.google.com/ & https://search.google.com/search-console
- **Vercel Hosting + Supabase Free Tier:** `$0/mo` — https://vercel.com/dashboard & https://supabase.com/dashboard

## 3. Optional Paid Upgrades (For Scale)
- **Namecheap Secondary Sending Domains:** `~$10–$14/yr` each — https://www.namecheap.com/domains/registration/
- **Reply Inbox on Secondary Domain (Zoho Mail Lite / Google Workspace):** `~$1–$7/mo` — https://www.zoho.com/mail/zohomail-pricing.html
- **Twilio (305/786 SMS + Voice + WhatsApp):** `$1.15/mo` number + `~$0.0083/SMS` + `$15–$25` A2P 10DLC — https://console.twilio.com/
- **Vapi.ai / Bland.ai (Outbound AI Voice):** `~$10–$30` starter credit — https://dashboard.vapi.ai/ & https://app.bland.ai/
- **Instantly.ai (Scale Cold Sequences):** `$37/mo` (wired in `api/email-campaign.js`) — https://app.instantly.ai/
- **Buffer Paid / Docker + Postiz (`$0` if Docker Desktop installed):** https://publish.buffer.com/ & https://github.com/gitroomhq/postiz-app
- **Stripe Checkout:** `2.9% + $0.30` per charge (`$0/mo` fixed) — https://dashboard.stripe.com/

## 4. Pending Inputs Needed From Founder
1. Secondary Namecheap domain(s) + Resend DNS verification + `RESEND_API_KEY` / `INSTANTLY_API_KEY` / `BUFFER_API_TOKEN` in Vercel & `.env.local`.
2. **Google Business Profile review links:** AI Dynamic Pro (`https://g.page/r/CfKIXrT-8wKyECE/review`), MBMB (`https://g.page/r/CZqLBwVDebFbEBM/review`). *(Pending: HotelRateIntel).*
3. `TELEGRAM_BOT_TOKEN` + `TELEGRAM_CHAT_ID` and (when ready for live SMS/Voice) `TWILIO_*` / `VAPI_API_KEY`.
4. Dedicated LinkedIn/Instagram pages for **HotelRateIntel** (or confirm Postiz/Buffer channel connection).
