import { useEffect } from 'react'
import { Link } from 'react-router-dom'
import { ArrowLeft, ArrowRight } from 'lucide-react'
import SEO from '../../components/SEO'
import Navigation from '../../components/Navigation'
import Footer from '../../components/Footer'
import { ARTICLE_META, ARTICLE_SECTIONS } from '../../data/humanInTheLoopContent'

export default function TheJobsAICreates() {
  useEffect(() => {
    window.scrollTo(0, 0)
  }, [])

  const schema = {
    '@context': 'https://schema.org',
    '@type': 'Article',
    headline: ARTICLE_META.headline,
    description: ARTICLE_META.description,
    datePublished: ARTICLE_META.datePublished,
    dateModified: ARTICLE_META.datePublished,
    author: {
      '@type': 'Person',
      name: ARTICLE_META.authorName,
      jobTitle: ARTICLE_META.authorTitle,
      url: 'https://www.aidynamic.pro/resume',
    },
    publisher: {
      '@type': 'Organization',
      name: 'AI Dynamics',
      url: 'https://www.aidynamic.pro',
    },
    mainEntityOfPage: `https://www.aidynamic.pro${ARTICLE_META.slug}`,
  }

  return (
    <div className="min-h-screen bg-[#0a0a0f] text-white flex flex-col">
      <SEO
        title={ARTICLE_META.title}
        description={ARTICLE_META.description}
        ogType="article"
        canonical={`https://www.aidynamic.pro${ARTICLE_META.slug}`}
        schema={schema}
      />

      <Navigation />

      <main className="flex-1 pt-32 pb-20 px-4 sm:px-6 lg:px-8">
        <article className="max-w-3xl mx-auto">
          <div className="mb-8">
            <Link
              to="/blog"
              className="inline-flex items-center gap-2 text-sm text-zinc-400 hover:text-[#b78bff] transition-colors"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>Back to Blog</span>
            </Link>
          </div>

          <header className="mb-10 pb-8 border-b border-white/10">
            <div className="flex flex-wrap items-center gap-3 text-xs font-mono uppercase tracking-wider text-[#b78bff] mb-4">
              <span>AI Dynamics</span>
              <span className="text-zinc-600">/</span>
              <time dateTime={ARTICLE_META.datePublished}>{ARTICLE_META.displayDate}</time>
              <span className="text-zinc-600">/</span>
              <span>By {ARTICLE_META.authorName}</span>
            </div>
            <h1 className="text-3xl sm:text-5xl font-serif font-bold text-white leading-tight">
              {ARTICLE_META.headline}
            </h1>
          </header>

          <div className="space-y-10">
            {ARTICLE_SECTIONS.map((section, idx) => (
              <section key={idx} className="space-y-5">
                {section.heading && (
                  <h2 className="text-2xl sm:text-3xl font-serif font-bold text-white pt-2">
                    {section.heading}
                  </h2>
                )}
                {section.paragraphs.map((paragraph, pIdx) => (
                  <p key={pIdx} className="text-base sm:text-lg text-zinc-200 leading-relaxed">
                    {paragraph}
                  </p>
                ))}
              </section>
            ))}
          </div>

          {/* Required Two Action Links */}
          <div className="mt-12 pt-8 border-t border-white/10 flex flex-col sm:flex-row gap-4">
            <Link
              to="/blog/human-in-the-loop-test-set"
              className="inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-xl bg-[#863bff] hover:bg-[#7329eb] text-white text-sm font-semibold transition-colors"
            >
              <span>Run your AI against the 20 case test set</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
            <Link
              to="/services/ai-audit"
              className="inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-xl border border-[#863bff]/60 hover:border-[#863bff] bg-white/[0.02] text-white text-sm font-semibold transition-colors"
            >
              <span>Book the 99 dollar AI audit</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>

          {/* Short Author Box */}
          <aside className="mt-10 p-6 rounded-2xl bg-white/[0.03] border border-white/10 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <p className="text-lg font-serif font-bold text-white">{ARTICLE_META.authorName}</p>
              <p className="text-sm text-[#b78bff] font-medium mb-2">{ARTICLE_META.authorTitle}</p>
              <p className="text-sm text-zinc-300">{ARTICLE_META.authorOneLiner}</p>
            </div>
            <Link
              to="/resume"
              className="shrink-0 inline-flex items-center gap-1.5 text-sm font-semibold text-[#b78bff] hover:text-white transition-colors"
            >
              <span>View Resume</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          </aside>
        </article>
      </main>

      <Footer />
    </div>
  )
}
