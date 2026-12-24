import { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import { Calendar, User, Building2, Check, ArrowLeft, Loader2 } from 'lucide-react'
import { Link } from 'react-router-dom'
import SEO from '../components/SEO'
import { getAttributionSource, trackConversionEvent } from '../lib/analytics'
import { ViralReferralBox } from '../components/ViralReferralBox'

const API_BASE = import.meta.env.VITE_BOOKING_API || ''

const services = [
  { id: 'free_ai_consultation', name: 'Free 15-Min Triage Call', duration: '15 min', price: 'FREE', desc: 'Strategy call to map your top automation workflows' },
  { id: 'automation_blueprint', name: 'Automation Blueprint & 48h Prototype', duration: '60 min', price: '$99', desc: 'Deep-dive audit + live working prototype' },
  { id: 'ai_strategy_session', name: 'AI Strategy Session', duration: '45 min', price: 'FREE', desc: 'For teams ready to build — architecture + ROI' },
  { id: 'existing_client_checkin', name: 'Existing Client Check-in', duration: '30 min', price: 'FREE', desc: 'Progress review and next-phase planning' },
]

interface Slot {
  start: string
  end: string
  display: string
  day: string
  value: string
}

interface SlotsData {
  [date: string]: Slot[]
}

const generateFallbackSlots = (): SlotsData => {
  const fallback: SlotsData = {}
  const timeOptions = [
    { start: '10:00', end: '10:30', display: '10:00 AM' },
    { start: '11:00', end: '11:30', display: '11:00 AM' },
    { start: '13:00', end: '13:30', display: '1:00 PM' },
    { start: '14:00', end: '14:30', display: '2:00 PM' },
    { start: '15:00', end: '15:30', display: '3:00 PM' },
    { start: '16:00', end: '16:30', display: '4:00 PM' },
  ]
  const days = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat']
  const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']
  const curr = new Date()
  curr.setDate(curr.getDate() + 1)
  let count = 0
  while (count < 5) {
    const d = curr.getDay()
    if (d !== 0 && d !== 6) {
      const yyyy = curr.getFullYear()
      const mm = String(curr.getMonth() + 1).padStart(2, '0')
      const dd = String(curr.getDate()).padStart(2, '0')
      const key = `${yyyy}-${mm}-${dd}`
      const label = `${days[d]}, ${months[curr.getMonth()]} ${curr.getDate()}`
      fallback[key] = timeOptions.map(t => ({
        start: `${key}T${t.start}:00-04:00`,
        end: `${key}T${t.end}:00-04:00`,
        display: t.display,
        day: label,
        value: `${key} ${t.display}`
      }))
      count++
    }
    curr.setDate(curr.getDate() + 1)
  }
  return fallback
}

function getInitialBookingPrefill() {
  if (typeof window === 'undefined') {
    return { matchedServiceId: '', name: '', email: '', phone: '', company: '', interest: '' }
  }
  try {
    const params = new URLSearchParams(window.location.search)
    const savedRaw = localStorage.getItem('aidynamic_checkout_prefill')
    const saved = savedRaw ? (JSON.parse(savedRaw) as Record<string, string>) : {}

    const intentParam = params.get('intent') || ''
    const serviceParam = params.get('service') || ''
    let matchedServiceId = ''
    if (serviceParam.toLowerCase().includes('blueprint') || intentParam.includes('audit') || intentParam === 'paid_verified') {
      matchedServiceId = 'automation_blueprint'
    } else if (serviceParam.toLowerCase().includes('strategy') || intentParam.includes('training') || intentParam.includes('enterprise')) {
      matchedServiceId = 'ai_strategy_session'
    } else if (serviceParam.toLowerCase().includes('free')) {
      matchedServiceId = 'free_ai_consultation'
    }

    return {
      matchedServiceId,
      name: params.get('name') || saved.name || '',
      email: params.get('email') || saved.email || '',
      phone: params.get('phone') || saved.phone || '',
      company: params.get('company') || saved.company || '',
      interest: params.get('industry') || params.get('interest') || '',
    }
  } catch {
    return { matchedServiceId: '', name: '', email: '', phone: '', company: '', interest: '' }
  }
}

const Booking = ({ privateAssurance = false }: { privateAssurance?: boolean }) => {
  const [prefill] = useState(() => privateAssurance ? { matchedServiceId: 'free_ai_consultation', name: '', email: '', phone: '', company: '', interest: 'ai-assurance' } : getInitialBookingPrefill())
  const [step, setStep] = useState(prefill.matchedServiceId ? 2 : 1)
  const [agreedToTerms, setAgreedToTerms] = useState(false)
  const [formData, setFormData] = useState({
    service: prefill.matchedServiceId,
    name: prefill.name,
    email: prefill.email,
    company: prefill.company,
    phone: prefill.phone,
    interest: prefill.interest,
    budget: '',
    challenge: '',
    selected_slot: null as Slot | null
  })
  const [submitted, setSubmitted] = useState(false)
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState('')
  const [meetLink, setMeetLink] = useState('')
  const [slots, setSlots] = useState<SlotsData>({})
  const [slotsLoading, setSlotsLoading] = useState(true)
  const [selectedDay, setSelectedDay] = useState('')

  useEffect(() => {
    let active = true
    const loadAvailability = async () => {
      try {
        const res = await fetch(`${privateAssurance ? '' : API_BASE}/api/availability`).catch(() => null)
        if (!active) return
        if (res && res.ok) {
          const data = await res.json()
          if (!active) return
          if (data.slots && Object.keys(data.slots).length > 0) {
            setSlots(data.slots)
            const firstDay = Object.keys(data.slots)[0]
            if (firstDay) setSelectedDay(firstDay)
            return
          }
        }
        const fallback = privateAssurance ? {} : generateFallbackSlots()
        setSlots(fallback)
        const first = Object.keys(fallback)[0]
        if (first) setSelectedDay(first)
      } catch (err) {
        console.error('Failed to load slots:', err)
        if (!active) return
        const fallback = privateAssurance ? {} : generateFallbackSlots()
        setSlots(fallback)
        const first = Object.keys(fallback)[0]
        if (first) setSelectedDay(first)
      } finally {
        if (active) setSlotsLoading(false)
      }
    }
    loadAvailability()
    return () => {
      active = false
    }
  }, [privateAssurance])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setSubmitting(true)
    setError('')

    if (!formData.selected_slot) {
      setError('Please select a time slot.')
      setSubmitting(false)
      return
    }

    try {
      const payload = {
        name: formData.name,
        email: formData.email,
        company: formData.company,
        phone: formData.phone,
        service: privateAssurance ? 'AI Assurance Scoping Call' : formData.service,
        meeting_type: privateAssurance ? 'AI Assurance Scoping Call' : formData.service,
        date: formData.selected_slot?.day,
        time: formData.selected_slot?.display,
        interest: formData.interest,
        selected_slot: formData.selected_slot,
        budget: formData.budget,
        message: formData.interest === 'ai-assurance' ? 'AI Risk, Security & Governance Assessment scoping request' : formData.challenge,
        challenge: formData.interest === 'ai-assurance' ? '' : formData.challenge,
        source: privateAssurance ? 'AI Assurance website scoping request' : getAttributionSource('AI Dynamics Pro Website')
      }

      const res = await fetch(`${privateAssurance ? '' : API_BASE}/api/booking`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      })

      const data = await res.json()

      if (!data.success) {
        throw new Error(data.error || 'Failed to submit booking')
      }

      if (data.meet_link) {
        setMeetLink(data.meet_link)
      }

      if (!privateAssurance && formData.interest !== 'ai-assurance') {
      const params = new URLSearchParams(window.location.search)
      const batchId = params.get('batch_id') || sessionStorage.getItem('aidynamic_abandon_batch_id') || ''
      if (batchId) {
        fetch(`${API_BASE}/api/checkout`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          keepalive: true,
          body: JSON.stringify({ action: 'cancel_abandon', batch_id: batchId })
        }).catch(() => {})
      }

      const nameParts = formData.name.trim().split(/\s+/)
      trackConversionEvent({
        eventName: 'Schedule',
        contentName: formData.service || 'AI Consultation',
        email: formData.email,
        phone: formData.phone,
        firstName: nameParts[0],
        lastName: nameParts.slice(1).join(' '),
      })
      }

      setSubmitted(true)
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : ''
      setError(message || 'Something went wrong. Please try again or call +1 (786) 643-2099.')
    } finally {
      setSubmitting(false)
    }
  }

  if (submitted) {
    return (
      <div className="min-h-screen bg-gradient-to-b from-dark via-dark-50 to-dark flex items-center justify-center px-4">
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          className="max-w-md w-full text-center"
        >
          <div className="w-20 h-20 bg-green-500/20 rounded-full flex items-center justify-center mx-auto mb-6">
            <Check className="w-10 h-10 text-green-400" />
          </div>
          <h1 className="text-3xl font-bold text-white mb-4 font-serif">{privateAssurance ? 'Scoping request received' : 'Booking Confirmed'}</h1>
          <p className="text-luxury-silver mb-6">
            Thanks, {formData.name}! {privateAssurance ? 'Your AI assurance scoping request has been received.' : <>Your <strong className="text-luxury-gold">{formData.service}</strong> is scheduled.</>}
          </p>
          {meetLink && (
            <div className="mb-6 p-4 bg-white/5 rounded-xl border border-luxury-gold/30">
              <p className="text-luxury-gold text-sm mb-2">Your Google Meet link</p>
              <a href={meetLink} target="_blank" rel="noopener noreferrer" className="text-white underline break-all hover:text-luxury-gold transition-colors">
                {meetLink}
              </a>
              {!privateAssurance && <p className="text-luxury-silver/60 text-xs mt-2">Also sent to {formData.email}</p>}
            </div>
          )}
          <p className="text-luxury-silver/60 text-sm mb-8">
            {privateAssurance ? 'We will confirm details separately. For assistance, call +1 (786) 643-2099.' : 'A calendar invite has been sent to your email. If you need to reschedule, reply to the confirmation email or call +1 (786) 643-2099.'}
          </p>
          {!privateAssurance && <div className="mb-8">
            <ViralReferralBox referrerName={formData.name} referrerEmail={formData.email} />
          </div>}
          <Link to="/" className="btn-primary inline-flex items-center gap-2">
            <ArrowLeft className="w-5 h-5" />
            Back to Home
          </Link>
        </motion.div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gradient-to-b from-dark via-dark-50 to-dark">
      <SEO
        title="Book an AI Discovery & Architecture Session | AI Dynamic Pro"
        description="Schedule a 30-minute technical discovery session with AI Dynamic Pro to map out your custom AI voice receptionists, computer vision, and workflow automation."
        canonical="https://www.aidynamic.pro/booking"
        noindex={privateAssurance}
      />
      {/* Header */}
      <header className="border-b border-white/10">
        <div className="max-w-7xl mx-auto px-4 py-4 flex items-center justify-between">
          <Link to="/" className="flex items-center gap-2 text-white hover:text-luxury-gold transition-colors">
            <ArrowLeft className="w-5 h-5" />
            <span className="font-bold">AI Dynamics</span>
          </Link>
          <span className="text-luxury-gold text-sm">Book a Free Call</span>
        </div>
      </header>

      <main className="max-w-2xl mx-auto px-4 py-12">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
        >
          <h1 className="text-4xl font-bold text-white mb-2 font-serif text-center">{privateAssurance ? 'Request an AI Assurance Scoping Call' : 'Book Your Embedded AI Session'}</h1>
          <p className="text-luxury-silver text-center mb-6">
            Available Monday–Friday, 10:00 AM – 5:00 PM EST · We Come To You, Build Custom Apps &amp; Train Your Staff Until Gold
          </p>

          {/* Direct Miami Line & WhatsApp Callout */}
          <div className="mb-10 p-4 rounded-xl border border-luxury-gold/30 bg-gradient-to-r from-luxury-gold/15 via-luxury-gold/5 to-transparent flex flex-col sm:flex-row items-center justify-between gap-3 text-center sm:text-left shadow-lg">
            <div>
              <span className="text-xs font-bold text-luxury-gold uppercase tracking-wider block">Prefer Instant Direct Contact?</span>
              <span className="text-xs text-luxury-champagne">Call or WhatsApp Jasmel Acosta directly in Miami at +1 (786) 643-2099:</span>
            </div>
            <div className="flex items-center gap-2 shrink-0">
              <a
                href="tel:+17866432099"
                className="px-3.5 py-2 rounded-lg bg-luxury-gold text-dark font-bold text-xs hover:brightness-110 transition-all shadow-md"
              >
                📞 Call (786) 643-2099
              </a>
              {!privateAssurance && <a
                href="https://wa.me/17866432099?text=Hello%20Jasmel!%20I%20would%20like%20to%20book%20an%20AI%20Workflow%20Audit."
                target="_blank"
                rel="noopener noreferrer"
                className="px-3.5 py-2 rounded-lg bg-emerald-500 text-dark font-bold text-xs hover:brightness-110 transition-all shadow-md"
              >
                💬 WhatsApp
              </a>}
            </div>
          </div>

          {/* Progress */}
          <div className="flex items-center justify-center gap-4 mb-10">
            <div className={`w-10 h-10 rounded-full flex items-center justify-center font-bold ${step >= 1 ? 'bg-luxury-gold text-dark' : 'bg-white/10 text-white/40'}`}>1</div>
            <div className={`w-16 h-0.5 ${step >= 2 ? 'bg-luxury-gold' : 'bg-white/10'}`} />
            <div className={`w-10 h-10 rounded-full flex items-center justify-center font-bold ${step >= 2 ? 'bg-luxury-gold text-dark' : 'bg-white/10 text-white/40'}`}>2</div>
            <div className={`w-16 h-0.5 ${step >= 3 ? 'bg-luxury-gold' : 'bg-white/10'}`} />
            <div className={`w-10 h-10 rounded-full flex items-center justify-center font-bold ${step >= 3 ? 'bg-luxury-gold text-dark' : 'bg-white/10 text-white/40'}`}>3</div>
          </div>

          <form onSubmit={handleSubmit}>
            {/* Step 1: Service */}
            {step === 1 && (
              <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }}>
                <h2 className="text-xl font-bold text-white mb-6 flex items-center gap-2">
                  <Building2 className="w-5 h-5 text-luxury-gold" />
                  Select a Service
                </h2>
                <div className="space-y-3">
                  {services.map((service) => (
                    <button
                      key={service.id}
                      type="button"
                      onClick={() => {
                        setFormData({ ...formData, service: service.id })
                        setStep(2)
                      }}
                      className={`w-full text-left p-4 rounded-xl border transition-all ${
                        formData.service === service.id
                          ? 'border-luxury-gold bg-luxury-gold/10'
                          : 'border-white/10 hover:border-luxury-gold/30'
                      }`}
                    >
                      <div className="flex items-center justify-between">
                        <div>
                          <p className="text-white font-semibold">{service.name}</p>
                          <p className="text-luxury-silver text-sm">{service.desc}</p>
                          <p className="text-luxury-silver/60 text-xs mt-1">{service.duration}</p>
                        </div>
                        <div className="text-right">
                          <span className="text-luxury-gold font-bold">{service.price}</span>
                          {formData.service === service.id && (
                            <Check className="w-5 h-5 text-luxury-gold ml-auto mt-1" />
                          )}
                        </div>
                      </div>
                    </button>
                  ))}
                </div>
              </motion.div>
            )}

            {/* Step 2: Date & Time */}
            {step === 2 && (
              <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }}>
                <h2 className="text-xl font-bold text-white mb-6 flex items-center gap-2">
                  <Calendar className="w-5 h-5 text-luxury-gold" />
                  {privateAssurance ? 'Choose a preferred time (subject to confirmation)' : 'Pick a Time Slot'}
                </h2>

                {slotsLoading ? (
                  <div className="flex items-center justify-center py-12">
                    <Loader2 className="w-8 h-8 text-luxury-gold animate-spin" />
                    <span className="ml-3 text-luxury-silver">Loading availability...</span>
                  </div>
                ) : Object.keys(slots).length === 0 ? (
                  <div className="text-center py-12">
                    <p className="text-luxury-silver">No available slots. Please contact us directly.</p>
                    <p className="text-luxury-gold mt-2">+1 (786) 643-2099</p>
                  </div>
                ) : (
                  <>
                    {/* Day selector */}
                    <div className="flex gap-2 overflow-x-auto pb-2 mb-4">
                      {Object.entries(slots).map(([date, daySlots]) => (
                        <button
                          key={date}
                          type="button"
                          onClick={() => {
                            setSelectedDay(date)
                            setFormData({ ...formData, selected_slot: null })
                          }}
                          className={`px-4 py-2 rounded-lg text-sm border whitespace-nowrap transition-all ${
                            selectedDay === date
                              ? 'border-luxury-gold bg-luxury-gold/20 text-luxury-gold'
                              : 'border-white/10 text-luxury-silver hover:border-luxury-gold/30'
                          }`}
                        >
                          {daySlots[0]?.day || date}
                        </button>
                      ))}
                    </div>

                    {/* Time slots */}
                    {selectedDay && slots[selectedDay] && (
                      <div className="grid grid-cols-3 sm:grid-cols-4 gap-2 mb-6">
                        {slots[selectedDay].map((slot) => (
                          <button
                            key={slot.value}
                            type="button"
                            onClick={() => setFormData({ ...formData, selected_slot: slot })}
                            className={`px-3 py-2 rounded-lg text-sm border transition-all ${
                              formData.selected_slot?.value === slot.value
                                ? 'border-luxury-gold bg-luxury-gold/20 text-luxury-gold'
                                : 'border-white/10 text-luxury-silver hover:border-luxury-gold/30'
                            }`}
                          >
                            {slot.display}
                          </button>
                        ))}
                      </div>
                    )}
                  </>
                )}

                <div className="flex gap-3">
                  <button
                    type="button"
                    onClick={() => privateAssurance ? window.location.assign('/services/ai-assurance') : setStep(1)}
                    className="px-6 py-3 rounded-xl border border-white/10 text-white hover:bg-white/5 transition-all"
                  >
                    Back
                  </button>
                  <button
                    type="button"
                    disabled={!formData.selected_slot}
                    onClick={() => setStep(3)}
                    className="flex-1 btn-primary disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    Continue
                  </button>
                </div>
              </motion.div>
            )}

            {/* Step 3: Your Details */}
            {step === 3 && (
              <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }}>
                <h2 className="text-xl font-bold text-white mb-6 flex items-center gap-2">
                  <User className="w-5 h-5 text-luxury-gold" />
                  Your Details
                </h2>

                <div className="space-y-4 mb-6">
                  <div>
                    <label className="text-luxury-silver text-sm mb-2 block">Full Name *</label>
                    <input
                      type="text"
                      required
                      value={formData.name}
                      onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                      placeholder="John Doe"
                      className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-white focus:border-luxury-gold focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="text-luxury-silver text-sm mb-2 block">Email *</label>
                    <input
                      type="email"
                      required
                      value={formData.email}
                      onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                      placeholder="john@company.com"
                      className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-white focus:border-luxury-gold focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="text-luxury-silver text-sm mb-2 block">Company</label>
                    <input
                      type="text"
                      value={formData.company}
                      onChange={(e) => setFormData({ ...formData, company: e.target.value })}
                      placeholder="Your Company"
                      className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-white focus:border-luxury-gold focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="text-luxury-silver text-sm mb-2 block">Phone</label>
                    <input
                      type="tel"
                      value={formData.phone}
                      onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                      placeholder="+1 (555) 000-0000"
                      className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-white focus:border-luxury-gold focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="text-luxury-silver text-sm mb-2 block">What AI solution interests you?</label>
                    <select
                      value={formData.interest}
                      disabled={privateAssurance}
                      onChange={(e) => setFormData({ ...formData, interest: e.target.value })}
                      className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-white focus:border-luxury-gold focus:outline-none"
                    >
                      <option value="" className="bg-dark">Select one...</option>
                      <option value="process-automation" className="bg-dark">AI Process Automation</option>
                      <option value="customer-service" className="bg-dark">Intelligent Customer Service</option>
                      <option value="document-intelligence" className="bg-dark">Document Intelligence</option>
                      <option value="predictive-analytics" className="bg-dark">Predictive Analytics</option>
                      <option value="workflow-integration" className="bg-dark">Workflow Integration</option>
                      <option value="viral-content" className="bg-dark">Viral Content Automation</option>
                      {privateAssurance && <option value="ai-assurance" className="bg-dark">AI Risk, Security &amp; Governance Assessment</option>}
                      <option value="not-sure" className="bg-dark">Not sure yet — let's discuss</option>
                    </select>
                  </div>
                  <div>
                    <label className="text-luxury-silver text-sm mb-2 block">Estimated Budget</label>
                    <select
                      value={formData.budget}
                      onChange={(e) => setFormData({ ...formData, budget: e.target.value })}
                      className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-white focus:border-luxury-gold focus:outline-none"
                    >
                      <option value="" className="bg-dark">Select range...</option>
                      <option value="under-2k" className="bg-dark">Under $2,000</option>
                      <option value="2k-5k" className="bg-dark">$2,000 – $5,000</option>
                      <option value="5k-10k" className="bg-dark">$5,000 – $10,000</option>
                      <option value="10k+" className="bg-dark">$10,000+</option>
                      <option value="not-sure" className="bg-dark">Not sure yet</option>
                    </select>
                  </div>
                  {formData.interest === 'ai-assurance' ? (
                    <p className="text-sm text-luxury-silver">We will discuss your workflow objectives during the scoping call. Please do not share patient information, credentials, secrets or confidential files.</p>
                  ) : (
                  <div>
                    <label className="text-luxury-silver text-sm mb-2 block">Biggest workflow challenge?</label>
                    <textarea
                      value={formData.challenge}
                      onChange={(e) => setFormData({ ...formData, challenge: e.target.value })}
                      placeholder="Tell us about your most time-consuming manual task..."
                      rows={4}
                      className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-white focus:border-luxury-gold focus:outline-none resize-none"
                    />
                  </div>
                  )}

                  {/* Legal Consent Checkbox (TCPA / FTSA / Terms & Privacy) */}
                  <label className="flex items-start gap-3 p-3.5 rounded-xl bg-white/[0.03] border border-white/10 cursor-pointer hover:border-luxury-gold/30 transition-colors">
                    <input
                      type="checkbox"
                      required
                      checked={agreedToTerms}
                      onChange={(e) => setAgreedToTerms(e.target.checked)}
                      className="mt-1 w-4 h-4 rounded border-white/20 bg-dark text-luxury-gold focus:ring-luxury-gold shrink-0"
                    />
                    <span className="text-xs text-luxury-silver leading-relaxed">
                      I agree to the{' '}
                      <Link to="/terms" target="_blank" className="text-luxury-gold hover:underline font-medium">
                        Terms of Service
                      </Link>{' '}
                      and{' '}
                      <Link to="/privacy" target="_blank" className="text-luxury-gold hover:underline font-medium">
                        Privacy Policy
                      </Link>
                      {privateAssurance ? ', and consent to use of my business contact details to respond to and coordinate this scoping request. Please do not provide patient records, credentials or confidential data. *' : ', and provide express written consent to receive appointment confirmations and follow-up communications via email, phone call, or SMS/text (including automated or AI-assisted voice/messages) from AI Dynamic Pro. Reply STOP to opt out anytime. *'}
                    </span>
                  </label>
                </div>

                <div className="flex gap-3">
                  <button
                    type="button"
                    onClick={() => setStep(2)}
                    className="px-6 py-3 rounded-xl border border-white/10 text-white hover:bg-white/5 transition-all"
                  >
                    Back
                  </button>
                  <button
                    type="submit"
                    disabled={!formData.name || !formData.email || !agreedToTerms || submitting}
                    className="flex-1 btn-primary disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    {submitting ? (
                      <span className="flex items-center gap-2">
                        <Loader2 className="w-4 h-4 animate-spin" />
                        Booking...
                      </span>
                    ) : (
                      <>
                        <Calendar className="w-5 h-5" />
                        {privateAssurance ? 'Submit scoping request' : 'Confirm Booking'}
                      </>
                    )}
                  </button>
                </div>
                {error && (
                  <p className="mt-4 p-3 bg-red-500/10 border border-red-500/30 rounded-xl text-red-400 text-sm text-center">
                    {error}
                  </p>
                )}
              </motion.div>
            )}
          </form>

          {/* Summary */}
          {formData.service && (
            <div className="mt-8 p-4 bg-white/5 rounded-xl border border-white/10">
              <p className="text-luxury-silver text-sm">{privateAssurance ? 'Scoping request summary' : 'Booking Summary'}</p>
              <p className="text-white font-semibold">{services.find(s => s.id === formData.service)?.name}</p>
              {formData.selected_slot && (
                <p className="text-luxury-gold text-sm">{formData.selected_slot.day} at {formData.selected_slot.display}</p>
              )}
            </div>
          )}
        </motion.div>
      </main>
    </div>
  )
}

export default Booking
