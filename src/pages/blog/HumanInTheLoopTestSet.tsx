import { useEffect } from 'react'
import { Link } from 'react-router-dom'
import { ArrowLeft, ArrowRight } from 'lucide-react'
import SEO from '../../components/SEO'
import Navigation from '../../components/Navigation'
import Footer from '../../components/Footer'
import {
  TEST_SET_META,
  TEST_SET_WHAT_THIS_IS,
  TEST_SET_HOW_TO_USE,
  TEST_CASES,
  TEST_SET_HOW_AI_DYNAMICS_USES,
} from '../../data/humanInTheLoopContent'

export default function HumanInTheLoopTestSet() {
  useEffect(() => {
    window.scrollTo(0, 0)
  }, [])

  const schema = {
    '@context': 'https://schema.org',
    '@type': 'Article',
    headline: TEST_SET_META.headline,
    description: TEST_SET_META.description,
    datePublished: '2026-12-02',
    dateModified: '2026-12-02',
    author: {
      '@type': 'Person',
      name: 'Jasmel Acosta',
      jobTitle: 'Founder and CEO of AI Dynamics',
      url: 'https://www.aidynamic.pro/resume',
    },
    publisher: {
      '@type': 'Organization',
      name: 'AI Dynamics',
      url: 'https://www.aidynamic.pro',
    },
    mainEntityOfPage: `https://www.aidynamic.pro${TEST_SET_META.slug}`,
  }

  return (
    <div className="min-h-screen bg-[#0a0a0f] text-white flex flex-col">
      <SEO
        title={TEST_SET_META.title}
        description={TEST_SET_META.description}
        ogType="article"
        canonical={`https://www.aidynamic.pro${TEST_SET_META.slug}`}
        schema={schema}
      />

      <Navigation />

      <main className="flex-1 pt-32 pb-20 px-4 sm:px-6 lg:px-8">
        <div className="max-w-4xl mx-auto">
          <div className="mb-8">
            <Link
              to="/blog"
              className="inline-flex items-center gap-2 text-sm text-zinc-400 hover:text-[#b78bff] transition-colors"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>Back to Blog</span>
            </Link>
          </div>

          {/* Required Fictional Top Note */}
          <div className="mb-8 p-4 rounded-xl border border-[#863bff]/50 bg-[#863bff]/10 text-sm sm:text-base text-zinc-100">
            {TEST_SET_META.fictionalTopNote}
          </div>

          <header className="mb-10 pb-8 border-b border-white/10">
            <h1 className="text-3xl sm:text-5xl font-serif font-bold text-white leading-tight mb-4">
              {TEST_SET_META.headline}
            </h1>
            <p className="text-base text-[#b78bff] font-medium mb-3">{TEST_SET_META.subtitle}</p>
            <p className="text-sm sm:text-base text-zinc-300 leading-relaxed">
              {TEST_SET_META.fictionalBodyNote}
            </p>
          </header>

          {/* What this is */}
          <section className="space-y-4 mb-12">
            <h2 className="text-2xl sm:text-3xl font-serif font-bold text-white">What this is</h2>
            {TEST_SET_WHAT_THIS_IS.map((p, idx) => (
              <p key={idx} className="text-base text-zinc-200 leading-relaxed">
                {p}
              </p>
            ))}
          </section>

          {/* How to use it */}
          <section className="space-y-4 mb-12 p-6 rounded-2xl bg-white/[0.02] border border-white/10">
            <h2 className="text-2xl sm:text-3xl font-serif font-bold text-white">How to use it</h2>
            <p className="text-base text-zinc-200 leading-relaxed">{TEST_SET_HOW_TO_USE.intro}</p>
            <p className="text-base font-medium text-white">{TEST_SET_HOW_TO_USE.label}</p>
            <ul className="space-y-3 list-disc pl-5 text-zinc-200">
              {TEST_SET_HOW_TO_USE.bullets.map((b) => (
                <li key={b.label} className="text-base leading-relaxed">
                  <strong className="text-white">{b.label}</strong> {b.text}
                </li>
              ))}
            </ul>
            <p className="text-base text-zinc-200 leading-relaxed">{TEST_SET_HOW_TO_USE.criticalRule}</p>
            <p className="text-base font-semibold text-[#b78bff]">{TEST_SET_HOW_TO_USE.passMark}</p>
          </section>

          {/* The 20 cases */}
          <section className="mb-14">
            <h2 className="text-2xl sm:text-3xl font-serif font-bold text-white mb-6">The 20 cases</h2>
            <div className="space-y-6">
              {TEST_CASES.map((item) => (
                <article
                  key={item.number}
                  className={`p-6 rounded-2xl border ${
                    item.critical
                      ? 'bg-[#863bff]/[0.07] border-[#863bff]/50'
                      : 'bg-white/[0.02] border-white/10'
                  }`}
                >
                  <h3 className="text-xl font-serif font-bold text-white mb-4">{item.title}</h3>
                  <div className="space-y-3 text-sm sm:text-base text-zinc-200 leading-relaxed">
                    <p>{item.scenario}</p>
                    <p>
                      <strong className="text-white">What the AI did:</strong> {item.whatAiDid}
                    </p>
                    <p>
                      <strong className="text-white">Correct outcome:</strong> {item.correctOutcome}
                    </p>
                    <p>
                      <strong className="text-white">Human must step in:</strong> {item.humanStepIn}
                    </p>
                    {item.whyItMatters && (
                      <p>
                        <strong className="text-white">Why it matters:</strong> {item.whyItMatters}
                      </p>
                    )}
                  </div>
                </article>
              ))}
            </div>
          </section>

          {/* How AI Dynamics uses this test set */}
          <section className="space-y-4 mb-12">
            <h2 className="text-2xl sm:text-3xl font-serif font-bold text-white">
              How AI Dynamics uses this test set
            </h2>
            {TEST_SET_HOW_AI_DYNAMICS_USES.map((p, idx) => (
              <p key={idx} className="text-base text-zinc-200 leading-relaxed">
                {p}
              </p>
            ))}
          </section>

          {/* Scoring sheet */}
          <section className="mb-12">
            <h2 className="text-2xl sm:text-3xl font-serif font-bold text-white mb-4">Scoring sheet</h2>
            <div className="overflow-x-auto rounded-xl border border-white/10 bg-white/[0.02]">
              <table className="w-full text-left border-collapse text-sm">
                <thead>
                  <tr className="border-b border-white/10 bg-white/[0.03] text-zinc-200">
                    <th className="py-3 px-4 font-semibold">Case</th>
                    <th className="py-3 px-4 font-semibold">Result (Pass / Fail)</th>
                    <th className="py-3 px-4 font-semibold">Critical?</th>
                    <th className="py-3 px-4 font-semibold">Notes</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/10 text-zinc-300">
                  {TEST_CASES.map((item) => (
                    <tr key={item.number}>
                      <td className="py-2.5 px-4 font-mono text-white">{item.number}</td>
                      <td className="py-2.5 px-4 text-zinc-500">&nbsp;</td>
                      <td className="py-2.5 px-4">
                        {item.critical ? (
                          <span className="text-[#c7a6ff] font-semibold">Yes</span>
                        ) : (
                          'No'
                        )}
                      </td>
                      <td className="py-2.5 px-4 text-zinc-500">&nbsp;</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <p className="mt-4 text-sm sm:text-base text-zinc-200 font-medium">
              Total passed: ___ / 20. Critical failures: ___. Verdict: Pass (17 or more, zero critical failures) / Fail.
            </p>
          </section>

          {/* Bottom CTA linking to /services/ai-audit */}
          <section className="p-6 sm:p-8 rounded-2xl border border-[#863bff]/50 bg-[#863bff]/10 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
            <div>
              <h2 className="text-xl font-serif font-bold text-white mb-1">
                Book the AI audit for your clinic
              </h2>
              <p className="text-sm text-zinc-300">
                Free 15 minute call or 99 dollar Department Efficiency Audit. Phone: +1-786-643-2099.
              </p>
            </div>
            <Link
              to="/services/ai-audit"
              className="shrink-0 inline-flex items-center justify-center gap-2 px-6 py-3 rounded-xl bg-[#863bff] hover:bg-[#7329eb] text-white text-sm font-semibold transition-colors"
            >
              <span>Go to AI Audit Service</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          </section>
        </div>
      </main>

      <Footer />
    </div>
  )
}
