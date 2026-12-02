import { useEffect } from 'react'
import { Link } from 'react-router-dom'
import { ArrowRight, Phone } from 'lucide-react'
import SEO from '../../components/SEO'
import Navigation from '../../components/Navigation'
import Footer from '../../components/Footer'
import { SERVICE_AUDIT_META, SERVICE_AUDIT_SECTIONS } from '../../data/humanInTheLoopContent'

export default function AIAuditService() {
  useEffect(() => {
    window.scrollTo(0, 0)
  }, [])

  const schema = {
    '@context': 'https://schema.org',
    '@type': 'Service',
    name: SERVICE_AUDIT_META.headline,
    description: SERVICE_AUDIT_META.description,
    serviceType: 'Healthcare AI Audit and Human-in-the-Loop Quality',
    provider: {
      '@type': 'Organization',
      name: 'AI Dynamics',
      url: 'https://www.aidynamic.pro',
      telephone: '+1-786-643-2099',
    },
    areaServed: {
      '@type': 'City',
      name: 'Miami',
    },
    url: `https://www.aidynamic.pro${SERVICE_AUDIT_META.slug}`,
  }

  return (
    <div className="min-h-screen bg-[#0a0a0f] text-white flex flex-col">
      <SEO
        title={SERVICE_AUDIT_META.title}
        description={SERVICE_AUDIT_META.description}
        canonical={`https://www.aidynamic.pro${SERVICE_AUDIT_META.slug}`}
        schema={schema}
      />

      <Navigation />

      <main className="flex-1 pt-32 pb-20 px-4 sm:px-6 lg:px-8">
        <div className="max-w-4xl mx-auto">
          <header className="mb-12 pb-8 border-b border-white/10">
            <p className="text-xs font-mono uppercase tracking-[0.2em] text-[#b78bff] mb-3">
              AI Dynamics Service
            </p>
            <h1 className="text-3xl sm:text-5xl font-serif font-bold text-white leading-tight mb-6">
              {SERVICE_AUDIT_META.headline}
            </h1>
            <h2 className="text-xl sm:text-2xl font-serif text-[#c7a6ff] mb-6">
              {SERVICE_AUDIT_SECTIONS.introHeading}
            </h2>
            <div className="space-y-4">
              {SERVICE_AUDIT_SECTIONS.introParagraphs.map((p, idx) => (
                <p key={idx} className="text-base sm:text-lg text-zinc-200 leading-relaxed">
                  {p}
                </p>
              ))}
            </div>
            <div className="mt-8 flex flex-col sm:flex-row gap-4">
              <Link
                to="/booking?service=free_ai_consultation"
                className="inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-xl bg-[#863bff] hover:bg-[#7329eb] text-white text-sm font-semibold transition-colors"
              >
                <span>Book the free 15 minute call</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
              <a
                href="tel:+17866432099"
                className="inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-xl border border-white/20 hover:border-[#863bff] text-white text-sm font-semibold transition-colors"
              >
                <Phone className="w-4 h-4 text-[#b78bff]" />
                <span>+1-786-643-2099</span>
              </a>
            </div>
          </header>

          <section className="space-y-4 mb-12">
            <h2 className="text-2xl sm:text-3xl font-serif font-bold text-white">
              {SERVICE_AUDIT_SECTIONS.whatYouGetHeading}
            </h2>
            {SERVICE_AUDIT_SECTIONS.whatYouGetParagraphs.map((p, idx) => (
              <p key={idx} className="text-base sm:text-lg text-zinc-200 leading-relaxed">
                {p}
              </p>
            ))}
          </section>

          <section className="space-y-4 mb-12 p-6 sm:p-8 rounded-2xl bg-white/[0.02] border border-white/10">
            <h2 className="text-2xl sm:text-3xl font-serif font-bold text-white">
              {SERVICE_AUDIT_SECTIONS.whyUsHeading}
            </h2>
            {SERVICE_AUDIT_SECTIONS.whyUsParagraphs.map((p, idx) => (
              <p key={idx} className="text-base sm:text-lg text-zinc-200 leading-relaxed">
                {p}
              </p>
            ))}
          </section>

          {/* The 20 cases linked to the test set page */}
          <section className="space-y-5 mb-12">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
              <h2 className="text-2xl sm:text-3xl font-serif font-bold text-white">
                {SERVICE_AUDIT_SECTIONS.casesHeading}
              </h2>
              <Link
                to="/blog/human-in-the-loop-test-set"
                className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#b78bff] hover:text-white transition-colors"
              >
                <span>Read the full 20 case test set</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
            <p className="text-base text-zinc-300">{SERVICE_AUDIT_SECTIONS.casesIntro}</p>
            <ul className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {SERVICE_AUDIT_SECTIONS.casesBullets.map((item, idx) => (
                <li key={idx}>
                  <Link
                    to="/blog/human-in-the-loop-test-set"
                    className="block p-3.5 rounded-xl bg-white/[0.02] border border-white/10 hover:border-[#863bff]/70 text-sm text-zinc-200 hover:text-white transition-colors"
                  >
                    {idx + 1}. {item}
                  </Link>
                </li>
              ))}
            </ul>
            <p className="text-base text-zinc-200 leading-relaxed">
              {SERVICE_AUDIT_SECTIONS.casesOutro}{' '}
              <Link
                to="/blog/human-in-the-loop-test-set"
                className="text-[#b78bff] underline underline-offset-4 hover:text-white"
              >
                Open the 20 case test set
              </Link>
              .
            </p>
          </section>

          <section className="space-y-4 mb-12 p-6 sm:p-8 rounded-2xl border border-[#863bff]/40 bg-[#863bff]/[0.06]">
            <h2 className="text-2xl sm:text-3xl font-serif font-bold text-white">
              {SERVICE_AUDIT_SECTIONS.pricingHeading}
            </h2>
            {SERVICE_AUDIT_SECTIONS.pricingParagraphs.map((p, idx) => (
              <p key={idx} className="text-base sm:text-lg text-zinc-200 leading-relaxed">
                {p}
              </p>
            ))}
          </section>

          <section className="space-y-4 mb-12">
            <h2 className="text-2xl sm:text-3xl font-serif font-bold text-white">
              {SERVICE_AUDIT_SECTIONS.whoHeading}
            </h2>
            {SERVICE_AUDIT_SECTIONS.whoParagraphs.map((p, idx) => (
              <p key={idx} className="text-base sm:text-lg text-zinc-200 leading-relaxed">
                {p}
              </p>
            ))}
          </section>

          {/* Start CTA */}
          <section className="p-6 sm:p-8 rounded-2xl border border-[#863bff]/50 bg-white/[0.03] space-y-5">
            <h2 className="text-2xl font-serif font-bold text-white">
              {SERVICE_AUDIT_SECTIONS.startHeading}
            </h2>
            <p className="text-base sm:text-lg text-zinc-200">{SERVICE_AUDIT_SECTIONS.startText}</p>
            <div className="flex flex-col sm:flex-row gap-4">
              <Link
                to="/booking?service=free_ai_consultation"
                className="inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-xl bg-[#863bff] hover:bg-[#7329eb] text-white text-sm font-semibold transition-colors"
              >
                <span>Free 15 minute call</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
              <a
                href="tel:+17866432099"
                className="inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-xl border border-white/20 hover:border-[#863bff] text-white text-sm font-semibold transition-colors"
              >
                <Phone className="w-4 h-4 text-[#b78bff]" />
                <span>Call +1-786-643-2099</span>
              </a>
            </div>
          </section>
        </div>
      </main>

      <Footer />
    </div>
  )
}
