import { useEffect } from 'react'
import { Link } from 'react-router-dom'
import { ArrowRight } from 'lucide-react'
import SEO from '../components/SEO'
import Navigation from '../components/Navigation'
import Footer from '../components/Footer'
import {
  RESUME_META,
  RESUME_SKILL_GROUPS,
  RESUME_WORK_HISTORY,
  RESUME_GAPS,
} from '../data/humanInTheLoopContent'

export default function Resume() {
  useEffect(() => {
    window.scrollTo(0, 0)
  }, [])

  const schema = {
    '@context': 'https://schema.org',
    '@type': 'Person',
    name: RESUME_META.name,
    jobTitle: RESUME_META.roleTitle,
    description: RESUME_META.positioning,
    url: `https://www.aidynamic.pro${RESUME_META.slug}`,
    telephone: RESUME_META.phone,
    address: {
      '@type': 'PostalAddress',
      addressLocality: 'Miami Beach',
      addressRegion: 'FL',
      addressCountry: 'US',
    },
    worksFor: {
      '@type': 'Organization',
      name: 'AI Dynamics',
      url: 'https://www.aidynamic.pro',
    },
    sameAs: [RESUME_META.linkedinUrl],
  }

  return (
    <div className="min-h-screen bg-[#0a0a0f] text-white flex flex-col">
      <SEO
        title={RESUME_META.title}
        description={RESUME_META.description}
        canonical={`https://www.aidynamic.pro${RESUME_META.slug}`}
        schema={schema}
      />

      <Navigation />

      <main className="flex-1 pt-32 pb-20 px-4 sm:px-6 lg:px-8">
        <div className="max-w-4xl mx-auto space-y-12">
          {/* 1. Header Contact Details */}
          <header className="pb-8 border-b border-white/10">
            <h1 className="text-3xl sm:text-5xl font-serif font-bold text-white mb-2">
              {RESUME_META.name}
            </h1>
            <p className="text-lg sm:text-xl text-[#b78bff] font-medium mb-4">
              {RESUME_META.roleTitle}
            </p>
            <div className="flex flex-wrap gap-x-6 gap-y-2 text-sm text-zinc-300">
              <span>{RESUME_META.location}</span>
              <a href={`tel:${RESUME_META.phone}`} className="hover:text-white transition-colors">
                {RESUME_META.phone}
              </a>
              <Link to="/" className="hover:text-white transition-colors">
                {RESUME_META.site}
              </Link>
              <a
                href={RESUME_META.linkedinUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="text-[#b78bff] hover:text-white transition-colors"
              >
                {RESUME_META.linkedinDisplay}
              </a>
            </div>
          </header>

          {/* 2. The one-line positioning */}
          <section aria-label="Positioning" className="p-6 rounded-2xl border border-[#863bff]/45 bg-[#863bff]/10">
            <p className="text-lg sm:text-xl font-serif text-white leading-relaxed">
              {RESUME_META.positioning}
            </p>
          </section>

          {/* 3. Skills, grouped as in career-skills-profile.md */}
          <section aria-label="Skills" className="space-y-6">
            <h2 className="text-2xl sm:text-3xl font-serif font-bold text-white">Skills</h2>
            <div className="space-y-6">
              {RESUME_SKILL_GROUPS.map((group) => (
                <div
                  key={group.title}
                  className="p-6 rounded-2xl bg-white/[0.02] border border-white/10 space-y-3"
                >
                  <h3 className="text-xl font-serif font-bold text-white">{group.title}</h3>
                  {group.intro && <p className="text-sm sm:text-base text-zinc-300">{group.intro}</p>}
                  <ul className="list-disc pl-5 space-y-2 text-sm sm:text-base text-zinc-200 leading-relaxed">
                    {group.bullets.map((b, idx) => (
                      <li key={idx}>{b}</li>
                    ))}
                  </ul>
                  <p className="text-sm text-[#c7a6ff] pt-1">{group.evidence}</p>
                  <p className="text-xs font-mono text-zinc-400">{group.mapsTo}</p>
                </div>
              ))}
            </div>
          </section>

          {/* 4. Work history as a dated timeline (newest to oldest) */}
          <section aria-label="Work history" className="space-y-6">
            <h2 className="text-2xl sm:text-3xl font-serif font-bold text-white">Work history</h2>
            <ol className="relative border-l border-[#863bff]/50 pl-6 space-y-8">
              {RESUME_WORK_HISTORY.map((entry) => (
                <li key={entry.date} className="relative">
                  <span
                    className="absolute -left-[29px] top-1.5 w-2.5 h-2.5 rounded-full bg-[#863bff]"
                    aria-hidden="true"
                  />
                  <h3 className="text-base font-mono font-semibold text-[#c7a6ff] mb-2">
                    {entry.date}
                  </h3>
                  <ul className="space-y-2 text-sm sm:text-base text-zinc-200 leading-relaxed">
                    {entry.bullets.map((b, idx) => (
                      <li key={idx}>{b}</li>
                    ))}
                  </ul>
                </li>
              ))}
            </ol>
          </section>

          {/* 5. Gaps, stated plainly */}
          <section aria-label="Gaps" className="p-6 rounded-2xl bg-white/[0.02] border border-white/10 space-y-4">
            <h2 className="text-2xl font-serif font-bold text-white">{RESUME_GAPS.heading}</h2>
            <ul className="list-disc pl-5 space-y-3 text-sm sm:text-base text-zinc-200 leading-relaxed">
              {RESUME_GAPS.bullets.map((b, idx) => (
                <li key={idx}>{b}</li>
              ))}
            </ul>
            <p className="text-sm sm:text-base text-white pt-1">{RESUME_GAPS.closing}</p>
          </section>

          {/* 6. Links: LinkedIn profile + back to blog */}
          <section className="pt-6 border-t border-white/10 flex flex-col sm:flex-row gap-4">
            <a
              href={RESUME_META.linkedinUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-xl bg-[#863bff] hover:bg-[#7329eb] text-white text-sm font-semibold transition-colors"
            >
              <span>LinkedIn Profile</span>
              <ArrowRight className="w-4 h-4" />
            </a>
            <Link
              to="/blog"
              className="inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-xl border border-white/20 hover:border-[#863bff] text-white text-sm font-semibold transition-colors"
            >
              <span>Back to Blog</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          </section>
        </div>
      </main>

      <Footer />
    </div>
  )
}
