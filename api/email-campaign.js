// Serverless API Endpoint: /api/email-campaign
// Minimalistic 5-Option Mid-Email Direct Connect Hub Architecture (Brevo + GA4 UTM + /connect Fast-Action Card)

import {
  buildYcPlainColdEmail,
  buildYcPlainTextEmail,
  PROJECT_DOMAIN,
  sendTransactionalEmail,
} from './_directConnectEmail.js';

const INSTANTLY_API_BASE = 'https://api.instantly.ai/api/v2';

const INSTANTLY_SEQUENCE_DEFS = [
  {
    key: 'seg1_miami_b2b',
    campaignName: 'AI Dynamic Pro — Seg 1: Miami Business Owners & CEOs (5-Step YC Sequence)',
    openerId: 'email_1_voice_jass',
  },
  {
    key: 'seg2_medical_medspa',
    campaignName: 'AI Dynamic Pro — Seg 2: Medical, Dental & MedSpas (5-Step YC Sequence)',
    openerId: 'email_2_audit_99',
  },
  {
    key: 'seg3_contractors_gc',
    campaignName: 'AI Dynamic Pro — Seg 3: Contractors & Property Services (5-Step YC Sequence)',
    openerId: 'email_3_staff_training',
  },
  {
    key: 'seg4_legal_realestate',
    campaignName: 'AI Dynamic Pro — Seg 4: Legal & Real Estate (5-Step YC Sequence)',
    openerId: 'email_4_before_after',
  },
];

function formatInstantlyTemplateVars(raw = '') {
  return String(raw || '')
    .replace(/\{\{company\}\}/g, '{{companyName}}')
    .replace(/\{\{name\}\}/g, '{{firstName}}')
    .replace(/utm_source=brevo/g, 'utm_source=instantly');
}

function buildInstantlyStepsForOpener(openerId) {
  const stepSpecs = [
    { id: openerId, delayDays: 0 },
    { id: 'yc_followup_day4_bump1', delayDays: 3 },
    { id: 'email_5_founder_checkin', delayDays: 4 },
    { id: 'yc_followup_day9_proof2', delayDays: 3 },
    { id: 'yc_followup_day16_breakup', delayDays: 5 },
  ];

  const steps = [];
  for (const spec of stepSpecs) {
    const camp = CAMPAIGNS[spec.id];
    if (!camp) continue;
    const rawHtml = camp.buildHtml({
      name: '{{firstName}}',
      company: '{{companyName}}',
      isBrevoCampaignDraft: false,
    });
    const subject = formatInstantlyTemplateVars(camp.subject);
    const body = formatInstantlyTemplateVars(rawHtml);
    steps.push({
      type: 'email',
      delay: spec.delayDays,
      delay_unit: 'days',
      pre_delay: 0,
      pre_delay_unit: 'days',
      variants: [
        {
          subject,
          body,
          v_disabled: false,
        },
      ],
    });
  }
  return steps;
}

function resolveYcRecipient({
  name = 'there',
  company = 'your company',
  defaultCompany = 'your company',
  isBrevoCampaignDraft = false,
}) {
  const firstName = isBrevoCampaignDraft
    ? '{{ contact.FIRSTNAME | default: "there" }}'
    : String(name || 'there').trim().split(/\s+/)[0] || 'there';
  const comp = isBrevoCampaignDraft
    ? `{{ contact.COMPANY | default: "${defaultCompany}" }}`
    : company && company !== 'your company'
    ? company
    : defaultCompany;
  return { firstName, comp };
}

function createYcCampaign({
  id,
  name,
  brevoLegacyName = null,
  subject,
  utmCampaign,
  segment,
  targetListIds = [36],
  dedicatedSegmentListName = null,
  rolloutScheduledAt = null,
  defaultCompany = 'your company',
  signatureUrl = `${PROJECT_DOMAIN}/offer?offer=audit_99&utm_source=brevo&utm_medium=cold_yc`,
  description,
  getLines,
}) {
  return {
    id,
    name,
    brevoLegacyName,
    subject,
    utmCampaign,
    segment,
    targetListIds,
    ...(dedicatedSegmentListName ? { dedicatedSegmentListName } : {}),
    rolloutScheduledAt,
    description,
    buildHtml: ({ name = 'there', company = defaultCompany, isBrevoCampaignDraft = false }) => {
      const { firstName, comp } = resolveYcRecipient({
        name,
        company,
        defaultCompany,
        isBrevoCampaignDraft,
      });
      const lines = getLines({ firstName, comp });
      return buildYcPlainColdEmail({
        firstName,
        ...lines,
        signatureUrl,
        utmCampaign,
        isBrevoCampaignDraft,
      });
    },
    buildText: ({ name = 'there', company = defaultCompany, isBrevoCampaignDraft = false }) => {
      const { firstName, comp } = resolveYcRecipient({
        name,
        company,
        defaultCompany,
        isBrevoCampaignDraft,
      });
      const lines = getLines({ firstName, comp });
      return buildYcPlainTextEmail({
        firstName,
        ...lines,
        signatureUrl,
        utmCampaign,
      });
    },
  };
}

const CAMPAIGNS = {
  email_1_voice_jass: createYcCampaign({
    id: 'email_1_voice_jass',
    name: 'YC B2B Seg 1 — Miami Business Owners & CEOs (1:1 Plain Cold Email)',
    brevoLegacyName: '[Direct Connect Hub] Segment 1 — South Florida Business Owners & CEOs (5-Option Direct Connect Hub)',
    subject: 'missed calls at {{company}}',
    utmCampaign: 'yc_seg1_ceo_owners',
    segment: 'ceo_owners',
    targetListIds: [36],
    rolloutScheduledAt: '2026-11-12T10:15:00-05:00',
    defaultCompany: 'your business',
    description: 'YC 1:1 cold email for South Florida CEOs & owners (missed-call recovery + Free Call or $99 HQ visit with 48h prototype).',
    getLines: ({ comp }) => ({
      hookLine: `Saw ${comp} in Miami and noticed how fast local callers hang up when phones hit voicemail at lunch or after 5:30pm.`,
      plainPitchAndProof: `I am an AI engineer in Brickell. We build custom bilingual voice and workflow agents in 48 hours, with 21 live systems cutting $999+/mo in manual admin across Miami firms.`,
      valueLine: `We can start with a free 15-minute scheduled call, or come directly to ${comp}'s headquarters for $99 and ship a working 48-hour prototype (100% refunded if it does not prove $999+/mo saved).`,
      easyAsk: `Want to grab a free 15-minute call this week or have us stop by ${comp} for the $99 prototype audit?`,
    }),
  }),

  email_2_audit_99: createYcCampaign({
    id: 'email_2_audit_99',
    name: 'YC B2B Seg 2 — Medical, Dental & MedSpas (1:1 Plain Cold Email)',
    brevoLegacyName: '[Direct Connect Hub] Segment 2 — Medical Clinics, Dental Practices & MedSpas (5-Option Direct Connect Hub)',
    subject: 'after-hours patients at {{company}}',
    utmCampaign: 'yc_seg2_medical_dental',
    segment: 'medical_dental',
    targetListIds: [37],
    dedicatedSegmentListName: 'AI Dynamic Pro — Medical & MedSpa',
    rolloutScheduledAt: '2026-12-01T11:15:00-05:00',
    defaultCompany: 'your practice',
    description: 'YC 1:1 cold email for Miami clinics, dental practices & MedSpas (Ring-1 EN/ES scheduling + charting/claims proof + Free Call or $99 HQ visit).',
    getLines: ({ comp }) => ({
      hookLine: `Noticed ${comp} serves Miami patients where 38% of lunch and after-5pm new-patient calls book elsewhere if they hit voicemail.`,
      plainPitchAndProof: `We build Ring-1 English and Spanish AI receptionists and pre-claim scrubbers here in Brickell, already running in local clinical workflows to cut evening charting and front-desk hold times.`,
      valueLine: `Start with a free 15-minute scheduled call, or have us come to ${comp}'s headquarters for $99 to test your call/billing flow against our 20 failure cases and build a live 48-hour prototype ($0 if it does not prove $999+/mo saved).`,
      easyAsk: `Open to a free 15-minute call or a $99 on-site visit at ${comp}?`,
    }),
  }),

  email_3_staff_training: createYcCampaign({
    id: 'email_3_staff_training',
    name: 'YC B2B Seg 3 — Contractors & Property Services (1:1 Plain Cold Email)',
    brevoLegacyName: '[Direct Connect Hub] Segment 3 — Contractors, Construction & Property Services (5-Option Direct Connect Hub)',
    subject: 'job quotes at {{company}}',
    utmCampaign: 'yc_seg3_contractors_gc',
    segment: 'contractors_gc',
    targetListIds: [31],
    rolloutScheduledAt: '2026-11-17T10:15:00-05:00',
    defaultCompany: 'your company',
    description: 'YC 1:1 cold email for South Florida contractors & trades (field call pickup + smartphone photo-to-quote proof + Free Call or $99 HQ visit).',
    getLines: ({ comp }) => ({
      hookLine: `Saw ${comp}'s work in South Florida. Most crews I meet lose good bids when jobsite calls go unanswered for an hour or estimates take days.`,
      plainPitchAndProof: `I am a Brickell AI developer building 24/7 English and Spanish call and WhatsApp coordinators plus smartphone photo-to-quote tools for local trades.`,
      valueLine: `Start with a free 15-minute scheduled call, or have me visit ${comp}'s headquarters for $99 to build a working 48-hour prototype around your exact intake and quote flow ($0 if it does not save $999+/mo).`,
      easyAsk: `Want to book a free 15-minute call or have us come by ${comp} for $99?`,
    }),
  }),

  email_4_before_after: createYcCampaign({
    id: 'email_4_before_after',
    name: 'YC B2B Seg 4 — Law Firms, Real Estate & Title (1:1 Plain Cold Email)',
    brevoLegacyName: '[Direct Connect Hub] Segment 4 — Law Firms, Real Estate Brokerages & Title (5-Option Direct Connect Hub)',
    subject: '7pm leads at {{company}}',
    utmCampaign: 'yc_seg4_legal_realestate',
    segment: 'legal_realestate',
    targetListIds: [38],
    dedicatedSegmentListName: 'AI Dynamic Pro — Legal & Real Estate',
    rolloutScheduledAt: '2026-12-03T10:30:00-05:00',
    defaultCompany: 'your firm',
    description: 'Step 1 (Legal/RE): 3-second EN/ES intake + private contract screening + Free 15-Min Call or $99 Headquarters Visit.',
    getLines: ({ comp }) => ({
      hookLine: `78% of South Florida legal inquiries and property buyers sign with whoever answers first, especially after 6pm.`,
      plainPitchAndProof: `At AI Dynamic Pro in Brickell, we build 3-second bilingual intake agents (phone, WhatsApp, IG) and private-cloud contract screeners that save paralegals and coordinators 15+ hours a week.`,
      valueLine: `Start with a free 15-minute scheduled call, or we come directly to ${comp}'s headquarters for $99, audit your intake workflow, and deliver a live 48-hour prototype (100% refunded if it does not prove $999+/mo saved).`,
      easyAsk: `Worth booking a quick 15-minute call, or having us come to ${comp}'s office for $99?`,
    }),
  }),

  yc_followup_day4_bump1: createYcCampaign({
    id: 'yc_followup_day4_bump1',
    name: 'YC Follow-Up Day 4 (+3d) — Short Context Bump #1',
    subject: 're: missed calls and intake at {{company}}',
    utmCampaign: 'yc_seq_day4_bump1',
    segment: 'followup_day4',
    targetListIds: [36, 37, 38, 31],
    rolloutScheduledAt: '2026-12-05T10:15:00-05:00',
    defaultCompany: 'your business',
    description: 'Continuation #2 (All AI Dynamic Pro Lists): Picks up from Step 1 — no software lock-in, Free 15-min Call or $99 Headquarters Visit + 48h prototype.',
    getLines: ({ comp }) => ({
      hookLine: `Following up on my earlier note about missed after-hours calls and manual admin at ${comp}. One quick thing I forgot to mention:`,
      plainPitchAndProof: `You do not need to buy software or sit through a generic pitch. We build a working English and Spanish voice or intake prototype around ${comp}'s exact workflow in 48 hours before you ever commit to anything.`,
      valueLine: `We can map it on a free 15-minute scheduled call, or I will come directly to ${comp}'s headquarters for $99 and build the live prototype on the spot ($0 if it does not save $999+/mo).`,
      easyAsk: `Which works better for ${comp}: a free 15-minute call or our $99 visit to your headquarters?`,
    }),
  }),

  email_5_founder_checkin: createYcCampaign({
    id: 'email_5_founder_checkin',
    name: 'YC B2B Seg 5 — On-Site Staff AI Bootcamp ($497 Team Multiplier)',
    brevoLegacyName: '[Direct Connect Hub] Segment 5 — On-Site Staff AI Bootcamp ($497 Workforce Multiplier · Direct Connect Hub)',
    subject: 'following up: training your team at {{company}}',
    utmCampaign: 'yc_seg5_staff_bootcamp',
    segment: 'staff_bootcamp',
    targetListIds: [36, 37, 38, 31],
    rolloutScheduledAt: '2026-12-08T10:15:00-05:00',
    defaultCompany: 'your company',
    signatureUrl: `${PROJECT_DOMAIN}/offer?offer=audit_99&utm_source=brevo&utm_medium=cold_yc`,
    description: 'Continuation #3 (All AI Dynamic Pro Lists): Connects prototype to on-site headquarters adoption ($99 HQ Visit / Free Call -> $497 Half-Day Staff Bootcamp).',
    getLines: ({ comp }) => ({
      hookLine: `Continuing from my notes on automating ${comp}'s calls and paperwork: buying AI tools fails when nobody visits your office to wire them into your staff's daily routine.`,
      plainPitchAndProof: `My engineering team comes directly to ${comp}'s headquarters to build custom workflows and train up to 15 employees hands-on (English and Spanish, $497 half-day bootcamp) so 1 trained coordinator handles the output of 5.`,
      valueLine: `Before committing to training, you can always start with a free 15-minute scheduled call or our $99 headquarters visit with a working 48-hour prototype ($999+/mo savings guarantee or $0).`,
      easyAsk: `Want to book a free 15-minute call to see what we can automate inside ${comp}, or schedule us for $99 at your headquarters?`,
    }),
  }),

  yc_followup_day9_proof2: createYcCampaign({
    id: 'yc_followup_day9_proof2',
    name: 'YC Follow-Up Day 9 (+5d) — New Proof Point Bump #2',
    subject: 'live proof for {{company}} (+ 20 tests we run)',
    utmCampaign: 'yc_seq_day9_proof2',
    segment: 'followup_day9',
    targetListIds: [36, 37, 38, 31],
    rolloutScheduledAt: '2026-12-11T10:15:00-05:00',
    defaultCompany: 'your business',
    signatureUrl: `${PROJECT_DOMAIN}/services/ai-audit?utm_source=brevo&utm_medium=cold_yc`,
    description: 'Continuation #4 (All AI Dynamic Pro Lists): Concrete proof point — Ring-1 bilingual voice on existing number + 20-case Human-in-the-Loop test standard.',
    getLines: ({ comp }) => ({
      hookLine: `Quick proof point to follow up on my earlier notes for ${comp}, instead of just checking in:`,
      plainPitchAndProof: `Across 21 live systems we built in healthcare, legal, and trades, our bilingual AI voice engine answers on Ring 1 using your existing business number, and we publish the exact 20 real failure cases we test AI against before a team trusts it.`,
      valueLine: `You can test our live line right now at (786) 643-2099, book a free 15-minute scheduled call, or have us come to ${comp}'s headquarters for $99 to audit your workflow and build a 48-hour prototype ($0 if it does not prove $999+/mo saved).`,
      easyAsk: `Want a free 15-minute walkthrough for ${comp}, or should we come by your headquarters for the $99 audit?`,
    }),
  }),

  yc_followup_day16_breakup: createYcCampaign({
    id: 'yc_followup_day16_breakup',
    name: 'YC Follow-Up Day 16 (+7d) — Polite Breakup Note',
    subject: 'last note for {{company}}',
    utmCampaign: 'yc_seq_day16_breakup',
    segment: 'followup_day16',
    targetListIds: [36, 37, 38, 31],
    rolloutScheduledAt: '2026-12-16T10:15:00-05:00',
    defaultCompany: 'your business',
    description: 'Continuation #5 (All AI Dynamic Pro Lists): Respectful final close leaving Free 15-Min Call and $99 Headquarters Visit open.',
    getLines: ({ comp }) => ({
      hookLine: `I have sent a few notes on capturing missed calls, automating billing/intake admin, and training staff at ${comp}. I will not keep crowding your inbox, so this is my last follow-up.`,
      plainPitchAndProof: `Whenever ${comp} wants to cut admin overhead without a long software contract, both doors stay open: a free 15-minute scheduled call, or a $99 visit to your headquarters with a live 48-hour prototype ($999+/mo documented savings guarantee or $0).`,
      valueLine: ``,
      easyAsk: `Wishing you and the ${comp} team a strong finish to the year. Just reply or pick a time below if timing ever lines up.`,
    }),
  }),

  yc_investor_grant_pitch: createYcCampaign({
    id: 'yc_investor_grant_pitch',
    name: 'YC Template 01 — Investor & Grant Outreach (Traction-First Pitch)',
    subject: 'ai dynamic pro - 21 live systems',
    utmCampaign: 'yc_01_investor_grant',
    segment: 'investors_grants',
    targetListIds: [36],
    rolloutScheduledAt: null,
    defaultCompany: 'your fund',
    signatureUrl: `${PROJECT_DOMAIN}/resume?utm_source=brevo&utm_medium=cold_yc`,
    description: 'YC Traction-First Pitch for Miami / LATAM angels, accelerators, and seed partners.',
    getLines: ({ comp }) => ({
      hookLine: `Reaching out because ${comp} backs applied AI founders building revenue-generating vertical software across the Americas.`,
      plainPitchAndProof: `AI Dynamic Pro builds bilingual (EN/ES) voice receptionists, clinical/legal workflow automation, and human-in-the-loop quality audits across 21 production systems in Miami and LATAM.`,
      valueLine: `Clients recover $999+/mo in missed calls and manual admin via a $99 headquarters audit and 48-hour custom prototype.`,
      easyAsk: `Open to a 10-minute intro or reviewing our proof history at aidynamic.pro/resume?`,
    }),
  }),

  yc_partnership_mutual_win: createYcCampaign({
    id: 'yc_partnership_mutual_win',
    name: 'YC Template 03 — Strategic Partnership (Mutual-Win Hook)',
    subject: 'ai dynamic pro x {{company}}',
    utmCampaign: 'yc_03_partnership',
    segment: 'partnerships',
    targetListIds: [36],
    rolloutScheduledAt: null,
    defaultCompany: 'your agency',
    signatureUrl: `${PROJECT_DOMAIN}/offer?offer=audit_99&utm_source=brevo&utm_medium=cold_yc`,
    description: 'Mutual-Win Hook for Miami CPAs, IT MSPs, marketing agencies, and commercial brokers.',
    getLines: ({ comp }) => ({
      hookLine: `Saw how ${comp} helps South Florida businesses grow and noticed your clients likely ask how to stop losing leads after hours.`,
      plainPitchAndProof: `We build turnkey 48-hour bilingual AI voice and WhatsApp receptionists in Brickell without competing with any of ${comp}'s core services.`,
      valueLine: `Partners earn a 20% recurring referral share or gift clients a free 15-minute call / $99 headquarters prototype audit.`,
      easyAsk: `Worth a quick 15-minute scheduled call this week to see if a referral fit makes sense?`,
    }),
  }),

  yc_press_data_story: createYcCampaign({
    id: 'yc_press_data_story',
    name: 'YC Template 04 — Press & Podcast Pitch (Miami AI Data Story)',
    subject: 'data on miami ai adoption',
    utmCampaign: 'yc_04_press_media',
    segment: 'press_media',
    targetListIds: [36],
    rolloutScheduledAt: null,
    defaultCompany: 'your newsroom',
    signatureUrl: `${PROJECT_DOMAIN}/blog/the-jobs-ai-creates?utm_source=brevo&utm_medium=cold_yc`,
    description: 'Data-Story Angle for South Florida tech/business journalists, newsletters, and podcasts.',
    getLines: ({ comp }) => ({
      hookLine: `Read your recent coverage at ${comp} on South Florida small businesses and workforce shifts.`,
      plainPitchAndProof: `Auditing Miami clinics, law firms, and contractors, we found 38% of inbound calls during lunch or after 5pm go unanswered, while new human-in-the-loop audit roles are emerging around billing and front-desk AI.`,
      valueLine: `Happy to share our 20-case healthcare AI failure test set (published at aidynamic.pro/blog/human-in-the-loop-test-set) and our Miami field numbers.`,
      easyAsk: `Want to hop on a quick 15-minute interview or have me send our 5-bullet data brief?`,
    }),
  }),
};

// Ready-to-publish Google Business Profile ("Google Buz") Local Posts adapted for Miami & South Florida CEOs & Business Owners (EN/ES, Zero Phone Numbers in Body per Google Policy)
const GOOGLE_BUSINESS_POSTS = [
  {
    id: 'gbp_post_1_audit_offer',
    type: 'OFFER POST (CODE: SCALE99)',
    title: '$99 CEO AI Audit + Free 48-Hr Custom Prototype (Save $999+/mo or Pay $0)',
    ctaButton: 'Book Online',
    ctaUrl: 'https://www.aidynamic.pro/booking?utm_source=google_business&utm_medium=gbp_offer&utm_campaign=scale99',
    imageUrl: 'https://www.aidynamic.pro/social/vision-deck/vision_slide_06.png',
    content: `FOR MIAMI & SOUTH FLORIDA CEOS & BUSINESS OWNERS: Stop overpaying for slow manual work and missed calls.\n\nAs hands-on AI Developers & Creators, we come directly into your business, show you how to make your company faster and more profitable, build custom AI applications around your workflow in 48 hours, and stay with your staff to train them until 1 employee produces the output of 5.\n\nWHAT YOU GET FOR $99 (USE CODE SCALE99):\n01. 60-Min On-Site or Executive Department Efficiency Audit.\n02. Free 48-Hour Live Custom AI Prototype built for your exact business.\n03. $999+/Month ($12,000/yr) Savings Guarantee — or you pay $0.\n\nEN ESPAÑOL: Vamos a tu empresa en Miami y el Sur de la Florida, creamos tu prototipo de Inteligencia Artificial en 48 horas y entrenamos a tu personal paso a paso para reducir costos y multiplicar tu productividad (1 empleado = 5).`,
  },
  {
    id: 'gbp_post_2_ceo_vision',
    type: 'WHAT’S NEW — EXECUTIVE MANDATE (EN/ES)',
    title: 'Why South Florida Business Owners Choose AI Dynamic Pro: We Build Your Vision & Train Your Staff',
    ctaButton: 'Book Online',
    ctaUrl: 'https://www.aidynamic.pro/booking?utm_source=google_business&utm_medium=gbp_post&utm_campaign=ceo_vision',
    imageUrl: 'https://www.aidynamic.pro/social/vision-deck/vision_slide_03.png',
    content: `WHY SOUTH FLORIDA BUSINESS OWNERS CHOOSE AI DYNAMIC PRO — We Don't Just Sell Software. We Build Your Vision & Train Your Team.\n\nEvery week a business owner waits to automate, manual payroll and slow 47-minute lead replies quietly cost $3,420+ per department.\n\nWhether you run a Medical Clinic, Law Firm, Real Estate Brokerage, Construction/Service Company, or Retail Brand, our AI Developers come to your business to:\n01. BUILD CUSTOM AI APPS & AUTOMATION: From 24/7 Bilingual (English/Spanish) AI Phone & WhatsApp Receptionists (JAss — $997 turnkey) to automated quoting, billing, and custom web apps.\n02. CUT PAYROLL WASTE IMMEDIATELY: Eliminate repetitive data entry, missed after-hours calls, and slow follow-ups.\n03. TRAIN YOUR STAFF ON-SITE ($497 Bootcamp): We stay with your team and teach them how to use every tool daily so 1 trained employee performs like 5.\n\nClick Book Below to claim your $99 Audit + Free 48-Hour Prototype.`,
  },
  {
    id: 'gbp_post_3_medical_dental',
    type: 'WHAT’S NEW — MEDICAL, DENTAL & MEDSPAS',
    title: 'For Medical Clinics, Dental Practices & MedSpas in Miami: Cut Admin & Billing Costs by 45%',
    ctaButton: 'Learn More',
    ctaUrl: 'https://www.aidynamic.pro/projects?utm_source=google_business&utm_medium=gbp_post&utm_campaign=medical_dental',
    imageUrl: 'https://www.aidynamic.pro/social/vision-deck/vision_slide_01.png',
    content: `FOR MEDICAL CLINICS, DENTAL PRACTICES & MEDSPAS IN MIAMI — Cut Front-Desk & Billing Overhead by 45%.\n\nDoctors and clinic owners should not spend evenings finishing charts or losing revenue to preventable insurance claim denials and missed patient calls.\n\nWe come into your clinic, build custom healthcare AI around your practice, and train your front-desk and billing staff step-by-step:\n01. 24/7 Bilingual (EN/ES) Patient Scheduling: Answers every call on Ring 1, verifies insurance cards via mobile photo, and books appointments automatically.\n02. Automated Clinical Notes & Billing Review: Turns patient visits into structured notes and flags billing errors before claims are sent.\n03. Hands-On Staff Training ($497 Bootcamp): Your existing receptionists and billers handle 4x the patient volume with zero burnout.\n\nEN ESPAÑOL: Automatización con IA y entrenamiento de personal para clínicas médicas, dentales y estéticas en Miami. Reserva tu Auditoría de $99 hoy.`,
  },
  {
    id: 'gbp_post_4_legal_realestate',
    type: 'WHAT’S NEW — LAW FIRMS & REAL ESTATE',
    title: 'For Law Firms, Real Estate Brokers & Property Managers: Close More Clients in Under 3 Minutes',
    ctaButton: 'Book Online',
    ctaUrl: 'https://www.aidynamic.pro/booking?utm_source=google_business&utm_medium=gbp_post&utm_campaign=legal_realestate',
    imageUrl: 'https://www.aidynamic.pro/social/vision-deck/vision_slide_04.png',
    content: `FOR LAW FIRMS, REAL ESTATE BROKERS & PROPERTY MANAGERS — Close More Retainers & Deals in Under 3 Minutes.\n\n78% of clients hire the first firm that responds. If a high-value legal inquiry or property buyer calls at 7:00 PM and hits voicemail, that deal goes to your competitor.\n\nWe engineer custom private AI systems for South Florida law firms, title companies, and real estate teams:\n01. 24/7 Bilingual (English/Spanish) Client Intake: Qualifies cases and buyers in under 3 seconds across phone, SMS, WhatsApp, and Instagram, and books consultations directly into your calendar.\n02. Instant Private Contract & Lease Review: Screens 100+ page agreements, inspection deadlines, and escrow contingencies in seconds inside your own secure private cloud.\n03. On-Site Team Training: We teach your paralegals, agents, and coordinators how to save 15+ hours every week.\n\nClick Book Below to schedule your $99 60-Min Department Efficiency Audit.`,
  },
  {
    id: 'gbp_post_5_contractors_retail',
    type: 'WHAT’S NEW — CONTRACTORS, SERVICES & RETAIL',
    title: 'For Contractors, Home Services, Logistics & Retail: Custom AI Apps That Turn Photos Into Instant Quotes',
    ctaButton: 'Learn More',
    ctaUrl: 'https://www.aidynamic.pro/projects?utm_source=google_business&utm_medium=gbp_post&utm_campaign=contractors_retail',
    imageUrl: 'https://www.aidynamic.pro/social/vision-deck/vision_slide_02.png',
    content: `FOR CONTRACTORS, HOME SERVICES, LOGISTICS & LUXURY RETAIL — Custom AI Apps That Turn Photos & Calls Into Instant Quotes.\n\nYour estimators and sales managers waste hours driving to unqualified jobs or manually checking inventory and property photos.\n\nAs AI Developers & Creators, we build custom applications tailored to your exact industry:\n01. Instant Photo Inspection & Quoting: Customers upload a photo or room scan from their phone, and your custom AI detects defects, estimates repair/project costs, and generates a branded PDF quote in seconds.\n02. 3D Virtual Showrooms & Property Walkthroughs: Let buyers explore spaces and inventory from their browser 24/7.\n03. Automated Dispatch & Follow-Up: JAss follows up with every unpaid estimate in English and Spanish until the job is booked.\n\nClick Learn More to see our 22 live systems or book your $99 Audit + Free 48-Hr Prototype.`,
  },
  {
    id: 'gbp_post_6_agentic_web',
    type: 'WHAT’S NEW — SELF-SELLING AI WEBSITES & APPS',
    title: 'Need a New Website or Custom App in 5 to 10 Days? Self-Selling AI Websites Built for Google & ChatGPT',
    ctaButton: 'Learn More',
    ctaUrl: 'https://www.aidynamic.pro/projects?utm_source=google_business&utm_medium=gbp_post&utm_campaign=agentic_web',
    imageUrl: 'https://www.aidynamic.pro/social/vision-deck/vision_slide_05.png',
    content: `NEED A NEW WEBSITE OR CUSTOM APP IN 5 TO 10 DAYS? We Build Self-Selling AI Websites That Rank on Google & ChatGPT.\n\nMost company websites are static brochures that visitors leave in 8 seconds. In 2026, your website must actively talk to visitors, answer their questions in English and Spanish, and book appointments automatically.\n\nWhat we build and launch for your business in 5 to 10 days:\n01. Self-Adapting AI Websites & Custom Web Apps: Tailors the message to each visitor and captures leads 24/7.\n02. Google Maps & AI Search Optimization (ChatGPT / Gemini / Perplexity): Structured so when local customers ask AI who the best company in Miami is, your business gets recommended first.\n03. Built-In Voice & Chat Assistant: Turns website traffic into confirmed calendar bookings day and night.\n\nClick Learn More or book your $99 Audit to see a live 48-hour prototype for your brand.`,
  },
  {
    id: 'gbp_post_7_staff_bootcamp',
    type: 'UPDATE POST — $497 ON-SITE STAFF BOOTCAMP (EN/ES)',
    title: '$497 On-Site Corporate AI Staff Training Bootcamp: Turn 1 Existing Employee Into 5',
    ctaButton: 'Sign Up',
    ctaUrl: 'https://www.aidynamic.pro/booking?utm_source=google_business&utm_medium=gbp_post&utm_campaign=staff_bootcamp',
    imageUrl: 'https://www.aidynamic.pro/social/vision-deck/vision_slide_07.png',
    content: `ON-SITE CORPORATE AI STAFF TRAINING BOOTCAMP ($497) — Turn 1 Existing Employee Into the Output of 5.\n\nThe #1 reason businesses fail with AI is simple: someone buys a tool, nobody trains the staff, and by Monday morning everyone goes back to slow manual work.\n\nAt AI Dynamic Pro, we stay with you inside your company until your team is fast, confident, and self-sufficient:\n01. Half-Day On-Site or Live Virtual Bootcamp ($497 flat for up to 15 staff members).\n02. Custom AI Playbooks & Daily Checklists built specifically for your receptionists, sales reps, operations managers, and executives.\n03. Immediate Productivity Multiplication: Cut 10 to 15 hours of busywork per employee every single week.\n\nEN ESPAÑOL: Entrenamiento práctico de Inteligencia Artificial para tu equipo en inglés y español ($497). Haz clic en Registrarse para reservar tu fecha.`,
  },
];

const MIAMI_GMAPS_LEADS = [
  { name: 'Brickell Dental Associates', email: 'brickelldentalassociates2@gmail.com', phone: '(305) 372-8212', company: 'Brickell Dental Associates (Brickell)', category: 'Dental Practice', offer: 'Tier 1 ($99 Audit + 48h Prototype) -> Tier 3 ($297/mo JAss)' },
  { name: 'Brickell Dentistry', email: 'brickelldentistry444@gmail.com', phone: '(305) 371-6040', company: 'Brickell Dentistry (Brickell)', category: 'Dental Practice', offer: 'Tier 1 ($99 Audit + 48h Prototype) -> Tier 3 ($297/mo JAss)' },
  { name: 'Brickell Oral Surgery', email: 'brickelloralsurgery@gmail.com', phone: '(305) 374-6644', company: 'Brickell Oral Surgery (Brickell)', category: 'Oral Surgery Clinic', offer: 'Tier 1 ($99 Audit) -> Tier 2 ($497 Staff AI Bootcamp)' },
  { name: 'Gables Dental Clinic', email: 'gablesdental@gmail.com', phone: '(305) 444-9951', company: 'Gables Dental Clinic (Coral Gables)', category: 'Dental Practice', offer: 'Tier 1 ($99 Audit + 48h Prototype) -> Tier 3 ($997 Turnkey AI)' },
  { name: 'Aloe Medspa', email: 'aloemedspa@gmail.com', phone: '(305) 520-7649', company: 'Aloe Medspa (South Miami)', category: 'Medical Spa', offer: 'Tier 1 ($99 Audit + 48h Prototype) -> Tier 3 ($297/mo JAss)' },
  { name: 'Laserholic Medspa', email: 'laserholicmedspa@gmail.com', phone: '(786) 762-9103', company: 'Laserholic Medspa (Miami)', category: 'Medical Spa', offer: 'Tier 1 ($99 Audit + 48h Prototype) -> Tier 3 ($297/mo JAss)' },
  { name: 'Liscano Clinic / Premier MedSpa', email: 'mafamcacorp@gmail.com', phone: '(786) 348-3039', company: 'Liscano Clinic / Premier MedSpa (Miami Beach)', category: 'Medical Clinic & MedSpa', offer: 'Tier 1 ($99 Audit) -> Tier 3 ($997 Turnkey Voice & CRM)' },
  { name: 'Residence Realty Inc', email: 'resrealtymiami@gmail.com', phone: '(305) 778-2252', company: 'Residence Realty Inc (Miami)', category: 'Real Estate Brokerage', offer: 'Tier 2 ($497 Staff AI Bootcamp) -> Tier 3 ($297/mo JAss)' },
  { name: 'Casabella Miami Realty Inc', email: 'casabellamiamirealty@gmail.com', phone: '(786) 542-1655', company: 'Casabella Miami Realty Inc (Miami)', category: 'Real Estate Brokerage', offer: 'Tier 2 ($497 Staff AI Bootcamp) -> Tier 3 ($297/mo JAss)' },
  { name: 'Brokers International Realty', email: 'brokergeorgedaniel@gmail.com', phone: '(786) 972-4511', company: 'Brokers International Realty (Coral Way / Brickell)', category: 'Real Estate Brokerage', offer: 'Tier 1 ($99 Audit + 48h Prototype) -> Tier 3 ($997 Turnkey AI)' },
  { name: 'Porcelanosa Florida Corp', email: 'info@porcelanosa-usa.com', phone: '(305) 715-7153', company: 'Porcelanosa Florida Corp (Doral)', category: 'Architecture & Design Showroom', offer: 'Tier 2 ($497 Staff Bootcamp) -> Tier 4 ($4,900 Enterprise AI)' },
  { name: '360 Repair Techs Inc', email: 'miguelradillo@gmail.com', phone: '(305) 720-7982', company: '360 Repair Techs Inc (Miami)', category: 'General Contractor', offer: 'Tier 1 ($99 Audit + 48h Prototype) -> Tier 3 ($297/mo JAss)' },
  { name: 'Miami Construction Brokers Inc', email: 'miamiconstructionbrokers@gmail.com', phone: '(786) 431-9231', company: 'Miami Construction Brokers Inc (Doral/Medley)', category: 'Construction & Contracting', offer: 'Tier 1 ($99 Audit) -> Tier 3 ($997 Turnkey Bidding AI)' },
  { name: 'Zamora & Associates Inc', email: 'zamoraassociates@gmail.com', phone: '(305) 273-7801', company: 'Zamora & Associates Inc (Miami)', category: 'Construction & Engineering', offer: 'Tier 1 ($99 Audit) -> Tier 2 ($497 Staff AI Bootcamp)' },
];

export default async function handler(req, res) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, api-key');

  if (req.method === 'OPTIONS') {
    return res.status(200).end();
  }

  // Prefer BREVO_API_KEY (must start with xkeysib- for Brevo v3 REST API)
  const rawBrevoKey = process.env.BREVO_API_KEY || process.env.BREVO_KEY || '';
  const rawViteBrevoKey = process.env.VITE_BREVO_API_KEY || '';
  const BREVO_API_KEY = rawBrevoKey.startsWith('xkeysib-')
    ? rawBrevoKey.trim()
    : rawViteBrevoKey.startsWith('xkeysib-')
      ? rawViteBrevoKey.trim()
      : (rawBrevoKey || rawViteBrevoKey).trim();
  const SUPABASE_URL = process.env.VITE_SUPABASE_URL || 'https://elpgqgcynmefzjxbzlwb.supabase.co';
  const SUPABASE_KEY = process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.VITE_SUPABASE_ANON_KEY || '';
  const GBP_REVIEW_URL =
    process.env.GOOGLE_BUSINESS_URL ||
    'https://www.google.com/search?q=AI+Dynamic+Pro+Miami';

  // Handle RFC 8058 one-click unsubscribe on both GET (link click) and POST (Gmail/Yahoo One-Click header)
  if ((req.method === 'GET' || req.method === 'POST') && req.query?.action === 'unsubscribe') {
    const unsubEmail = String(req.query?.email || req.body?.email || '').trim().toLowerCase();
    if (unsubEmail && unsubEmail.includes('@') && SUPABASE_KEY) {
      const sbHeaders = {
        'Content-Type': 'application/json',
        apikey: SUPABASE_KEY,
        Authorization: `Bearer ${SUPABASE_KEY}`,
      };
      const note = `Unsubscribed via one-click link (${new Date().toISOString()})`;
      const patchRes = await fetch(
        `${SUPABASE_URL}/rest/v1/aidynamic_leads?email=eq.${encodeURIComponent(unsubEmail)}`,
        {
          method: 'PATCH',
          headers: { ...sbHeaders, Prefer: 'return=representation' },
          body: JSON.stringify({ status: 'lost', notes: note }),
        }
      ).catch(() => null);
      const updated = patchRes?.ok ? await patchRes.json().catch(() => []) : [];
      if (!Array.isArray(updated) || updated.length === 0) {
        await fetch(`${SUPABASE_URL}/rest/v1/aidynamic_leads`, {
          method: 'POST',
          headers: { ...sbHeaders, Prefer: 'return=minimal' },
          body: JSON.stringify({
            name: unsubEmail.split('@')[0] || 'Subscriber',
            email: unsubEmail,
            status: 'lost',
            source: 'resend_unsubscribe',
            notes: note,
          }),
        }).catch(() => null);
      }
    }
    res.setHeader('Content-Type', 'text/html; charset=utf-8');
    return res.status(200).send(
      '<!doctype html><html><body style="font-family:Arial,sans-serif;max-width:480px;margin:60px auto;text-align:center;color:#0f172a;"><h2>You are unsubscribed</h2><p>We removed your address from future AI Dynamic Pro email updates.</p></body></html>'
    );
  }

  // GET: Return campaign metadata, GA4 config, Google Business Profile posts, or live Instantly / Brevo Audit
  if (req.method === 'GET') {
    const queryAction = req.query?.action || '';
    const instantlyKey = (process.env.INSTANTLY_API_KEY || '').trim();

    if (queryAction === 'instantly_audit') {
      if (!instantlyKey) {
        return res.status(200).json({
          success: false,
          instantlyConfigured: false,
          resendConfigured: Boolean((process.env.RESEND_API_KEY || '').trim()),
          message: 'INSTANTLY_API_KEY is not configured in Vercel environment variables yet.',
          plannedSequences: INSTANTLY_SEQUENCE_DEFS.map((d) => ({
            key: d.key,
            campaignName: d.campaignName,
            steps: buildInstantlyStepsForOpener(d.openerId).length,
          })),
        });
      }
      try {
        const iHeaders = {
          Accept: 'application/json',
          Authorization: `Bearer ${instantlyKey}`,
        };
        const [accRes, campRes] = await Promise.all([
          fetch(`${INSTANTLY_API_BASE}/accounts?limit=100`, { headers: iHeaders }).catch(() => null),
          fetch(`${INSTANTLY_API_BASE}/campaigns?limit=100`, { headers: iHeaders }).catch(() => null),
        ]);
        const accountsData = accRes && accRes.ok ? await accRes.json().catch(() => ({})) : { errorStatus: accRes?.status || null };
        const campaignsData = campRes && campRes.ok ? await campRes.json().catch(() => ({})) : { errorStatus: campRes?.status || null };
        const accountsList = Array.isArray(accountsData?.items) ? accountsData.items : Array.isArray(accountsData) ? accountsData : [];
        const campaignsList = Array.isArray(campaignsData?.items) ? campaignsData.items : Array.isArray(campaignsData) ? campaignsData : [];
        return res.status(200).json({
          success: Boolean(accRes?.ok || campRes?.ok),
          instantlyConfigured: true,
          resendConfigured: Boolean((process.env.RESEND_API_KEY || '').trim()),
          accountCount: accountsList.length,
          accounts: accountsList.map((a) => ({
            email: a.email,
            status: a.status,
            warmup_status: a.warmup_status,
            daily_limit: a.daily_limit,
          })),
          campaignCount: campaignsList.length,
          campaigns: campaignsList.map((c) => ({
            id: c.id,
            name: c.name,
            status: c.status,
          })),
        });
      } catch (err) {
        return res.status(500).json({ error: err?.message || 'Instantly audit failed' });
      }
    }

    if (queryAction === 'audit' && BREVO_API_KEY) {
      try {
        const headers = { Accept: 'application/json', 'api-key': BREVO_API_KEY };
        const inspectId = req.query?.campaignId ? Number(req.query.campaignId) : null;
        const [accountRes, listsRes, campaignsRes, sendersRes, blockedRes, domainRes, mbmbDomRes, eventsRes, allEventsRes, attrsRes, inspectRes, list38Res] = await Promise.all([
          fetch('https://api.brevo.com/v3/account', { headers }).catch(() => null),
          fetch('https://api.brevo.com/v3/contacts/lists?limit=50', { headers }).catch(() => null),
          fetch('https://api.brevo.com/v3/emailCampaigns?limit=25&statistics=globalStats', { headers }).catch(() => null),
          fetch('https://api.brevo.com/v3/senders', { headers }).catch(() => null),
          fetch('https://api.brevo.com/v3/smtp/blockedContacts?limit=50', { headers }).catch(() => null),
          fetch('https://api.brevo.com/v3/senders/domains/aidynamic.pro', { headers }).catch(() => null),
          fetch('https://api.brevo.com/v3/senders/domains/medicalbillingmb.com', { headers }).catch(() => null),
          fetch('https://api.brevo.com/v3/smtp/statistics/events?limit=15&event=softBounces', { headers }).catch(() => null),
          fetch('https://api.brevo.com/v3/smtp/statistics/events?limit=25', { headers }).catch(() => null),
          fetch('https://api.brevo.com/v3/contacts/attributes', { headers }).catch(() => null),
          inspectId ? fetch(`https://api.brevo.com/v3/emailCampaigns/${inspectId}`, { headers }).catch(() => null) : Promise.resolve(null),
          fetch('https://api.brevo.com/v3/contacts/lists/38/contacts?limit=50', { headers }).catch(() => null),
        ]);

        let account = null;
        let brevoError = null;
        if (accountRes) {
          if (accountRes.ok) {
            account = await accountRes.json();
          } else {
            brevoError = await accountRes.json().catch(() => ({ status: accountRes.status }));
          }
        }
        const listsData = listsRes && listsRes.ok ? await listsRes.json() : { lists: [] };
        const campaignsData = campaignsRes && campaignsRes.ok ? await campaignsRes.json() : { campaigns: [] };
        const sendersData = sendersRes && sendersRes.ok ? await sendersRes.json() : { senders: [] };
        const blockedData = blockedRes && blockedRes.ok ? await blockedRes.json() : { contacts: [], count: 0 };
        const domainData = domainRes ? await domainRes.json().catch(() => null) : null;
        const mbmbDomData = mbmbDomRes ? await mbmbDomRes.json().catch(() => null) : null;
        const eventsData = eventsRes ? await eventsRes.json().catch(() => null) : null;
        const allEventsData = allEventsRes ? await allEventsRes.json().catch(() => null) : null;
        const attrsData = attrsRes ? await attrsRes.json().catch(() => null) : null;
        const inspectData = inspectRes ? await inspectRes.json().catch(() => null) : null;
        const list38Data = list38Res ? await list38Res.json().catch(() => null) : null;

        const ipBlocked =
          (accountRes && accountRes.status === 401) ||
          (listsRes && listsRes.status === 401);

        return res.status(200).json({
          success: Boolean(account || (listsData.lists && listsData.lists.length > 0)),
          ipBlocked,
          brevoStatus: accountRes ? accountRes.status : null,
          brevoError,
          keyDiagnostics: {
            hasBrevoApiKey: Boolean(rawBrevoKey),
            brevoApiKeyLength: rawBrevoKey.length,
            brevoApiKeyStartsWithXkeysib: rawBrevoKey.startsWith('xkeysib-'),
            hasViteBrevoApiKey: Boolean(rawViteBrevoKey),
            viteBrevoApiKeyLength: rawViteBrevoKey.length,
            viteBrevoApiKeyStartsWithXkeysib: rawViteBrevoKey.startsWith('xkeysib-'),
            matchingEnvKeys: Object.keys(process.env).filter((k) =>
              /BREVO|BUFFER|SMTP/i.test(k)
            ),
          },
          account: account
            ? {
                email: account.email,
                companyName: account.companyName,
                plan: account.plan,
              }
            : null,
          lists: (listsData.lists || []).map((l) => ({
            id: l.id,
            name: l.name,
            totalSubscribers: l.totalSubscribers || l.uniqueSubscribers || 0,
            totalBlacklisted: l.totalBlacklisted || 0,
          })),
          externalCampaigns: (campaignsData.campaigns || []).map((c) => ({
            id: c.id,
            name: c.name,
            subject: c.subject,
            status: c.status, // 'draft' | 'sent' | 'archive' | 'queued' | 'suspended' | 'inProcess'
            scheduledAt: c.scheduledAt || null,
            listIds: c.recipients?.lists || [],
            sender: c.sender?.email || null,
            replyTo: c.replyTo || null,
            statistics: c.statistics?.globalStats || null,
          })),
          senders: (sendersData.senders || []).map((s) => ({
            id: s.id,
            name: s.name,
            email: s.email,
            active: s.active,
          })),
          blockedContactsCount: blockedData.count || (blockedData.contacts || []).length || 0,
          blockedEmails: (blockedData.contacts || []).map((c) => ({ email: c.email, reason: c.reason })),
          domainAuth: {
            aidynamic: domainData,
            mbmb: mbmbDomData,
          },
          softBounceEvents: (eventsData?.events || []).slice(0, 10),
          recentSmtpEvents: (allEventsData?.events || []).slice(0, 15).map((e) => ({
            email: e.email,
            event: e.event,
            date: e.date,
            from: e.from,
            subject: e.subject,
            reason: e.reason || null,
          })),
          contactAttributes: (attrsData?.attributes || []).map((a) => ({ name: a.name, category: a.category, type: a.type })),
          accountFull: account,
          accountRelay: account?.relay || null,
          inspectCampaign: inspectData
            ? {
                id: inspectData.id,
                name: inspectData.name,
                status: inspectData.status,
                scheduledAt: inspectData.scheduledAt,
                statistics: inspectData.statistics,
                returnBounce: inspectData.returnBounce,
              }
            : null,
          list38Contacts: (list38Data?.contacts || []).map((c) => ({
            email: c.email,
            blacklisted: c.emailBlacklisted,
            company: c.attributes?.COMPANY || null,
            firstName: c.attributes?.FIRSTNAME || null,
          })),
        });
      } catch (auditErr) {
        return res.status(200).json({
          success: false,
          error: auditErr.message || 'Audit error',
        });
      }
    }

    return res.status(200).json({
      brevoConfigured: Boolean(BREVO_API_KEY),
      ga4MeasurementId: 'G-M1RHKRVS9M',
      campaigns: Object.values(CAMPAIGNS).map(({ id, name, subject, utmCampaign, segment, targetListIds, description }) => ({
        id,
        name,
        subject,
        utmCampaign,
        segment,
        targetListIds,
        description,
        trackedBookingUrl: `https://www.aidynamic.pro/connect?mode=virtual&utm_source=brevo&utm_medium=email&utm_campaign=${utmCampaign}`,
      })),
      googleBusinessPosts: GOOGLE_BUSINESS_POSTS,
      miamiGmapsLeads: MIAMI_GMAPS_LEADS,
      googleBusinessLinks: {
        websiteUrlForGbpProfile:
          'https://www.aidynamic.pro/?utm_source=google_business&utm_medium=gbp_profile&utm_campaign=miami_local',
        bookingUrlForGbpAppointment:
          'https://www.aidynamic.pro/booking?utm_source=google_business&utm_medium=gbp_appointment&utm_campaign=miami_local',
      },
    });
  }

  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method Not Allowed' });
  }

  try {
    const {
      action = 'send', // 'send' | 'purge_blocked_contacts' | 'save_leads_to_list' | 'suspend_external_campaigns' | 'resume_external_campaigns' | 'create_sender'
      externalCampaignIds = [],
      campaignId = 'email_1_voice_jass',
      mode = 'all_brevo_contacts', // 'all_brevo_contacts' | 'test' | 'custom' | 'miami_gmaps_leads' | 'supabase_leads' | 'brevo_list'
      brevoListId = 2,
      statusFilter = 'all',
      customRecipients = [],
      customSubject = '',
      scheduledAt = '', // Optional ISO-8601 future timestamp e.g. '2026-11-03T10:15:00-05:00'
      senderEmail = 'jasmel@aidynamic.pro', // Verified Brevo sender email
      senderName = 'Jasmel Acosta',
      replyToEmail = 'jasmel@aidynamic.pro',
      leadsToSave = [],
      batchOffset = 0,
      batchLimit = 0,
      instantlyCampaignId = '',
      forceCreate = false,
    } = req.body || {};

    const INSTANTLY_API_KEY = (process.env.INSTANTLY_API_KEY || '').trim();

    if (action === 'instantly_sync_campaigns') {
      if (!INSTANTLY_API_KEY) {
        return res.status(400).json({
          error: 'INSTANTLY_API_KEY is not configured in Vercel environment variables.',
        });
      }
      const iHeaders = {
        Accept: 'application/json',
        'Content-Type': 'application/json',
        Authorization: `Bearer ${INSTANTLY_API_KEY}`,
      };
      const existingRes = await fetch(`${INSTANTLY_API_BASE}/campaigns?limit=100`, {
        headers: { Accept: 'application/json', Authorization: `Bearer ${INSTANTLY_API_KEY}` },
      }).catch(() => null);
      const existingJson = existingRes && existingRes.ok ? await existingRes.json().catch(() => ({})) : {};
      const existingItems = Array.isArray(existingJson?.items) ? existingJson.items : Array.isArray(existingJson) ? existingJson : [];

      const results = [];
      for (const def of INSTANTLY_SEQUENCE_DEFS) {
        const match = existingItems.find((c) => c?.name === def.campaignName);
        if (match && !forceCreate) {
          results.push({ key: def.key, id: match.id, name: def.name || def.campaignName, action: 'exists' });
          continue;
        }
        const steps = buildInstantlyStepsForOpener(def.openerId);
        const createRes = await fetch(`${INSTANTLY_API_BASE}/campaigns`, {
          method: 'POST',
          headers: iHeaders,
          body: JSON.stringify({
            name: def.campaignName,
            sequences: [{ steps }],
          }),
        }).catch(() => null);
        const createData = createRes ? await createRes.json().catch(() => ({})) : {};
        results.push({
          key: def.key,
          ok: Boolean(createRes?.ok),
          status: createRes?.status || null,
          id: createData?.id || null,
          name: def.campaignName,
          stepCount: steps.length,
          error: createRes?.ok ? null : createData,
        });
      }
      return res.status(200).json({ success: true, synced: results });
    }

    if (action === 'instantly_push_leads') {
      if (!INSTANTLY_API_KEY) {
        return res.status(400).json({
          error: 'INSTANTLY_API_KEY is not configured in Vercel environment variables.',
        });
      }
      const targetCampUuid = String(instantlyCampaignId || '').trim();
      const rawLeads = Array.isArray(leadsToSave) ? leadsToSave : [];
      if (!targetCampUuid || rawLeads.length === 0) {
        return res.status(400).json({
          error: 'instantlyCampaignId and non-empty leadsToSave array are required.',
        });
      }
      const formattedLeads = rawLeads
        .filter((l) => l && l.email && String(l.email).includes('@'))
        .slice(0, 1000)
        .map((l) => ({
          email: String(l.email).trim().toLowerCase(),
          first_name: String(l.firstName || l.first_name || l.name || '').trim().split(/\s+/)[0] || '',
          last_name: String(l.lastName || l.last_name || '').trim(),
          company_name: String(l.company || l.company_name || '').trim(),
          ...(l.phone ? { phone: String(l.phone).trim() } : {}),
        }));

      const pushRes = await fetch(`${INSTANTLY_API_BASE}/leads/add`, {
        method: 'POST',
        headers: {
          Accept: 'application/json',
          'Content-Type': 'application/json',
          Authorization: `Bearer ${INSTANTLY_API_KEY}`,
        },
        body: JSON.stringify({
          campaign_id: targetCampUuid,
          leads: formattedLeads,
          skip_if_in_workspace: true,
        }),
      });
      const pushData = await pushRes.json().catch(() => ({}));
      return res.status(pushRes.status).json({
        success: pushRes.ok,
        submittedCount: formattedLeads.length,
        instantlyResponse: pushData,
      });
    }

    // Resend test-send support for previewing any template even without Brevo
    if (action === 'send' && mode === 'test' && (process.env.RESEND_API_KEY || '').trim()) {
      const camp = CAMPAIGNS[campaignId] || CAMPAIGNS.email_1_voice_jass;
      const recipient = Array.isArray(customRecipients) && customRecipients[0]
        ? customRecipients[0]
        : { email: 'jasmelacosta@gmail.com', name: 'Jasmel Acosta', company: 'AI Dynamic Pro' };
      const subject = (customSubject || camp.subject)
        .replace(/\{\{company\}\}/g, recipient.company || 'your business')
        .replace(/\{\{name\}\}/g, recipient.name || 'there');
      const html = camp.buildHtml({
        name: recipient.name || 'Jasmel',
        email: recipient.email,
        company: recipient.company || 'AI Dynamic Pro',
      });
      const text = typeof camp.buildText === 'function'
        ? camp.buildText({ name: recipient.name || 'Jasmel', company: recipient.company || 'AI Dynamic Pro' })
        : '';
      const sendRes = await sendTransactionalEmail({
        fromName: senderName || 'Jasmel Acosta — AI Dynamic Pro',
        to: [recipient.email],
        replyTo: replyToEmail || 'jasmel@aidynamic.pro',
        subject: `[TEST] ${subject}`,
        html,
        text,
        tags: [camp.utmCampaign, 'template_test'],
      });
      return res.status(sendRes.ok ? 200 : 500).json({
        success: sendRes.ok,
        provider: 'resend',
        campaignId: camp.id,
        recipient: recipient.email,
        resendId: sendRes.id || null,
        error: sendRes.error || null,
      });
    }

    if (!BREVO_API_KEY) {
      return res.status(400).json({
        error: 'BREVO_API_KEY is not configured; use Resend (transactional) or Instantly actions.',
      });
    }

    // ACTION: Save extracted Miami Google Maps B2B Leads into Brevo Contact List AND Supabase `aidynamic_leads`
    if (action === 'save_leads_to_list') {
      const sourceLeads = Array.isArray(leadsToSave) && leadsToSave.length > 0 ? leadsToSave : MIAMI_GMAPS_LEADS;
      const headers = {
        Accept: 'application/json',
        'Content-Type': 'application/json',
        'api-key': BREVO_API_KEY,
      };

      let targetListId = Number(brevoListId) || 2;
      let targetListName = 'AI Dynamic Pro — Miami B2B Leads';
      try {
        const listsRes = await fetch('https://api.brevo.com/v3/contacts/lists?limit=50', { headers }).catch(() => null);
        if (listsRes && listsRes.ok) {
          const listsData = await listsRes.json();
          const existing = (listsData.lists || []).find(
            (l) => l.name && l.name.toLowerCase().includes('ai dynamic pro')
          );
          if (existing) {
            targetListId = existing.id;
            targetListName = existing.name;
          } else {
            const folderId = (listsData.lists && listsData.lists[0]?.folderId) || 1;
            const createListRes = await fetch('https://api.brevo.com/v3/contacts/lists', {
              method: 'POST',
              headers,
              body: JSON.stringify({ name: targetListName, folderId }),
            }).catch(() => null);
            if (createListRes && createListRes.ok) {
              const created = await createListRes.json().catch(() => ({}));
              if (created.id) targetListId = created.id;
            }
          }
        }
      } catch {
        // Fallback to default targetListId if list lookup fails
      }

      let brevoSavedCount = 0;
      for (const item of sourceLeads) {
        const cleanEmail = (item.email || '').trim().toLowerCase();
        if (!cleanEmail || !cleanEmail.includes('@')) continue;
        const cRes = await fetch('https://api.brevo.com/v3/contacts', {
          method: 'POST',
          headers,
          body: JSON.stringify({
            email: cleanEmail,
            attributes: {
              FIRSTNAME: item.name || item.business_name || cleanEmail.split('@')[0],
              COMPANY: item.company || item.business_name || 'Miami Business',
            },
            listIds: [targetListId],
            updateEnabled: true,
          }),
        }).catch(() => null);
        if (cRes && (cRes.ok || cRes.status === 201 || cRes.status === 204)) {
          brevoSavedCount++;
        }
      }

      let supabaseSavedCount = 0;
      if (SUPABASE_KEY) {
        const existingEmails = new Set();
        const sbGet = await fetch(`${SUPABASE_URL}/rest/v1/aidynamic_leads?select=email&limit=500`, {
          headers: { apikey: SUPABASE_KEY, Authorization: `Bearer ${SUPABASE_KEY}` },
        }).catch(() => null);
        if (sbGet && sbGet.ok) {
          const rows = await sbGet.json().catch(() => []);
          for (const r of rows) {
            if (r.email) existingEmails.add(r.email.trim().toLowerCase());
          }
        }

        for (const item of sourceLeads) {
          const cleanEmail = (item.email || '').trim().toLowerCase();
          if (!cleanEmail || !cleanEmail.includes('@')) continue;
          if (existingEmails.has(cleanEmail)) {
            supabaseSavedCount++;
            continue;
          }
          const ins = await fetch(`${SUPABASE_URL}/rest/v1/aidynamic_leads`, {
            method: 'POST',
            headers: {
              apikey: SUPABASE_KEY,
              Authorization: `Bearer ${SUPABASE_KEY}`,
              'Content-Type': 'application/json',
              Prefer: 'return=minimal',
            },
            body: JSON.stringify({
              name: item.name || item.business_name || cleanEmail.split('@')[0],
              email: cleanEmail,
              phone: item.phone || null,
              company: item.company || item.business_name || null,
              service_interest: [item.category || 'Miami B2B', item.offer || item.recommended_offer || '$99 Audit'],
              status: 'contacted',
              source: 'google_maps_scraper_miami',
            }),
          }).catch(() => null);
          if (ins && (ins.ok || ins.status === 201)) {
            supabaseSavedCount++;
          }
        }
      }

      return res.status(200).json({
        success: true,
        brevoListId: targetListId,
        brevoListName: targetListName,
        brevoSavedCount,
        supabaseSavedCount,
        totalLeads: sourceLeads.length,
        message: `Saved ${ sourceLeads.length } Miami Google Maps B2B leads to Brevo List #${targetListId} ("${targetListName}": ${brevoSavedCount} synced) and Supabase CRM (${supabaseSavedCount} synced).`,
      });
    }

    // ACTION: Create & trigger verification for a new Brevo Sender (or delete & recreate to re-send confirmation email)
    if (action === 'create_sender' || action === 'resend_sender_verification') {
      const targetEmail = (senderEmail || 'jasmel@aidynamic.pro').trim().toLowerCase();
      const targetName = (senderName || 'Jasmel Acosta — AI Dynamic Pro').trim();
      const headers = {
        Accept: 'application/json',
        'Content-Type': 'application/json',
        'api-key': BREVO_API_KEY,
      };

      // Also fetch domain DNS records from Brevo if available
      let domainDns = null;
      try {
        await fetch('https://api.brevo.com/v3/senders/domains', {
          method: 'POST',
          headers,
          body: JSON.stringify({ name: 'aidynamic.pro' }),
        }).catch(() => null);
        const domRes = await fetch('https://api.brevo.com/v3/senders/domains/aidynamic.pro', { headers }).catch(() => null);
        if (domRes && domRes.ok) {
          domainDns = await domRes.json().catch(() => null);
        }
      } catch {
        // Non-blocking domain DNS inspection
      }

      // If sender already exists and is inactive, delete it first so Brevo sends a brand-new verification email
      try {
        const listSdr = await fetch('https://api.brevo.com/v3/senders', { headers }).catch(() => null);
        if (listSdr && listSdr.ok) {
          const sdrData = await listSdr.json();
          const existing = (sdrData.senders || []).find(
            (s) => s.email && s.email.trim().toLowerCase() === targetEmail && !s.active
          );
          if (existing && existing.id) {
            await fetch(`https://api.brevo.com/v3/senders/${existing.id}`, {
              method: 'DELETE',
              headers,
            }).catch(() => null);
          }
        }
      } catch {
        // Fallback to default targetListId if list lookup fails
      }

      const createRes = await fetch('https://api.brevo.com/v3/senders', {
        method: 'POST',
        headers,
        body: JSON.stringify({
          name: targetName,
          email: targetEmail,
        }),
      }).catch(() => null);

      if (createRes && createRes.ok) {
        const created = await createRes.json().catch(() => ({}));
        return res.status(200).json({
          success: true,
          sender: { id: created.id, name: targetName, email: targetEmail },
          domainDns,
          message: `Verification email sent to ${targetEmail}! Open your inbox and click the Brevo confirmation link to activate this sender.`,
        });
      }
      const errTxt = createRes ? await createRes.text().catch(() => 'Could not create sender') : 'Network error';
      return res.status(200).json({
        success: false,
        error: errTxt,
        domainDns,
        message: `Could not create sender from server (${errTxt}).`,
      });
    }

    // ACTION: Suspend / Pause OR Resume / Re-Activate external (MBMB) campaigns in Brevo
    if (action === 'suspend_external_campaigns' || action === 'resume_external_campaigns') {
      const isResume = action === 'resume_external_campaigns';
      const desiredStatus = isResume ? 'queued' : 'suspended';
      const headers = {
        Accept: 'application/json',
        'Content-Type': 'application/json',
        'api-key': BREVO_API_KEY,
      };
      let targetIds = Array.isArray(externalCampaignIds) ? [...externalCampaignIds] : [];

      if (targetIds.length === 0) {
        const listRes = await fetch('https://api.brevo.com/v3/emailCampaigns?limit=50', { headers }).catch(() => null);
        if (listRes && listRes.ok) {
          const listData = await listRes.json();
          targetIds = (listData.campaigns || [])
            .filter((c) =>
              isResume
                ? c.status === 'suspended'
                : ['queued', 'inProcess', 'replicate'].includes(c.status)
            )
            .map((c) => c.id);
        }
      }

      const updatedIds = [];
      const updateErrors = [];
      for (const cid of targetIds) {
        const putRes = await fetch(`https://api.brevo.com/v3/emailCampaigns/${cid}/status`, {
          method: 'PUT',
          headers,
          body: JSON.stringify({ status: desiredStatus }),
        }).catch(() => null);
        if (putRes && (putRes.ok || putRes.status === 204)) {
          updatedIds.push(cid);
        } else if (putRes) {
          const errTxt = await putRes.text().catch(() => 'Could not update status');
          updateErrors.push({ id: cid, error: errTxt });
        }
      }

      return res.status(200).json({
        success: true,
        suspendedIds: updatedIds,
        updatedIds,
        suspendErrors: updateErrors,
        message: isResume
          ? updatedIds.length > 0
            ? `Resumed ${updatedIds.length} suspended external (MBMB) campaign(s) in Brevo.`
            : 'No suspended external (MBMB) campaigns found to resume—MBMB connection remains active and ready.'
          : updatedIds.length > 0
          ? `Paused ${updatedIds.length} active/queued external (MBMB) campaign(s) in Brevo.`
          : 'Verified: 0 active or queued external (MBMB) campaigns are currently scheduled to send.',
      });
    }

    // ACTION: Stage OR Schedule the 5-Option Direct Connect Hub segment campaigns in Brevo (100% AI Dynamic Pro lists only — zero MBMB overlap)
    if (action === 'stage_brevo_drafts' || action === 'schedule_hub_rollout') {
      const shouldSchedule = action === 'schedule_hub_rollout' || Boolean(req.body?.scheduleRollout);
      const headers = {
        Accept: 'application/json',
        'Content-Type': 'application/json',
        'api-key': BREVO_API_KEY,
      };

      // Resolve active verified Brevo sender (use 1:1 founder name "Jasmel Acosta" per YC cold-email standard)
      let draftSenderEmail = (senderEmail || 'jasmel@aidynamic.pro').trim().toLowerCase();
      const draftSenderName = 'Jasmel Acosta';
      try {
        const sdrRes = await fetch('https://api.brevo.com/v3/senders', { headers }).catch(() => null);
        if (sdrRes && sdrRes.ok) {
          const sdrData = await sdrRes.json();
          const activeSenders = (sdrData.senders || []).filter((s) => s && s.active && s.email);
          const exact = activeSenders.find((s) => s.email.trim().toLowerCase() === draftSenderEmail);
          const domainMatch = activeSenders.find((s) => s.email.toLowerCase().endsWith('@aidynamic.pro'));
          const chosen = exact || domainMatch || activeSenders[0];
          if (chosen) {
            draftSenderEmail = chosen.email.trim().toLowerCase();
          }
        }
      } catch {
        // Fallback to default verified sender email
      }

      // Ensure COMPANY contact attribute exists in Brevo before syncing contact attributes
      await fetch('https://api.brevo.com/v3/contacts/attributes/normal/COMPANY', {
        method: 'POST',
        headers,
        body: JSON.stringify({ type: 'text' }),
      }).catch(() => null);

      // Ensure dedicated AI Dynamic Pro vertical Brevo lists exist & are populated cleanly (strictly separate from MBMB)
      const listByName = new Map();
      let defaultFolderId = 1;
      try {
        const listsRes = await fetch('https://api.brevo.com/v3/contacts/lists?limit=50', { headers }).catch(() => null);
        if (listsRes && listsRes.ok) {
          const listsData = await listsRes.json();
          for (const l of listsData.lists || []) {
            if (l.name) listByName.set(l.name.trim(), l.id);
            if (l.folderId) defaultFolderId = l.folderId;
          }
        }
      } catch {
        // Fallback to default folder ID
      }

      const ensureSegmentList = async (listName, categoryMatcher) => {
        let lid = listByName.get(listName);
        if (!lid) {
          const createRes = await fetch('https://api.brevo.com/v3/contacts/lists', {
            method: 'POST',
            headers,
            body: JSON.stringify({ name: listName, folderId: defaultFolderId }),
          }).catch(() => null);
          if (createRes && createRes.ok) {
            const created = await createRes.json().catch(() => ({}));
            if (created.id) {
              lid = created.id;
              listByName.set(listName, lid);
            }
          }
        }
        if (lid) {
          const matchingLeads = MIAMI_GMAPS_LEADS.filter((item) => categoryMatcher(item.category || ''));
          for (const item of matchingLeads) {
            await fetch('https://api.brevo.com/v3/contacts', {
              method: 'POST',
              headers,
              body: JSON.stringify({
                email: item.email.trim().toLowerCase(),
                attributes: {
                  FIRSTNAME: item.name,
                  COMPANY: item.company,
                },
                listIds: [lid, 36],
                updateEnabled: true,
              }),
            }).catch(() => null);
          }
        }
        return lid;
      };

      const medicalListId = await ensureSegmentList(
        'AI Dynamic Pro — Medical & MedSpa',
        (cat) => /dental|oral|medspa|medical|clinic/i.test(cat)
      );
      const legalReListId = await ensureSegmentList(
        'AI Dynamic Pro — Legal & Real Estate',
        (cat) => /real estate|legal|law|broker/i.test(cat)
      );

      // Inspect existing Brevo campaigns (including 'sent' so we never duplicate an already-sent wave, and update queued/draft in-place)
      const existingHubMap = new Map();
      try {
        const listRes = await fetch('https://api.brevo.com/v3/emailCampaigns?type=classic&limit=50', {
          headers,
        }).catch(() => null);
        if (listRes && listRes.ok) {
          const listData = await listRes.json();
          for (const dc of listData.campaigns || []) {
            if (dc.name && ['draft', 'suspended', 'queued', 'sent', 'inProcess'].includes(dc.status)) {
              if (!existingHubMap.has(dc.name.trim())) {
                existingHubMap.set(dc.name.trim(), { id: dc.id, status: dc.status });
              }
            }
          }
        }
      } catch {
        // Non-blocking campaign inspection
      }

      const stagedDrafts = [];
      const skippedSent = [];
      const draftErrors = [];

      for (const c of Object.values(CAMPAIGNS)) {
        const draftCampaignName = `[Direct Connect Hub] ${c.name}`;
        const draftSubject = c.subject
          .replace(/\{\{company\}\}/g, '{{ contact.COMPANY | default: "your company" }}')
          .replace(/\{\{name\}\}/g, '{{ contact.FIRSTNAME | default: "there" }}');

        const htmlContent = c.buildHtml({
          isBrevoCampaignDraft: true,
        });

        let resolvedListIds = Array.isArray(c.targetListIds) && c.targetListIds.length > 0 ? [...c.targetListIds] : [36];
        if (c.segment === 'medical_dental' && medicalListId) {
          resolvedListIds = [medicalListId];
        } else if (c.segment === 'legal_realestate' && legalReListId) {
          resolvedListIds = [legalReListId];
        }

        const isFutureRollout =
          Boolean(shouldSchedule && c.rolloutScheduledAt) &&
          new Date(c.rolloutScheduledAt).getTime() > Date.now() + 60 * 1000;

        const existingEntry =
          existingHubMap.get(draftCampaignName) ||
          (c.brevoLegacyName ? existingHubMap.get(c.brevoLegacyName) : null);

        if (existingEntry && ['sent', 'inProcess'].includes(existingEntry.status)) {
          skippedSent.push({
            brevoCampaignId: existingEntry.id,
            campaignKey: c.id,
            status: existingEntry.status,
            reason: 'Already sent — preserved untouched',
          });
          continue;
        }

        const payload = {
          name: draftCampaignName,
          subject: draftSubject,
          sender: { name: draftSenderName, email: draftSenderEmail },
          replyTo: 'jasmel@aidynamic.pro',
          type: 'classic',
          htmlContent,
          recipients: { listIds: resolvedListIds },
          ...(isFutureRollout ? { scheduledAt: c.rolloutScheduledAt } : {}),
        };

        if (existingEntry && existingEntry.id) {
          if (existingEntry.status === 'queued') {
            await fetch(`https://api.brevo.com/v3/emailCampaigns/${existingEntry.id}/status`, {
              method: 'PUT',
              headers,
              body: JSON.stringify({ status: 'suspended' }),
            }).catch(() => null);
          }

          const putRes = await fetch(`https://api.brevo.com/v3/emailCampaigns/${existingEntry.id}`, {
            method: 'PUT',
            headers,
            body: JSON.stringify(payload),
          }).catch(() => null);

          if (putRes && (putRes.ok || putRes.status === 204)) {
            if (isFutureRollout) {
              await fetch(`https://api.brevo.com/v3/emailCampaigns/${existingEntry.id}/status`, {
                method: 'PUT',
                headers,
                body: JSON.stringify({ status: 'queued' }),
              }).catch(() => null);
            }
            stagedDrafts.push({
              brevoCampaignId: existingEntry.id,
              campaignKey: c.id,
              name: draftCampaignName,
              subject: draftSubject,
              segment: c.segment,
              listIds: resolvedListIds,
              status: isFutureRollout ? 'queued' : 'draft',
              scheduledAt: isFutureRollout ? c.rolloutScheduledAt : null,
              operation: isFutureRollout ? 'updated_and_queued_in_place' : 'updated_existing_draft',
            });
          } else {
            const errTxt = putRes ? await putRes.text().catch(() => 'PUT error') : 'Network error';
            draftErrors.push({ campaignKey: c.id, error: errTxt });
          }
        } else {
          const postRes = await fetch('https://api.brevo.com/v3/emailCampaigns', {
            method: 'POST',
            headers,
            body: JSON.stringify(payload),
          }).catch(() => null);
          if (postRes && postRes.ok) {
            const created = await postRes.json().catch(() => ({}));
            if (isFutureRollout && created.id) {
              await fetch(`https://api.brevo.com/v3/emailCampaigns/${created.id}/status`, {
                method: 'PUT',
                headers,
                body: JSON.stringify({ status: 'queued' }),
              }).catch(() => null);
            }
            stagedDrafts.push({
              brevoCampaignId: created.id,
              campaignKey: c.id,
              name: draftCampaignName,
              subject: draftSubject,
              segment: c.segment,
              listIds: resolvedListIds,
              status: isFutureRollout ? 'queued' : 'draft',
              scheduledAt: isFutureRollout ? c.rolloutScheduledAt : null,
              operation: isFutureRollout ? 'created_and_scheduled' : 'created_new_draft',
            });
          } else {
            const errTxt = postRes ? await postRes.text().catch(() => 'POST error') : 'Network error';
            draftErrors.push({ campaignKey: c.id, error: errTxt });
          }
        }
      }

      return res.status(200).json({
        success: stagedDrafts.length > 0 || skippedSent.length > 0,
        senderUsed: { name: draftSenderName, email: draftSenderEmail },
        medicalListId,
        legalReListId,
        stagedCount: stagedDrafts.length,
        stagedDrafts,
        skippedSent,
        draftErrors,
        message: shouldSchedule
          ? `Synced ${stagedDrafts.length} YC 1:1 Cold Email campaign(s) in Brevo (queued upcoming waves + staged on-demand templates as safe drafts)!`
          : `Staged ${stagedDrafts.length} YC 1:1 Cold Email campaign(s) as SAFE DRAFTS in Brevo (status: draft — NOT sent).`,
      });
    }

    const campaign = CAMPAIGNS[campaignId] || CAMPAIGNS.email_1_voice_jass;

    // Fetch global Brevo transactional blocklist + blacklisted contacts and ERASE them from Brevo lists & Supabase CRM
    const blockedSet = new Set();
    const erasedBlockedEmails = [];
    try {
      const blkRes = await fetch('https://api.brevo.com/v3/smtp/blockedContacts?limit=100', {
        headers: { Accept: 'application/json', 'api-key': BREVO_API_KEY },
      }).catch(() => null);
      if (blkRes && blkRes.ok) {
        const blkData = await blkRes.json();
        for (const b of blkData.contacts || []) {
          if (b.email) blockedSet.add(b.email.trim().toLowerCase());
        }
      }
    } catch {
      // Non-blocking if IP-restricted on serverless
    }

    // Helper to permanently erase blocked/blacklisted emails from Brevo Contacts & Supabase CRM
    const eraseBlockedContacts = async (emailsToErase) => {
      const uniqueEmails = [...new Set(emailsToErase.map((e) => (e || '').trim().toLowerCase()).filter(Boolean))];
      await Promise.all(
        uniqueEmails.map(async (blockedEmail) => {
          erasedBlockedEmails.push(blockedEmail);
          // 1. Delete from Brevo Contacts (removes from all lists)
          await fetch(`https://api.brevo.com/v3/contacts/${encodeURIComponent(blockedEmail)}`, {
            method: 'DELETE',
            headers: { Accept: 'application/json', 'api-key': BREVO_API_KEY },
          }).catch(() => null);
          // 2. Delete from Supabase CRM aidynamic_leads if present
          if (SUPABASE_KEY) {
            await fetch(
              `${SUPABASE_URL}/rest/v1/aidynamic_leads?email=eq.${encodeURIComponent(blockedEmail)}`,
              {
                method: 'DELETE',
                headers: { apikey: SUPABASE_KEY, Authorization: `Bearer ${SUPABASE_KEY}` },
              }
            ).catch(() => null);
          }
        })
      );
    };

    if (action === 'test_brevo_campaign') {
      const targetId = Number(req.body?.externalCampaignId || 248);
      const testEmail = String(req.body?.testEmail || 'jasmelacosta@gmail.com').trim();
      const headers = {
        Accept: 'application/json',
        'Content-Type': 'application/json',
        'api-key': BREVO_API_KEY,
      };
      const testRes = await fetch(`https://api.brevo.com/v3/emailCampaigns/${targetId}/sendTest`, {
        method: 'POST',
        headers,
        body: JSON.stringify({ emailTo: [testEmail] }),
      }).catch(() => null);
      const testBody = testRes ? await testRes.text().catch(() => '') : '';
      return res.status(200).json({
        success: Boolean(testRes && (testRes.ok || testRes.status === 204)),
        status: testRes ? testRes.status : null,
        body: testBody,
      });
    }

    // ACTION: Purge hard-bounced / blocked contacts + dead-MX ruases.com
    if (action === 'purge_blocked_contacts') {
      blockedSet.add('info@ruases.com');
      for (const offset of [0, 500, 1000, 1500]) {
        const allRes = await fetch(
          `https://api.brevo.com/v3/contacts?limit=500&offset=${offset}`,
          { headers: { Accept: 'application/json', 'api-key': BREVO_API_KEY } }
        ).catch(() => null);
        if (!allRes || !allRes.ok) break;
        const allData = await allRes.json();
        const batch = allData.contacts || [];
        for (const c of batch) {
          if (c.emailBlacklisted && c.email) {
            blockedSet.add(c.email.trim().toLowerCase());
          }
        }
        if (batch.length < 500) break;
      }
      await eraseBlockedContacts([...blockedSet]);
      return res.status(200).json({
        success: true,
        erasedCount: erasedBlockedEmails.length,
        erasedEmails: erasedBlockedEmails,
        message: `Permanently erased ${erasedBlockedEmails.length} blocked/blacklisted contact(s) from Brevo lists and Supabase CRM.`,
      });
    }

    let recipients = [];
    let skippedUnsubscribed = 0;

    if (mode === 'test') {
      recipients = [
        {
          name: 'Jasmel',
          email: 'jasmelacosta@gmail.com',
          company: 'your company',
        },
      ];
    } else if (mode === 'miami_gmaps_leads') {
      const seen = new Set();
      for (const r of MIAMI_GMAPS_LEADS) {
        const cleanEmail = (r.email || '').trim().toLowerCase();
        if (!cleanEmail || !cleanEmail.includes('@') || seen.has(cleanEmail)) continue;
        seen.add(cleanEmail);
        if (blockedSet.has(cleanEmail)) {
          skippedUnsubscribed++;
          continue;
        }
        recipients.push({
          name: r.name,
          email: cleanEmail,
          company: r.name,
        });
      }
    } else if (mode === 'custom' && Array.isArray(customRecipients)) {
      const seen = new Set();
      for (const r of customRecipients) {
        const cleanEmail = (r?.email || '').trim().toLowerCase();
        if (!cleanEmail || !cleanEmail.includes('@') || seen.has(cleanEmail)) continue;
        seen.add(cleanEmail);
        if (blockedSet.has(cleanEmail) || r?.emailBlacklisted) {
          skippedUnsubscribed++;
          continue;
        }
        recipients.push({
          name: r.name || cleanEmail.split('@')[0],
          email: cleanEmail,
          company: r.company || 'your organization',
        });
      }
    } else if (mode === 'all_brevo_contacts') {
      // Fetch ALL contacts across the entire Brevo account (up to 2,000 contacts in 500-contact pages) + Supabase CRM leads
      const seen = new Set();
      for (const offset of [0, 500, 1000, 1500]) {
        const allRes = await fetch(
          `https://api.brevo.com/v3/contacts?limit=500&offset=${offset}`,
          { headers: { Accept: 'application/json', 'api-key': BREVO_API_KEY } }
        ).catch(() => null);
        if (!allRes || !allRes.ok) break;
        const allData = await allRes.json();
        const contactsBatch = allData.contacts || [];
        for (const c of contactsBatch) {
          const cleanEmail = (c.email || '').trim().toLowerCase();
          if (!cleanEmail || !cleanEmail.includes('@') || seen.has(cleanEmail)) continue;
          seen.add(cleanEmail);
          if (c.emailBlacklisted || blockedSet.has(cleanEmail)) {
            blockedSet.add(cleanEmail);
            skippedUnsubscribed++;
            continue;
          }
          const attrs = c.attributes || {};
          recipients.push({
            name: attrs.FIRSTNAME || attrs.NAME || attrs.PRENOM || cleanEmail.split('@')[0],
            email: cleanEmail,
            company: attrs.COMPANY || attrs.ENTREPRISE || 'your company',
          });
        }
        if (contactsBatch.length < 500) break;
      }
      // Also merge any unique Supabase CRM leads not already in Brevo
      if (SUPABASE_KEY) {
        const sbRes = await fetch(
          `${SUPABASE_URL}/rest/v1/aidynamic_leads?select=name,email,company,status&order=created_at.desc&limit=500`,
          { headers: { apikey: SUPABASE_KEY, Authorization: `Bearer ${SUPABASE_KEY}` } }
        ).catch(() => null);
        if (sbRes && sbRes.ok) {
          const rows = await sbRes.json();
          for (const r of rows) {
            const cleanEmail = (r.email || '').trim().toLowerCase();
            if (!cleanEmail || !cleanEmail.includes('@') || seen.has(cleanEmail)) continue;
            seen.add(cleanEmail);
            if (blockedSet.has(cleanEmail) || r.status === 'lost') {
              skippedUnsubscribed++;
              continue;
            }
            recipients.push({
              name: r.name || cleanEmail.split('@')[0],
              email: cleanEmail,
              company: r.company || 'your company',
            });
          }
        }
      }
    } else if (mode === 'brevo_list') {
      const listIdNum = Number(brevoListId) || 2;
      const listContactsRes = await fetch(
        `https://api.brevo.com/v3/contacts/lists/${listIdNum}/contacts?limit=500`,
        {
          headers: { Accept: 'application/json', 'api-key': BREVO_API_KEY },
        }
      ).catch(() => null);

      if (listContactsRes && listContactsRes.ok) {
        const listContactsData = await listContactsRes.json();
        const seen = new Set();
        for (const c of listContactsData.contacts || []) {
          const cleanEmail = (c.email || '').trim().toLowerCase();
          if (!cleanEmail || !cleanEmail.includes('@') || seen.has(cleanEmail)) continue;
          seen.add(cleanEmail);
          if (c.emailBlacklisted || blockedSet.has(cleanEmail)) {
            blockedSet.add(cleanEmail);
            skippedUnsubscribed++;
            continue;
          }
          const attrs = c.attributes || {};
          recipients.push({
            name: attrs.FIRSTNAME || attrs.NAME || attrs.PRENOM || cleanEmail.split('@')[0],
            email: cleanEmail,
            company: attrs.COMPANY || attrs.ENTREPRISE || 'your company',
          });
        }
      }
    } else if (mode === 'supabase_leads' && SUPABASE_KEY) {
      const filterQuery =
        statusFilter && statusFilter !== 'all' ? `&status=eq.${encodeURIComponent(statusFilter)}` : '';
      const sbRes = await fetch(
        `${SUPABASE_URL}/rest/v1/aidynamic_leads?select=name,email,company,status${filterQuery}&order=created_at.desc&limit=100`,
        {
          headers: {
            apikey: SUPABASE_KEY,
            Authorization: `Bearer ${SUPABASE_KEY}`,
          },
        }
      );
      if (sbRes.ok) {
        const rows = await sbRes.json();
        const seen = new Set();
        for (const r of rows) {
          const cleanEmail = (r.email || '').trim().toLowerCase();
          if (!cleanEmail || !cleanEmail.includes('@') || seen.has(cleanEmail)) continue;
          seen.add(cleanEmail);
          if (blockedSet.has(cleanEmail) || r.status === 'lost') {
            skippedUnsubscribed++;
            continue;
          }
          recipients.push({
            name: r.name || cleanEmail.split('@')[0],
            email: cleanEmail,
            company: r.company || 'your company',
          });
        }
      }
    }

    // Automatically erase any blocked/blacklisted contacts discovered during recipient resolution
    if (blockedSet.size > 0) {
      await eraseBlockedContacts([...blockedSet]);
    }

    const totalEligibleRecipients = recipients.length;
    if (Number(batchLimit) > 0) {
      const startIdx = Math.max(0, Number(batchOffset) || 0);
      recipients = recipients.slice(startIdx, startIdx + Number(batchLimit));
    }

    if (recipients.length === 0) {
      return res.status(200).json({
        success: true,
        sentCount: 0,
        totalAttempted: 0,
        totalEligibleRecipients,
        skippedUnsubscribed,
        erasedBlockedEmails,
        message: 'No remaining recipients in this batch window.',
      });
    }

    // Resolve verified active sender from Brevo so campaigns never fail due to an unverified sender address
    let resolvedSenderEmail = (senderEmail || '').trim().toLowerCase();
    const resolvedSenderName = (senderName || 'Jasmel Acosta').trim();
    const resolvedReplyTo = (replyToEmail || 'jasmel@aidynamic.pro').trim().toLowerCase();

    try {
      const sdrRes = await fetch('https://api.brevo.com/v3/senders', {
        headers: { Accept: 'application/json', 'api-key': BREVO_API_KEY },
      }).catch(() => null);
      if (sdrRes && sdrRes.ok) {
        const sdrData = await sdrRes.json();
        const activeSenders = (sdrData.senders || []).filter((s) => s && s.active && s.email);
        const requestedIsActive =
          resolvedSenderEmail &&
          activeSenders.some((s) => s.email.trim().toLowerCase() === resolvedSenderEmail);

        if (!requestedIsActive) {
          const aiDynamicSender = activeSenders.find((s) =>
            s.email.toLowerCase().endsWith('@aidynamic.pro')
          );
          const aiScribeSender = activeSenders.find((s) =>
            s.email.toLowerCase().includes('aimedicalscriber')
          );
          if (aiDynamicSender) {
            resolvedSenderEmail = aiDynamicSender.email.trim().toLowerCase();
          } else if (aiScribeSender) {
            resolvedSenderEmail = aiScribeSender.email.trim().toLowerCase();
          } else if (activeSenders.length > 0) {
            resolvedSenderEmail = activeSenders[0].email.trim().toLowerCase();
          }
        }
      }
    } catch {
      // Fallback if network issue
    }
    if (!resolvedSenderEmail) {
      resolvedSenderEmail = 'jasmel@aidynamic.pro';
    }

    let sentCount = 0;
    const errors = [];
    const renderedPayloads = [];

    // Process sends in parallel chunks of 25 for fast high-volume execution across all lists
    const CONCURRENCY = 25;
    for (let i = 0; i < recipients.length; i += CONCURRENCY) {
      const chunk = recipients.slice(i, i + CONCURRENCY);
      await Promise.all(
        chunk.map(async (recipient) => {
          const utmUrl = `https://www.aidynamic.pro/booking?utm_source=brevo&utm_medium=email&utm_campaign=${campaign.utmCampaign}`;
          const homeUtmUrl = `https://www.aidynamic.pro/?utm_source=brevo&utm_medium=email&utm_campaign=${campaign.utmCampaign}`;
          const gbpUrl = GBP_REVIEW_URL;
          const phoneUrl = 'tel:+17866432099';

          const personalizedSubject = (customSubject || campaign.subject)
            .replace(/\{\{company\}\}/g, recipient.company || 'your business')
            .replace(/\{\{name\}\}/g, recipient.name || 'there');

          const htmlContent = campaign.buildHtml({
            name: recipient.name,
            email: recipient.email,
            company: recipient.company,
            utmUrl,
            homeUtmUrl,
            gbpUrl,
            phoneUrl,
          });

          const textContent =
            typeof campaign.buildText === 'function'
              ? campaign.buildText({
                  name: recipient.name,
                  email: recipient.email,
                  company: recipient.company,
                })
              : undefined;

          const brevoPayload = {
            sender: { name: resolvedSenderName, email: resolvedSenderEmail },
            to: [{ email: recipient.email, name: recipient.name }],
            replyTo: { email: resolvedReplyTo, name: resolvedSenderName },
            subject: personalizedSubject,
            htmlContent,
            ...(textContent ? { textContent } : {}),
            ...(scheduledAt ? { scheduledAt } : {}),
            headers: {
              'List-Unsubscribe': `<mailto:${resolvedReplyTo}?subject=Unsubscribe>`,
              'X-Entity-Ref-ID': `aidynamic-${campaign.utmCampaign}-${Date.now()}`,
            },
            tags: [campaign.utmCampaign, 'aidynamic_yc_cold'],
          };

          if (renderedPayloads.length < 50) {
            renderedPayloads.push(brevoPayload);
          }

          try {
            const brevoRes = await fetch('https://api.brevo.com/v3/smtp/email', {
              method: 'POST',
              headers: {
                Accept: 'application/json',
                'Content-Type': 'application/json',
                'api-key': BREVO_API_KEY,
              },
              body: JSON.stringify(brevoPayload),
            });

            if (brevoRes.ok) {
              sentCount++;
            } else {
              const errText = await brevoRes.text().catch(() => 'Unknown error');
              errors.push({ email: recipient.email, error: errText });
            }
          } catch (sendErr) {
            errors.push({ email: recipient.email, error: sendErr.message });
          }
        })
      );
    }

    return res.status(200).json({
      success: sentCount > 0,
      campaignId: campaign.id,
      campaignName: campaign.name,
      utmCampaign: campaign.utmCampaign,
      senderUsed: resolvedSenderEmail,
      replyToUsed: resolvedReplyTo,
      sentCount,
      totalAttempted: recipients.length,
      totalEligibleRecipients,
      skippedUnsubscribed,
      erasedBlockedCount: erasedBlockedEmails.length,
      erasedBlockedEmails,
      renderedPayloads: sentCount === 0 ? renderedPayloads : [],
      errors: errors.slice(0, 5),
    });
  } catch (error) {
    console.error('[Email Campaign API] Error:', error);
    return res.status(500).json({ error: error.message || 'Internal server error' });
  }
}
