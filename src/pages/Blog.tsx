import { useEffect } from 'react'
import { Link } from 'react-router-dom'
import { ArrowRight } from 'lucide-react'
import SEO from '../components/SEO'
import Navigation from '../components/Navigation'
import Footer from '../components/Footer'
import { ARTICLE_META, TEST_SET_META } from '../data/humanInTheLoopContent'

const EARLIER_GUIDES = [
  {
    href: '/blog/ai-phone-receptionist-miami',
    title: 'Why Miami Businesses Are Switching to 24/7 Bilingual AI Phone Receptionists',
    tag: 'Voice AI',
  },
  {
    href: '/blog/medical-clinic-automation',
    title: 'HIPAA-Compliant AI Automation for South Florida Medical Clinics',
    tag: 'Healthcare',
  },
  {
    href: '/blog/legal-intake-automation',
    title: 'From Intake to Retainer: How South Florida Law Firms Close Clients Faster with AI',
    tag: 'Legal',
  },
]

export default function Blog() {
  useEffect(() => {
    window.scrollTo(0, 0)
  }, [])

  const schema = {
    '@context': 'https://schema.org',
    '@type': 'Blog',
    name: 'Blog | AI Dynamics',
    description:
      'Notes from the work: AI in clinics, billing, and small business, and the human who checks the machine.',
    url: 'https://www.aidynamic.pro/blog',
    publisher: {
      '@type': 'Organization',
      name: 'AI Dynamics',
      url: 'https://www.aidynamic.pro',
    },
    blogPost: [
      {
        '@type': 'Article',
        headline: ARTICLE_META.headline,
        datePublished: ARTICLE_META.datePublished,
        author: { '@type': 'Person', name: ARTICLE_META.authorName },
        url: `https://www.aidynamic.pro${ARTICLE_META.slug}`,
      },
      {
        '@type': 'Article',
        headline: TEST_SET_META.headline,
        datePublished: '2026-12-02',
        author: { '@type': 'Person', name: ARTICLE_META.authorName },
        url: `https://www.aidynamic.pro${TEST_SET_META.slug}`,
      },
    ],
  }

  return (
    <div className="min-h-screen bg-[#0a0a0f] text-white flex flex-col">
      <SEO
        title="Blog | AI Dynamics"
        description="Notes from the work: AI in clinics, billing, and small business, and the human who checks the machine."
        canonical="https://www.aidynamic.pro/blog"
        schema={schema}
      />

      <Navigation />

      <main className="flex-1 pt-32 pb-20 px-4 sm:px-6 lg:px-8">
        <div className="max-w-4xl mx-auto">
          <header className="mb-12 pb-8 border-b border-white/10">
            <p className="text-xs font-mono uppercase tracking-[0.2em] text-[#863bff] mb-3">
              AI Dynamics Blog
            </p>
            <h1 className="text-3xl sm:text-5xl font-serif font-bold text-white leading-tight mb-4">
              The Human in the Loop
            </h1>
            <p className="text-base sm:text-lg text-zinc-300 leading-relaxed max-w-2xl">
              Notes from the work: AI in clinics, billing, and small business, and the human who checks the machine.
            </p>
          </header>

          {/* Primary Series Cards (1 column on mobile) */}
          <section aria-label="Featured articles" className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-16">
            <Link
              to={ARTICLE_META.slug}
              className="group rounded-2xl bg-white/[0.02] border border-[#863bff]/40 hover:border-[#863bff] p-6 sm:p-7 flex flex-col justify-between transition-colors"
            >
              <div>
                <div className="flex items-center justify-between gap-2 mb-4">
                  <span className="px-2.5 py-1 rounded text-[11px] font-mono uppercase tracking-wider bg-[#863bff]/15 text-[#b78bff] border border-[#863bff]/30">
                    Article
                  </span>
                  <time dateTime={ARTICLE_META.datePublished} className="text-xs text-zinc-400">
                    {ARTICLE_META.displayDate}
                  </time>
                </div>
                <h2 className="text-2xl font-serif font-bold text-white group-hover:text-[#c7a6ff] transition-colors mb-3 leading-snug">
                  {ARTICLE_META.headline}
                </h2>
                <p className="text-sm sm:text-base text-zinc-300 leading-relaxed mb-6">
                  {ARTICLE_META.excerpt}
                </p>
              </div>
              <span className="inline-flex items-center gap-2 text-sm font-semibold text-[#b78bff] group-hover:text-white transition-colors">
                Read the article
                <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
              </span>
            </Link>

            <Link
              to={TEST_SET_META.slug}
              className="group rounded-2xl bg-white/[0.02] border border-white/15 hover:border-[#863bff] p-6 sm:p-7 flex flex-col justify-between transition-colors"
            >
              <div>
                <div className="flex items-center justify-between gap-2 mb-4">
                  <span className="px-2.5 py-1 rounded text-[11px] font-mono uppercase tracking-wider bg-[#863bff]/15 text-[#b78bff] border border-[#863bff]/30">
                    Test Set
                  </span>
                  <time dateTime="2026-12-02" className="text-xs text-zinc-400">
                    December 2, 2026
                  </time>
                </div>
                <h2 className="text-2xl font-serif font-bold text-white group-hover:text-[#c7a6ff] transition-colors mb-3 leading-snug">
                  {TEST_SET_META.headline}
                </h2>
                <p className="text-sm sm:text-base text-zinc-300 leading-relaxed mb-6">
                  {TEST_SET_META.description}
                </p>
              </div>
              <span className="inline-flex items-center gap-2 text-sm font-semibold text-[#b78bff] group-hover:text-white transition-colors">
                Open the 20 case test set
                <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
              </span>
            </Link>
          </section>

          {/* Service & Resume Callout */}
          <section className="rounded-2xl border border-[#863bff]/35 bg-[#863bff]/10 p-6 sm:p-8 mb-16">
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
              <div>
                <h2 className="text-lg sm:text-xl font-serif font-bold text-white mb-1">
                  Want AI Dynamics to test your clinic's AI against these 20 cases?
                </h2>
                <p className="text-sm text-zinc-300">
                  Free 15 minute call or 99 dollar audit. Phone: +1-786-643-2099.
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-3 shrink-0">
                <Link
                  to="/services/ai-audit"
                  className="px-5 py-2.5 rounded-xl bg-[#863bff] hover:bg-[#7329eb] text-white text-sm font-semibold transition-colors"
                >
                  AI Audit Service
                </Link>
                <Link
                  to="/resume"
                  className="px-5 py-2.5 rounded-xl border border-white/20 hover:border-[#863bff] text-white text-sm font-semibold transition-colors"
                >
                  Founder Resume
                </Link>
              </div>
            </div>
          </section>

          {/* Existing Published Guides */}
          <section aria-label="Earlier guides" className="pt-8 border-t border-white/10">
            <h2 className="text-sm font-mono uppercase tracking-wider text-zinc-400 mb-5">
              More Guides
            </h2>
            <div className="divide-y divide-white/10 border border-white/10 rounded-xl bg-white/[0.01]">
              {EARLIER_GUIDES.map((guide) => (
                <Link
                  key={guide.href}
                  to={guide.href}
                  className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 px-5 py-4 hover:bg-white/[0.03] transition-colors group"
                >
                  <span className="text-sm sm:text-base font-medium text-zinc-200 group-hover:text-white transition-colors">
                    {guide.title}
                  </span>
                  <span className="text-xs font-mono text-[#b78bff] shrink-0">{guide.tag}</span>
                </Link>
              ))}
            </div>
          </section>
        </div>
      </main>

      <Footer />
    </div>
  )
}
