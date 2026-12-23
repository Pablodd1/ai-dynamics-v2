import { useMemo, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { ArrowRight, CheckCircle2, Globe, PhoneCall, Sparkles, Volume2 } from 'lucide-react'
import { AnalyticsEvents } from '../lib/analytics'

type IndustryKey = 'medical' | 'legal' | 'hospitality' | 'realestate' | 'construction' | 'general'

const INDUSTRY_TEMPLATES: Record<
  IndustryKey,
  {
    label: string
    enGreeting: (company: string) => string
    esGreeting: (company: string) => string
    workflowHook: string
    savingsRange: string
    sisterProof?: { label: string; url: string }
  }
> = {
  medical: {
    label: 'Medical / Dental / MedSpa',
    enGreeting: (c) =>
      `"Thank you for calling ${c}! This is JAss, your 24/7 bilingual patient coordinator. I can book your consultation, verify insurance eligibility, or text you our clinic check-in link right now—English or Español?"`,
    esGreeting: (c) =>
      `"¡Gracias por llamar a ${c}! Soy JAss, su coordinadora de pacientes 24/7. Puedo agendar su cita, verificar su seguro o enviarle el enlace de registro por WhatsApp ahora mismo."`,
    workflowHook: 'Instant bilingual patient booking + no-show SMS recovery + insurance intake OCR',
    savingsRange: '$2,800 – $4,600/mo',
    sisterProof: { label: 'See Live Healthcare Stack: MBMB', url: 'https://medicalbillingmb.com/?utm_source=aidynamic_pro&utm_medium=jass_preview' },
  },
  legal: {
    label: 'Law Firm / Personal Injury',
    enGreeting: (c) =>
      `"You've reached ${c}. I'm JAss, our 24/7 legal intake specialist. Was this regarding an injury, accident, or active case? I can capture your incident details and connect you with an attorney slot immediately."`,
    esGreeting: (c) =>
      `"Gracias por comunicarse con ${c}. Soy JAss, su asistente legal 24/7. ¿Nos llama por un accidente o un caso nuevo? Tomo sus datos en 60 segundos y coordino su consulta gratuita."`,
    workflowHook: 'Ring-1 accident intake qualification + conflict check + bilingual client routing',
    savingsRange: '$3,200 – $6,500/mo',
    sisterProof: { label: 'Legal Billing Chronology Partner: MBMB', url: 'https://medicalbillingmb.com/for-attorneys?utm_source=aidynamic_pro&utm_medium=jass_preview' },
  },
  hospitality: {
    label: 'Hotel / Boutique Hospitality',
    enGreeting: (c) =>
      `"Welcome to ${c}! I'm JAss, your 24/7 concierge. Checking tonight's best direct rate with zero OTA markup, suite availability, or late check-in? I can confirm and send your direct booking link in seconds."`,
    esGreeting: (c) =>
      `"¡Bienvenido a ${c}! Soy JAss, su concierge 24/7. ¿Desea la mejor tarifa directa garantizada sin comisiones de OTA o confirmar disponibilidad de suite?"`,
    workflowHook: 'Direct-booking voice capture + 6 AM OTA parity alerts + concierge WhatsApp triage',
    savingsRange: '$2,500 – $5,200/mo',
    sisterProof: { label: 'See Live Hotel Engine: HotelRateIntel', url: 'https://hotelrateintel.com/?utm_source=aidynamic_pro&utm_medium=jass_preview' },
  },
  realestate: {
    label: 'Real Estate / Brokerage',
    enGreeting: (c) =>
      `"Hi, thanks for contacting ${c}! I'm JAss. Are you looking to buy, sell, or schedule a private showing today? I can qualify your budget and lock a tour onto our advisor's calendar right away."`,
    esGreeting: (c) =>
      `"¡Hola! Gracias por contactar a ${c}. Soy JAss. ¿Busca comprar, invertir o agendar una visita privada? Califico su búsqueda y reservo su cita en segundos."`,
    workflowHook: 'Sub-60s Zillow/IG lead qualification + bilingual investor triage + escrow alerts',
    savingsRange: '$2,400 – $4,800/mo',
  },
  construction: {
    label: 'Construction / Contractors',
    enGreeting: (c) =>
      `"Thanks for calling ${c}! I'm JAss, our project dispatch assistant. Tell me your property address, scope, and timeline—I'll log your estimate request and book an estimator walkthrough automatically."`,
    esGreeting: (c) =>
      `"Gracias por llamar a ${c}. Soy JAss, asistente de proyectos. Dígame su dirección y el trabajo que necesita; agendo su estimado de obra de inmediato."`,
    workflowHook: '24/7 estimate dispatch + blueprint/permit takeoff automation + crew follow-ups',
    savingsRange: '$2,600 – $5,000/mo',
  },
  general: {
    label: 'Other Service / B2B Company',
    enGreeting: (c) =>
      `"Thank you for calling ${c}! I'm JAss, your 24/7 bilingual AI assistant. I can answer pricing questions, qualify new clients, and book your team's calendar in English or Spanish without putting anyone on hold."`,
    esGreeting: (c) =>
      `"¡Gracias por llamar a ${c}! Soy JAss, su asistente IA bilingüe 24/7. Respondo dudas, califico clientes y agendo citas al instante."`,
    workflowHook: '24/7 phone & WhatsApp triage + CRM logging + automated calendar booking',
    savingsRange: '$2,500 – $4,500/mo',
  },
}

export default function InstantJAssPreview() {
  const [company, setCompany] = useState('')
  const [industry, setIndustry] = useState<IndustryKey>('medical')
  const [lang, setLang] = useState<'en' | 'es'>('en')
  const [email, setEmail] = useState('')
  const [phone, setPhone] = useState('')
  const [websiteUrl, setWebsiteUrl] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [submittedMsg, setSubmittedMsg] = useState('')
  const [formError, setFormError] = useState('')
  const mountedAtRef = useRef(Date.now())

  const displayCompany = company.trim() || 'Your Miami Company'
  const template = INDUSTRY_TEMPLATES[industry]

  const greetingText = useMemo(
    () => (lang === 'en' ? template.enGreeting(displayCompany) : template.esGreeting(displayCompany)),
    [lang, template, displayCompany]
  )

  const handleSpeakPreview = () => {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) return
    window.speechSynthesis.cancel()
    const utter = new SpeechSynthesisUtterance(greetingText.replace(/^"|"$/g, ''))
    utter.lang = lang === 'es' ? 'es-US' : 'en-US'
    utter.rate = 1.02
    window.speechSynthesis.speak(utter)
  }

  const handleRequestPrototype = async (e: React.FormEvent) => {
    e.preventDefault()
    setFormError('')
    if (company.trim().length < 2) {
      setFormError('Please enter your company name above so we can tailor your 48h prototype.')
      return
    }
    if (!email.trim() || !email.includes('@')) return
    setSubmitting(true)
    setSubmittedMsg('')
    try {
      const res = await fetch('/api/lead', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          email: email.trim(),
          name: company.trim(),
          phone: phone.trim(),
          source: 'instant_jass_preview_widget',
          interest: `48h Prototype (${template.label})`,
          website_url: websiteUrl,
          _ts: mountedAtRef.current,
        }),
      })
      const data = await res.json().catch(() => ({}))
      AnalyticsEvents.clickBooking('Instant JAss 48h Prototype', 'instant_preview')
      setSubmittedMsg(
        data?.message ||
          `Prototype brief queued for ${displayCompany}. Check your inbox or book your $99 48-Hr Build slot below.`
      )
      setEmail('')
      setPhone('')
    } catch {
      setSubmittedMsg(`Prototype brief saved for ${displayCompany}. Call (786) 643-2099 or click Book $99 Audit below.`)
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <section
      id="instant-jass-preview"
      className="py-14 px-4 sm:px-6 lg:px-8 max-w-6xl mx-auto"
      aria-label="Test JAss AI Receptionist on Your Business"
    >
      <div className="rounded-3xl border border-luxury-gold/30 bg-gradient-to-br from-[#0e0e16] via-[#09090e] to-[#120f08] p-6 sm:p-10 shadow-2xl">
        <div className="flex flex-col lg:flex-row gap-8 items-start">
          {/* Left: Interactive Configurator */}
          <div className="flex-1 w-full space-y-5">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-luxury-gold/10 border border-luxury-gold/30 text-luxury-gold text-xs font-mono uppercase tracking-widest">
              <Sparkles className="w-3.5 h-3.5" />
              30-Second Custom AI Preview
            </div>
            <h2 className="text-2xl sm:text-3xl font-serif font-bold text-white leading-tight">
              Test <span className="text-luxury-gold">JAss</span> Answering Calls for Your Company Right Now
            </h2>
            <p className="text-sm text-luxury-silver leading-relaxed">
              Enter your company name and industry to preview how our 24/7 bilingual AI answers your leads in under 3
              seconds—then lock your custom 48-hour live prototype.
            </p>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-mono uppercase tracking-wider text-luxury-silver/80 mb-1.5">
                  Your Company Name
                </label>
                <input
                  type="text"
                  value={company}
                  onChange={(e) => setCompany(e.target.value)}
                  placeholder="e.g. Brickell Dental Group"
                  className="w-full px-3.5 py-2.5 rounded-xl bg-black/50 border border-white/15 text-white text-sm focus:border-luxury-gold outline-none"
                />
              </div>
              <div>
                <label className="block text-xs font-mono uppercase tracking-wider text-luxury-silver/80 mb-1.5">
                  Industry Vertical
                </label>
                <select
                  value={industry}
                  onChange={(e) => setIndustry(e.target.value as IndustryKey)}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-black/50 border border-white/15 text-white text-sm focus:border-luxury-gold outline-none"
                >
                  {(Object.keys(INDUSTRY_TEMPLATES) as IndustryKey[]).map((key) => (
                    <option key={key} value={key} className="bg-[#0e0e16]">
                      {INDUSTRY_TEMPLATES[key].label}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {/* Live Script Output Box */}
            <div className="rounded-2xl border border-luxury-gold/35 bg-black/60 p-4 sm:p-5 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2 text-xs font-mono text-luxury-gold">
                  <PhoneCall className="w-4 h-4" />
                  <span>LIVE RING-1 GREETING FOR {displayCompany.toUpperCase()}</span>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setLang('en')}
                    className={`px-2.5 py-1 rounded-lg text-xs font-bold cursor-pointer transition-colors ${
                      lang === 'en' ? 'bg-luxury-gold text-black' : 'bg-white/10 text-white hover:bg-white/20'
                    }`}
                  >
                    EN
                  </button>
                  <button
                    type="button"
                    onClick={() => setLang('es')}
                    className={`px-2.5 py-1 rounded-lg text-xs font-bold cursor-pointer transition-colors ${
                      lang === 'es' ? 'bg-luxury-gold text-black' : 'bg-white/10 text-white hover:bg-white/20'
                    }`}
                  >
                    ES
                  </button>
                  <button
                    type="button"
                    onClick={handleSpeakPreview}
                    className="px-2.5 py-1 rounded-lg bg-emerald-500/20 border border-emerald-500/40 text-emerald-300 text-xs font-semibold inline-flex items-center gap-1 hover:bg-emerald-500/30 cursor-pointer"
                  >
                    <Volume2 className="w-3.5 h-3.5" />
                    <span>Hear Voice</span>
                  </button>
                </div>
              </div>

              <p className="text-sm sm:text-base text-[#f7e7ce] italic leading-relaxed">{greetingText}</p>

              <div className="pt-2 border-t border-white/10 flex flex-wrap items-center justify-between gap-2 text-xs text-luxury-silver">
                <span>
                  <strong className="text-white">Automation:</strong> {template.workflowHook}
                </span>
                <span className="font-mono font-bold text-emerald-400">
                  Est. Payroll Saved: {template.savingsRange}
                </span>
              </div>

              {template.sisterProof && (
                <div className="pt-1">
                  <a
                    href={template.sisterProof.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 text-xs font-semibold text-luxury-gold hover:underline"
                  >
                    <Globe className="w-3.5 h-3.5" />
                    <span>{template.sisterProof.label}</span>
                  </a>
                </div>
              )}
            </div>
          </div>

          {/* Right: 48-Hr Prototype Unlock Form */}
          <form
            onSubmit={handleRequestPrototype}
            className="w-full lg:w-[370px] shrink-0 rounded-2xl border border-white/15 bg-white/[0.03] p-5 sm:p-6 space-y-4"
          >
            <div>
              <span className="text-[11px] font-mono uppercase tracking-widest text-emerald-400 font-bold">
                FREE 48-HOUR WORKING PROTOTYPE
              </span>
              <h3 className="text-lg font-bold text-white mt-1">
                Want Us to Build This Live for {displayCompany}?
              </h3>
              <p className="text-xs text-luxury-silver mt-1">
                Get our 2026 AI Playbook immediately + reserve a free 48-hour custom JAss voice/chat prototype trained on
                your business.
              </p>
            </div>

            <input
              type="text"
              name="website_url"
              value={websiteUrl}
              onChange={(e) => setWebsiteUrl(e.target.value)}
              tabIndex={-1}
              autoComplete="off"
              aria-hidden="true"
              className="hidden"
            />
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="Work email (e.g. founder@company.com)"
              className="w-full px-3.5 py-2.5 rounded-xl bg-black/50 border border-white/15 text-white text-sm focus:border-luxury-gold outline-none"
            />
            <input
              type="tel"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder="Direct phone / WhatsApp (optional)"
              className="w-full px-3.5 py-2.5 rounded-xl bg-black/50 border border-white/15 text-white text-sm focus:border-luxury-gold outline-none"
            />
            {formError && <p className="text-xs text-amber-300">{formError}</p>}

            <button
              type="submit"
              disabled={submitting}
              className="w-full py-3 px-4 rounded-xl bg-luxury-gold text-black font-bold text-sm hover:brightness-110 transition-all flex items-center justify-center gap-2 cursor-pointer disabled:opacity-60"
            >
              <span>{submitting ? 'Generating...' : 'Send My Custom 48h Prototype Plan'}</span>
              <ArrowRight className="w-4 h-4" />
            </button>

            {submittedMsg && (
              <div className="p-3 rounded-xl bg-emerald-500/15 border border-emerald-500/35 text-xs text-emerald-200 flex items-start gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                <span>{submittedMsg}</span>
              </div>
            )}

            <div className="pt-2 border-t border-white/10 flex flex-col gap-2 text-center">
              <Link
                to={`/booking?intent=audit_99&company=${encodeURIComponent(company.trim())}&industry=${encodeURIComponent(template.label)}`}
                className="text-xs font-semibold text-luxury-champagne hover:text-luxury-gold transition-colors"
              >
                Or book your $99 60-Min Audit ($999/mo Guarantee) for {displayCompany} →
              </Link>
              <Link
                to={`/connect?mode=call&segment=${encodeURIComponent(industry)}&company=${encodeURIComponent(company.trim())}`}
                className="text-[11px] font-mono text-emerald-300 hover:text-emerald-200 transition-colors"
              >
                Want JAss to call your phone now? Open 10-Sec Direct Connect →
              </Link>
            </div>
          </form>
        </div>
      </div>
    </section>
  )
}
