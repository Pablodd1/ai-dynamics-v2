export interface EcosystemMember {
  id: string
  name: string
  url: string
  domains: string[]
  tagline: string
  category: string
  badge: string
  description: string
  color: string
  featured?: boolean
}

export const ECOSYSTEM_MEMBERS: EcosystemMember[] = [
  {
    id: "ai-dynamics",
    name: "AI Dynamics",
    url: "https://www.aidynamic.pro/",
    domains: ["aidynamic.pro", "www.aidynamic.pro"],
    tagline: "Applied AI Engineering, Workflow Automation & Voice Systems",
    category: "Applied AI & Automation",
    badge: "AI Flagship",
    description: "Custom autonomous AI agents, 24/7 bilingual voice receptionists, computer vision quality inspection, and enterprise workflows.",
    color: "#c5a059",
    featured: true
  },
  {
    id: "medical-billing-mb",
    name: "Medical Billing Miami Beach",
    url: "https://medicalbillingmb.com/",
    domains: ["medicalbillingmb.com", "www.medicalbillingmb.com"],
    tagline: "HIPAA-Compliant Revenue Cycle Management & Medical Billing",
    category: "Healthcare Operations",
    badge: "Healthcare RevOps",
    description: "Comprehensive billing, claims submission, denial management, and patient payment automation for medical clinics.",
    color: "#06b6d4",
    featured: true
  },
  {
    id: "hotel-rate-intel",
    name: "HotelRateIntel",
    url: "https://hotelrateintel.com/",
    domains: ["hotelrateintel.com", "www.hotelrateintel.com"],
    tagline: "Hospitality Rate Parity, Margin Recovery & Reservations Ops AI",
    category: "Hospitality & RevOps",
    badge: "Hospitality AI",
    description: "Daily 6 AM multi-OTA parity tracking, Suite-vs-Suite equivalency matching, OOO/OOS auto-pricing, and 24/7 hospitality concierge for boutique hotels.",
    color: "#2563eb",
    featured: true
  },
  {
    id: "305-business",
    name: "305 Business",
    url: "https://305business.llc/",
    domains: ["305business.llc", "www.305business.llc"],
    tagline: "South Florida Business & Venture Marketplace",
    category: "Business & Ventures",
    badge: "Venture Hub",
    description: "Buy, sell, or launch vetted South Florida businesses and digital ventures with transparent bilingual workflows.",
    color: "#eab308",
    featured: true
  },
  {
    id: "cedexx",
    name: "CEDEXX",
    url: "https://www.cedexx.net/",
    domains: ["cedexx.net", "www.cedexx.net"],
    tagline: "24/7 Virtual Primary Care & Telehealth Across 50 States",
    category: "Telehealth",
    badge: "Virtual Care",
    description: "Nationwide virtual primary care, urgent care, mental wellness, and prescriptions with no insurance required.",
    color: "#14b8a6",
    featured: true
  },
  {
    id: "building-innovation-ai",
    name: "Building Innovation AI",
    url: "https://buildingapp.us/",
    domains: ["buildingapp.us", "www.buildingapp.us"],
    tagline: "AI-Powered Construction, Architecture & 3D Estimation",
    category: "Construction & AEC Tech",
    badge: "AEC Intelligence",
    description: "Intelligent blueprint processing, contractor workflows, 3D estimation, and construction document automation.",
    color: "#0ea5e9",
    featured: true
  },
  {
    id: "innovative-medical-wellness",
    name: "Innovative Medical Wellness",
    url: "https://www.innovativemedicalwellness.com/",
    domains: ["innovativemedicalwellness.com", "www.innovativemedicalwellness.com"],
    tagline: "Integrative Medical & Wellness Practice in North Miami Beach",
    category: "Healthcare Clinic",
    badge: "Medical Wellness",
    description: "Patient-centered wellness, mental health, and integrative clinical services in South Florida.",
    color: "#22c55e",
    featured: false
  },
  {
    id: "jas-miami-method",
    name: "JAS Miami Method",
    url: "https://jasmiamimethod.fit/",
    domains: ["jasmiamimethod.fit", "www.jasmiamimethod.fit"],
    tagline: "AI-Driven Endurance Coaching & Biometric Performance Adaptation",
    category: "Sports & Human Performance",
    badge: "Athletic Biometrics",
    description: "Daily adaptive training algorithms using HRV, wearable biometric streams, and computer vision biomechanics for athletes.",
    color: "#8b5cf6",
    featured: true
  },
  {
    id: "pocketscribe",
    name: "PocketScribe",
    url: "https://pocketscribe.online/",
    domains: ["pocketscribe.online", "www.pocketscribe.online"],
    tagline: "Ambient AI Clinical Scribe & Medical Documentation Assistant",
    category: "Clinical AI & HealthTech",
    badge: "Clinical AI",
    description: "Converts natural clinical encounters into structured SOAP notes, reducing charting burden and automating EHR data entry.",
    color: "#10b981",
    featured: true
  },
  {
    id: "ai-medical-scriber",
    name: "AI Medical Scriber",
    url: "https://aimedicalscriber.com/",
    domains: ["aimedicalscriber.com", "www.aimedicalscriber.com"],
    tagline: "AI Clinical Documentation & SOAP Note Workspace",
    category: "Clinical AI & HealthTech",
    badge: "Medical Scribe",
    description: "Secure AI medical scribe workspace built for clinicians and multi-specialty practices.",
    color: "#38bdf8",
    featured: false
  }
]
