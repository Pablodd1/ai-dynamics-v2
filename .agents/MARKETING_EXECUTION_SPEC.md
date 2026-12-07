# AI Dynamic Pro — Independent Marketing & Client Acquisition Execution Spec

> **Handoff Context:** Created so a dedicated agent chat inside `C:\Users\jasme\ai-dynamics-v2-gitrepo` can execute independently with zero lost context from the cross-portfolio marketing strategy session.

---

## 1. Verified Baseline (Already Built & Live on `https://www.aidynamic.pro`)

* **Core Stack & Funnel:** Vite + React SPA with 53 prerendered SEO HTML routes (`scripts/prerender-routes.mjs`), 4-tier offer architecture (`$99` Audit + 48h Prototype w/ `$999/mo` savings guarantee, `$497` Staff Bootcamp, `$997`/`$297mo` JAss, `$4,900+` Enterprise), LATAM SaaS (`/latam`), `ViralReferralBox.tsx`, `ROICalculator.tsx`, `LiveCallSimulator.tsx`, and the new [InstantJAssPreview.tsx](file:///C:/Users/jasme/ai-dynamics-v2-gitrepo/src/components/InstantJAssPreview.tsx) on `/`.
* **3-Way Ecosystem Links (Live):** [ecosystem.ts](file:///C:/Users/jasme/ai-dynamics-v2-gitrepo/src/data/ecosystem.ts), [ecosystem.json](file:///C:/Users/jasme/ai-dynamics-v2-gitrepo/public/ecosystem.json), [EcosystemWidget.tsx](file:///C:/Users/jasme/ai-dynamics-v2-gitrepo/src/components/EcosystemWidget.tsx), [index.html](file:///C:/Users/jasme/ai-dynamics-v2-gitrepo/index.html), and [llms.txt](file:///C:/Users/jasme/ai-dynamics-v2-gitrepo/public/llms.txt) connect **AI Dynamic Pro**, **Medical Billing Miami Beach (`medicalbillingmb.com`)**, and **HotelRateIntel (`hotelrateintel.com`)**.
* **Email, Booking & Social APIs Already Coded:**
  * `api/_directConnectEmail.js`, `api/contact.js`, `api/booking.js`, `api/lead.js`: Powered by **Resend**, Supabase `aidynamic_leads`, Telegram alerts (`_telegramNotify.js`), and CAN-SPAM address `401 69th St, Miami Beach, FL 33141`.
  * `api/email-campaign.js`: 4-segment YC cold email engine + **Instantly API v2** integration (`INSTANTLY_API_KEY`).
  * `api/social-publish.js`: Direct **Buffer GraphQL** integration for LinkedIn (`6af1e68862b70b94b0d12e71`) and Google Business Profile (`6af1e6aa62b70b94b0d12fb2`), Org `6af1e3f0aede2cd4287eac43`. *(Remember `.agent/rules/marketing-roles.md`: **Muse** handles `@aidynamicspro` Instagram posting.)*
* **Vercel Production Env Vars Verified Present:** `RESEND_API_KEY`, `TELEGRAM_BOT_TOKEN`, `TELEGRAM_CHAT_ID`, `BUFFER_API_TOKEN`, `BREVO_API_KEY`, `XAI_API_KEY`, `OPENAI_API_KEY`, `VITE_SUPABASE_URL`, `VITE_SUPABASE_ANON_KEY`, `VITE_DEEPSEEK_API_KEY`.
* **Missing / Needed From User:** Local `.env.local` pull (`vercel env pull .env.local`) for local scripts, `GOOGLE_CLIENT_ID` / `GOOGLE_CLIENT_SECRET` / `GOOGLE_REFRESH_TOKEN` (for auto-creating Google Meet links in `/api/booking`), `INSTANTLY_API_KEY` (if using Instantly), secondary Namecheap outreach domain (e.g., `getaidynamic.pro`), and AI Dynamic Pro's verified **Google Review URL**.
* **Free Lead Harvester (`$0`):** [scripts/harvest-miami-b2b-leads.mjs](file:///C:/Users/jasme/ai-dynamics-v2-gitrepo/scripts/harvest-miami-b2b-leads.mjs) already pulled **209 verified Miami-Dade/Broward B2B leads** (100% with phone numbers) into gitignored `data/leads/miami-b2b-leads-harvested.csv`.

---

## 2. Target Population & Psychology

* **Audience:** Time-poor **CEOs, Founders, Clinic Owners, Managing Partners, Real Estate Brokers, and Contractors** in Miami & LATAM.
* **Psychology:** Loss Aversion (`$3,420+/mo` payroll drain), Precision Bias (specific `$99` Audit -> 48h working prototype), and Risk Reversal (`$999+/mo` guaranteed savings or `$0`).
* **Sister Proof Leverage:** Use **MBMB** (healthcare/legal RCM) and **HotelRateIntel** (hospitality parity & concierge AI) as *live revenue-generating proof* of AI Dynamic Pro's engineering—without letting any vertical overshadow AI Dynamic Pro's core custom-AI offer.

---

## 3. Brainstormed Features & Next Execution Specs (Build in This Repo)

### Spec 1: Convert `InstantJAssPreview` Visitors Straight Into Bookings & Phone Calls
* Wire `InstantJAssPreview.tsx` industry selection + company name straight into `/booking?company=...&industry=...` so prospects don't re-type anything.
* Add optional 1-click **"Call Me With JAss Demo"** trigger via `/connect?mode=call` (or Twilio/Vapi webhook when active).

### Spec 2: Scale Local `$0` Lead Harvesting & Email Enrichment (`scripts/harvest-miami-b2b-leads.mjs`)
* Add **Florida Sunbiz Official Bulk Data / Miami Chamber / Website Email Scraper** pass (`curl` / Playwright / `fetch` on each business's website homepage + `/contact` page) to turn phone-only leads into MX-verified email + owner-name records.
* Add a local **Ollama (`http://localhost:11434`, `qwen2.5:3b` or `qwen2.5:7b`)** personalizer script (`scripts/personalize-aidp-outreach.mjs`) that writes custom first lines for each vertical (`Medical`, `Legal`, `Hospitality`, `Real Estate`, `Construction`) and outputs ready-to-send batches for **Resend** (from Namecheap secondary domain `getaidynamic.pro`) or **Instantly v2**.

### Spec 3: Activate Weekly Buffer LinkedIn + GBP Sync & Muse Alignment
* Verify `BUFFER_API_TOKEN` via `GET /api/social-publish` (or run `vercel env pull .env.local` and run a local scheduler script) to publish the 7-slide Vision Deck & weekly themes to LinkedIn + Google Business Profile in lockstep with **Muse** on Instagram (`MUSE_CAMPAIGN_BRIEFING.md`).
* Ensure the strict brand exclusion rule stays enforced in all copy (`never` mention WatchFacts / Curated Luxury / Unitec USA).

### Spec 4: Wire Google Calendar Meet + Google Business Profile Review Loop
* Once Jasmel adds `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`, and `GOOGLE_REFRESH_TOKEN` to Vercel, verify `/api/booking` creates real Google Meet links.
* Add AI Dynamic Pro's verified **Google Review URL** to `Footer.tsx`, `CheckoutSuccess.tsx`, and `_directConnectEmail.js` post-audit follow-ups.

---

## 4. Exact Prompt for Jasmel to Use Inside This Repo's Independent Chat

> *"Read `.agents/rules/CEO_VISION_AND_MARKETING_MEMORY.md`, `.agents/rules/MARKETING_STACK_AND_LINKS.md`, `.agent/rules/marketing-roles.md`, and `.agents/MARKETING_EXECUTION_SPEC.md`. Let's connect my Namecheap secondary domain, pull my Vercel env vars safely to `.env.local` for local scripts, test `/api/social-publish` with Buffer (keeping Muse on Instagram), enrich our 209 Miami B2B leads with website emails + Ollama personalization, wire my Google Review link & Calendar Meet keys, and launch our first outbound wave."*
