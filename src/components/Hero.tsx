import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { ArrowRight, ExternalLink, Mail, Phone, PhoneCall, Play, ShieldCheck, Volume2 } from 'lucide-react'
import { AnalyticsEvents } from '../lib/analytics'
import { PendulumHero } from './PendulumHero'

interface HeroServiceOption {
  id: string
  num: string
  shortTitle: string
  price: string
  detail: string
  ctaLabel: string
  ctaHref: string
}

const SERVICE_OPTIONS: HeroServiceOption[] = [
  {
    id: 'audit_99',
    num: '01',
    shortTitle: '$99 On-Site Office / HQ Visit + 48h Prototype',
    price: '$99',
    detail:
      'We come directly to your office or headquarters (or start with a free phone call), dissect bottlenecks, map how to reach your target population better, and ship a working custom AI prototype in 48h. Save $999+/mo documented or pay $0.',
    ctaLabel: 'Book $99 Office / HQ Visit',
    ctaHref: '/offer?offer=audit_99',
  },
  {
    id: 'training_497',
    num: '02',
    shortTitle: 'Hands-On Staff Training Until Everyone Knows It',
    price: '$497',
    detail:
      'On-site in South Florida or live interactive bootcamp (up to 15 staff): role-by-role SOPs so 1 employee produces the output of 5—we do not leave until your team runs it cold.',
    ctaLabel: 'Book $497 Staff AI Bootcamp',
    ctaHref: '/offer?offer=training_497',
  },
  {
    id: 'turnkey_997',
    num: '03',
    shortTitle: 'Custom App & 24/7 Bilingual AI Implementation',
    price: '$997',
    detail:
      'Custom-built app, workflow automation, or 24/7 EN/ES voice & WhatsApp AI wired into your CRM/EHR ($997 turnkey or $297/mo managed)—launched in 7–14 days with full staff mastery.',
    ctaLabel: 'Deploy $997 Turnkey App & AI',
    ctaHref: '/offer?offer=turnkey_997',
  },
  {
    id: 'enterprise_4900',
    num: '04',
    shortTitle: 'Full Company AI Takeover & Custom App Suite',
    price: '$4,900+',
    detail:
      'End-to-end embedded engineering: multi-department custom apps, vision/RAG pipelines, target-market conversion optimization & complete workforce certification until you are Gold.',
    ctaLabel: 'Commission Enterprise Build',
    ctaHref: '/offer?offer=enterprise_4900',
  },
]

const LIVE_PROOF_LINKS = [
  { name: 'Medical Billing MB', url: 'https://medicalbillingmb.com' },
  { name: 'PocketScribe AI', url: 'https://aiscribers.com' },
  { name: 'Hotel Rate Intel', url: 'https://hotelrateintel.com' },
]

const AI_DYNAMIC_QUESTIONS = [
  { text: 'Missing calls?', link: '/#call-simulator' },
  { text: 'Wasting payroll?', link: '/offer?offer=audit_99' },
  { text: 'Need an app?', link: '/offer?offer=turnkey_997' },
  { text: 'Staff behind?', link: '/offer?offer=training_497' },
  { text: 'Slow quotes?', link: '/projects' },
  { text: 'Need Spanish AI?', link: '/latam' },
]

const AI_DYNAMIC_COLORS = {
  bg: '#07070c',
  ink: '#8a7348',
  paper: '#f7e7ce',
  tile: '#101018',
  bg2: '#c9a96e',
}

export default function Hero() {
  const [selectedOptionIdx, setSelectedOptionIdx] = useState(0)
  const [voiceLang, setVoiceLang] = useState<'en' | 'es'>('en')
  const [isPlayingAudio, setIsPlayingAudio] = useState(false)
  const audioRef = useRef<HTMLAudioElement | null>(null)

  useEffect(() => {
    return () => {
      if (audioRef.current) {
        audioRef.current.pause()
        audioRef.current = null
      }
    }
  }, [])

  const stopAudio = () => {
    if (audioRef.current) {
      audioRef.current.pause()
      audioRef.current.currentTime = 0
      audioRef.current = null
    }
    setIsPlayingAudio(false)
  }

  const playDemoForLang = (lang: 'en' | 'es') => {
    stopAudio()
    const audio = new Audio(
      lang === 'es' ? '/audio/sofia_call_answer_es.mp3' : '/audio/sofia_call_answer_en.mp3'
    )
    audioRef.current = audio
    audio.onplay = () => setIsPlayingAudio(true)
    audio.onended = () => setIsPlayingAudio(false)
    audio.onerror = () => setIsPlayingAudio(false)
    audio.play().catch(() => setIsPlayingAudio(false))
    AnalyticsEvents.playVoiceDemo(`hero_sofia_${lang}`)
  }

  const toggleVoiceDemo = () => {
    if (isPlayingAudio) {
      stopAudio()
      return
    }
    playDemoForLang(voiceLang)
  }

  const switchVoiceLang = (lang: 'en' | 'es') => {
    setVoiceLang(lang)
    if (isPlayingAudio) {
      playDemoForLang(lang)
    }
  }

  const activeOption = SERVICE_OPTIONS[selectedOptionIdx]

  return (
    <div id="hero" className="w-full bg-[#040407] text-white">
      {/* Upper Full-Viewport 3D Pendulum Wiper Hero */}
      <PendulumHero
        questions={AI_DYNAMIC_QUESTIONS}
        answer="We got you."
        answerLink="/offer?offer=audit_99"
        colors={AI_DYNAMIC_COLORS}
        cordColor="#c9a96e"
        wipe={true}
        speed={1}
        tileScale={1.05}
        letters="AI"
        logo="/ai-dynamic-tile-logo.svg"
        uppercase={true}
        font="'Archivo', 'Inter', system-ui, sans-serif"
        tracking="-0.035em"
      >
        <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-[#07070c]/90 border border-[#c9a96e]/50 backdrop-blur-md shadow-lg">
          <span className="w-1.5 h-1.5 rounded-full bg-[#c9a96e] animate-pulse" />
          <span className="text-[10px] sm:text-xs font-mono tracking-[0.16em] uppercase text-[#f7e7ce]">
            Embedded AI Developers · We Come To You · Trained Until Gold
          </span>
        </div>

        <div className="flex flex-wrap items-center justify-center gap-2 sm:gap-2.5">
          <Link
            to="/booking?service=free_ai_consultation"
            onClick={() => AnalyticsEvents.clickBooking('Free Phone Consultation', 'hero_free_call')}
            className="px-4 sm:px-5 py-2.5 rounded-full bg-[#07070c]/92 border border-[#c9a96e]/70 text-[#f7e7ce] font-bold text-xs sm:text-sm tracking-wide inline-flex items-center gap-2 shadow-[0_8px_30px_rgba(0,0,0,0.45)] hover:bg-[#07070c] transition-all whitespace-nowrap"
          >
            <Phone className="w-3.5 h-3.5 text-[#c9a96e] shrink-0" />
            <span>Free Phone Call</span>
          </Link>

          <Link
            to="/offer?offer=audit_99"
            onClick={() => AnalyticsEvents.clickBooking('$99 On-Site Office Visit + 48h Prototype', 'hero_primary')}
            className="px-4 sm:px-5 py-2.5 rounded-full bg-[#c9a96e] text-[#050507] font-bold text-xs sm:text-sm tracking-wide inline-flex items-center gap-2 shadow-[0_8px_30px_rgba(0,0,0,0.45)] hover:bg-[#d8bc85] transition-all whitespace-nowrap"
          >
            <span>$99 Office / HQ Visit + 48h Prototype</span>
            <ArrowRight className="w-4 h-4 shrink-0" />
          </Link>

          <div className="inline-flex items-center rounded-full border border-[#c9a96e]/45 bg-[#07070c]/90 backdrop-blur-xl p-1 shadow-lg">
            <button
              type="button"
              onClick={toggleVoiceDemo}
              className="px-3 py-1.5 rounded-full hover:bg-white/[0.08] text-[#f7e7ce] text-xs font-medium inline-flex items-center gap-1.5 transition-all whitespace-nowrap cursor-pointer"
            >
              {isPlayingAudio ? (
                <Volume2 className="w-3.5 h-3.5 text-[#c9a96e] animate-pulse" />
              ) : (
                <Play className="w-3.5 h-3.5 text-[#c9a96e] fill-current" />
              )}
              <span>{isPlayingAudio ? 'Playing Sofía' : 'Hear Voice AI'}</span>
            </button>
            <div className="flex items-center gap-0.5 pr-1 pl-1 border-l border-white/15">
              {(['en', 'es'] as const).map((lang) => (
                <button
                  key={lang}
                  type="button"
                  onClick={() => switchVoiceLang(lang)}
                  className={`px-2 py-0.5 rounded-full text-[10px] font-mono uppercase transition-all cursor-pointer ${
                    voiceLang === lang
                      ? 'bg-[#c9a96e] text-[#050507] font-bold'
                      : 'text-white/65 hover:text-white'
                  }`}
                >
                  {lang}
                </button>
              ))}
            </div>
          </div>
        </div>
      </PendulumHero>

      {/* Transparent 4-Tier Service Selector & Direct Connect Bar — Unified Pendulum Gold (#c9a96e) */}
      <div
        id="services"
        className="relative z-10 border-y border-[#07070c]/20 bg-[#c9a96e] text-[#07070c] py-8 sm:py-10 px-5 sm:px-8"
      >
        <div className="max-w-7xl mx-auto">
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 mb-5">
            <div className="max-w-3xl">
              <div className="text-[11px] font-mono font-bold uppercase tracking-[0.16em] text-[#07070c]/75 mb-1.5">
                Miami &amp; South Florida · Bilingual EN/ES · Human-Reviewed AI
              </div>
              <h2 className="text-2xl sm:text-3xl font-sans font-extrabold tracking-tight text-[#07070c] leading-tight">
                Stop Losing Hours to Paperwork and Missed Calls — We Build the AI. Your Staff Learns to Run It.
              </h2>
              <p className="text-sm text-[#07070c]/85 mt-1.5 leading-relaxed">
                Start with a free 15-minute phone triage or a $99 on-site office / HQ visit with a 48-hour working prototype, backed by our{' '}
                <strong className="font-bold text-[#07070c]">$999+/mo documented savings guarantee</strong> — or you pay $0.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 text-xs text-[#07070c]/85 shrink-0">
              <span className="inline-flex items-center gap-1.5 font-mono font-bold text-[11px] text-[#07070c]">
                <ShieldCheck className="w-3.5 h-3.5 text-[#07070c]" />
                LIVE DEPLOYMENTS:
              </span>
              {LIVE_PROOF_LINKS.map((p) => (
                <a
                  key={p.name}
                  href={p.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 text-xs font-semibold text-[#07070c] hover:opacity-75 underline underline-offset-4 transition-opacity"
                >
                  <span>{p.name}</span>
                  <ExternalLink className="w-3 h-3 text-[#07070c]" />
                </a>
              ))}
            </div>
          </div>

          {/* Direct Contact & Free Consultation Action Row */}
          <div className="flex flex-wrap items-center gap-2 sm:gap-2.5 mb-5">
            <Link
              to="/booking?service=free_ai_consultation"
              onClick={() => AnalyticsEvents.clickBooking('Free Over-the-Phone Consultation', 'services_bar')}
              className="px-4 py-2.5 rounded-xl bg-[#07070c] text-[#f7e7ce] font-bold text-xs sm:text-sm inline-flex items-center gap-2 hover:bg-[#141420] transition-all shadow-md"
            >
              <Phone className="w-3.5 h-3.5 text-[#c9a96e]" />
              <span>Free Over-the-Phone Consultation</span>
            </Link>

            <Link
              to="/connect?mode=call"
              onClick={() => AnalyticsEvents.clickBooking('Call Me', 'services_bar')}
              className="px-4 py-2.5 rounded-xl bg-[#07070c]/90 text-white font-semibold text-xs sm:text-sm inline-flex items-center gap-2 hover:bg-[#07070c] transition-all"
            >
              <PhoneCall className="w-3.5 h-3.5 text-[#c9a96e]" />
              <span>Call Me</span>
            </Link>

            <a
              href="tel:+17866432099"
              className="px-4 py-2.5 rounded-xl border-2 border-[#07070c] bg-[#f7e7ce]/45 text-[#07070c] font-bold text-xs sm:text-sm inline-flex items-center gap-2 hover:bg-[#f7e7ce]/75 transition-all"
            >
              <Phone className="w-3.5 h-3.5" />
              <span>I&apos;ll Call You · (786) 643-2099</span>
            </a>

            <a
              href="mailto:jasmel@aidynamic.pro"
              className="px-4 py-2.5 rounded-xl border border-[#07070c]/40 bg-transparent text-[#07070c] font-semibold text-xs sm:text-sm inline-flex items-center gap-2 hover:bg-[#07070c]/10 transition-all"
            >
              <Mail className="w-3.5 h-3.5" />
              <span>Email Me · jasmel@aidynamic.pro</span>
            </a>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5 mb-3">
            {SERVICE_OPTIONS.map((opt, idx) => {
              const selected = idx === selectedOptionIdx
              return (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => setSelectedOptionIdx(idx)}
                  className={`text-left px-3.5 py-3 rounded-xl border transition-all cursor-pointer ${
                    selected
                      ? 'border-[#07070c] bg-[#07070c] text-white shadow-[0_10px_28px_rgba(7,7,12,0.32)] ring-2 ring-[#07070c]/30'
                      : 'border-[#07070c]/20 bg-[#07070c]/88 text-white hover:bg-[#07070c]'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2 mb-1">
                    <span className="text-[10px] font-mono font-bold text-[#c9a96e]">
                      OPTION {opt.num}
                    </span>
                    <span className="text-xs font-mono font-bold text-white tabular-nums">
                      {opt.price}
                    </span>
                  </div>
                  <div className="text-xs font-semibold text-[#f7e7ce] leading-snug">
                    {opt.shortTitle}
                  </div>
                </button>
              )
            })}
          </div>

          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 bg-[#07070c] border border-[#07070c] rounded-xl px-4 py-3 shadow-lg">
            <p className="text-xs sm:text-sm text-[#f7e7ce]/95 leading-relaxed">
              <strong className="text-[#c9a96e]">Option {activeOption.num}:</strong> {activeOption.detail}
            </p>
            <Link
              to={activeOption.ctaHref}
              onClick={() => AnalyticsEvents.clickBooking(activeOption.ctaLabel, 'hero_option_strip')}
              className="shrink-0 px-4 py-2 rounded-full bg-[#c9a96e] text-[#050507] font-bold text-xs inline-flex items-center gap-1.5 hover:bg-[#d8bc85] transition-all whitespace-nowrap"
            >
              <span>{activeOption.ctaLabel}</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        </div>
      </div>
    </div>
  )
}
