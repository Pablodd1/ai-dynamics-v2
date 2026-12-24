import { mkdirSync, readFileSync, writeFileSync, existsSync } from 'node:fs'
import { resolve } from 'node:path'

const ROOT = resolve(import.meta.dirname, '..')
const DIST_INDEX = resolve(ROOT, 'dist', 'index.html')
const SEO_DIR = resolve(ROOT, 'dist', '_seo')
const PROJECTS_TS = resolve(ROOT, 'src', 'data', 'projects.ts')
const SITEMAP_XML = resolve(ROOT, 'public', 'sitemap.xml')
const DOMAIN = 'https://www.aidynamic.pro'

function escapeHtml(str) {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
}

function parseProjects() {
  const src = readFileSync(PROJECTS_TS, 'utf8').replace(/\r\n/g, '\n')
  const blocks = src.split(/\n  \{\n    id:\s*'/).slice(1)
  return blocks.map((block) => {
    const getField = (field) => {
      const m = block.match(new RegExp(`\\n    ${field}:\\s*'((?:\\\\'|[^'])*)'`))
      return m ? m[1].replace(/\\'/g, "'") : ''
    }
    const slug = getField('slug')
    const name = getField('name')
    const tagline = getField('tagline')
    const summary = getField('summary')
    const category = getField('category') || 'BusinessApplication'
    if (!slug || !name) {
      throw new Error(`Failed to parse project block starting with: ${block.slice(0, 80)}`)
    }
    return { slug, name, tagline, summary, category }
  })
}

const projects = parseProjects()

/**
 * Complete route SEO manifest (excluding '/' which uses dist/index.html directly).
 * Every indexable route gets a strict self-referencing canonical URL.
 */
const ROUTES = [
  {
    path: '/offer',
    file: 'offer.html',
    lang: 'en',
    title: 'Priority AI Audit & Turnkey Checkout | AI Dynamic Pro',
    h1: '48-Hour AI Workflow Audit + Live Prototype ($99)',
    description:
      'Calculate your monthly AI savings and lock in your $99 48-hour AI Workflow Audit + Working Prototype, $497 Staff AI Bootcamp, or $997 Turnkey Custom AI Agent.',
    canonical: `${DOMAIN}/offer`,
    robots: 'index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1',
  },
  {
    path: '/latam',
    file: 'latam.html',
    lang: 'es',
    keepHreflang: true,
    title: 'IA para Médicos, Abogados y Arquitectos en Latinoamérica ($29–$69/mes) | AI Dynamic Pro LATAM',
    h1: 'Inteligencia Artificial en Español para Médicos, Abogados y Arquitectos en Latinoamérica',
    description:
      'Plataforma SaaS de Inteligencia Artificial en español para Sudamérica y Latinoamérica (Chile, Colombia, Perú, Argentina, México): Escriba Médico IA ($29/mes), Recepcionista IA Legal e Inmobiliaria ($49/mes) y Visión Computacional para Arquitectos y Constructoras ($69/mes).',
    canonical: `${DOMAIN}/latam`,
    robots: 'index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1',
  },
  {
    path: '/es',
    file: 'es.html',
    lang: 'es',
    title: 'IA en Español para Empresas y Profesionales | AI Dynamic Pro LATAM',
    h1: 'Soluciones de Inteligencia Artificial en Español — AI Dynamic Pro',
    description:
      'Desarrolladores y consultores de IA embebidos: creamos tus aplicaciones personalizadas y entrenamos a tu equipo en español.',
    canonical: `${DOMAIN}/latam`,
    robots: 'noindex, follow',
  },
  {
    path: '/connect',
    file: 'connect.html',
    lang: 'en',
    title: 'Direct Connect (Call / Text / Virtual Chat) | AI Dynamic Pro',
    h1: 'Connect Directly with Jasmel Acosta — AI Dynamic Pro',
    description:
      'Reach founder Jasmel Acosta directly in 10 seconds by phone, SMS/WhatsApp, or instant virtual chat to scope your custom AI app and staff training.',
    canonical: `${DOMAIN}/connect`,
    robots: 'index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1',
  },
  {
    path: '/call-me',
    file: 'call-me.html',
    lang: 'en',
    title: 'Request an Instant Callback | AI Dynamic Pro',
    h1: '10-Second Executive Callback — AI Dynamic Pro',
    description: 'Request an immediate phone or text callback from AI Dynamic Pro.',
    canonical: `${DOMAIN}/connect`,
    robots: 'noindex, follow',
  },
  {
    path: '/projects',
    file: 'projects.html',
    lang: 'en',
    title: 'Projects & Systems Architecture — AI Dynamic Pro',
    h1: 'Custom AI Apps & Production Systems — Built Until You Are Gold',
    description: `Explore ${projects.length} production-grade AI systems: computer vision inspection, 3D room mapping, custom RevOps CRM, digital health platforms, sports biomechanics, and 24/7 bilingual voice agents.`,
    canonical: `${DOMAIN}/projects`,
    robots: 'index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1',
  },
  {
    path: '/booking',
    file: 'booking.html',
    lang: 'en',
    title: 'Book an AI Discovery & Architecture Session | AI Dynamic Pro',
    h1: 'Book Your Embedded AI Session',
    description:
      'Schedule a Free 15-Minute Triage Call or lock in your $99 60-Minute Department Efficiency Audit + 48-Hour Live Prototype with AI Dynamic Pro in Miami.',
    canonical: `${DOMAIN}/booking`,
    robots: 'index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1',
  },
  {
    path: '/process',
    file: 'process.html',
    lang: 'en',
    title: 'Our Embedded Process · Built & Trained Until You Are Gold | AI Dynamic Pro',
    h1: 'We Come To You. Until You Are Gold.',
    description:
      'See how AI Dynamic Pro embeds inside your company: on-site workflow audit, 48-hour working prototype, custom AI app build, and hands-on staff training until mastery.',
    canonical: `${DOMAIN}/process`,
    robots: 'index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1',
  },
  {
    path: '/founders',
    file: 'founders.html',
    lang: 'en',
    title: 'Founders — Embedded AI Developers & Consultants | AI Dynamic Pro',
    h1: 'Aggressive Builders Who Stay Until You Are Gold.',
    description:
      'Meet founder Jasmel Acosta and co-architect Juan Diaz — applied AI engineers building custom full-stack software, computer vision, and bilingual voice systems in Miami.',
    canonical: `${DOMAIN}/founders`,
    robots: 'index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1',
  },
  {
    path: '/resume',
    file: 'resume.html',
    lang: 'en',
    schemaType: 'Person',
    title: 'Jasmel Acosta, Resume | AI Dynamics',
    h1: 'Jasmel Acosta',
    description:
      'Founder and CEO of AI Dynamics. Healthcare AI implementation and human-in-the-loop quality, from a billing company owner and clinic owner in Miami.',
    canonical: `${DOMAIN}/resume`,
    robots: 'index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1',
  },
  {
    path: '/services/ai-audit',
    file: 'services--ai-audit.html',
    lang: 'en',
    schemaType: 'Service',
    title: 'AI Audit Services for Clinics | AI Dynamics, Miami',
    h1: 'AI Audits and Human-in-the-Loop Quality',
    description:
      "We test your clinic's AI against 20 real failure cases before it touches a claim. Find where it breaks, fix it, and train your staff. Free 15 minute call.",
    canonical: `${DOMAIN}/services/ai-audit`,
    robots: 'index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1',
  },
  {
    path: '/services/ai-assurance',
    file: 'services--ai-assurance.html',
    lang: 'en',
    schemaType: 'Service',
    title: 'AI Risk, Security & Governance Assessment | AI Dynamic Pro',
    h1: 'AI Risk, Security & Governance Assessment',
    description: 'Scoped AI readiness assessments for businesses: review security, privacy, human oversight, reliability and governance; receive evidence-based findings and remediation priorities.',
    canonical: `${DOMAIN}/services/ai-assurance`,
    robots: 'index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1',
  },
  {
    path: '/blog',
    file: 'blog.html',
    lang: 'en',
    title: 'Blog | AI Dynamics',
    h1: 'The Human in the Loop',
    description:
      'Notes from the work: AI in clinics, billing, and small business, and the human who checks the machine.',
    canonical: `${DOMAIN}/blog`,
    robots: 'index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1',
  },
  {
    path: '/blog/the-jobs-ai-creates',
    file: 'blog--the-jobs-ai-creates.html',
    lang: 'en',
    ogType: 'article',
    schemaType: 'Article',
    datePublished: '2026-12-02',
    title: 'The Jobs AI Creates: Who Checks the Machine? | AI Dynamics',
    h1: 'The Jobs AI Creates: Who Checks the Machine?',
    description:
      'AI does not remove the human from healthcare work. It moves the human to the check. Here is what that work looks like, what it pays, and how I am preparing for it.',
    canonical: `${DOMAIN}/blog/the-jobs-ai-creates`,
    robots: 'index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1',
  },
  {
    path: '/blog/human-in-the-loop-test-set',
    file: 'blog--human-in-the-loop-test-set.html',
    lang: 'en',
    ogType: 'article',
    schemaType: 'Article',
    datePublished: '2026-12-02',
    title: 'The 20 Case Human-in-the-Loop Test Set | AI Dynamics',
    h1: 'Human-in-the-Loop Test Set: 20 Cases',
    description:
      'Twenty fictional billing and front desk cases that show where clinic AI breaks. Run your tools against them before they touch a claim.',
    canonical: `${DOMAIN}/blog/human-in-the-loop-test-set`,
    robots: 'index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1',
  },
  {
    path: '/blog/ai-phone-receptionist-miami',
    file: 'blog--ai-phone-receptionist-miami.html',
    lang: 'en',
    ogType: 'article',
    title: '24/7 Bilingual AI Phone Receptionists in Miami | AI Dynamic Pro',
    h1: 'Why Miami Businesses Are Switching to 24/7 Bilingual AI Phone Receptionists in 2026',
    description:
      'Never miss a lead again. Discover how Miami clinics, law firms, and contractors use bilingual (English/Spanish) AI voice agents to book appointments 24/7.',
    canonical: `${DOMAIN}/blog/ai-phone-receptionist-miami`,
    robots: 'index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1',
  },
  {
    path: '/blog/medical-clinic-automation',
    file: 'blog--medical-clinic-automation.html',
    lang: 'en',
    ogType: 'article',
    title: 'HIPAA AI Automation for Medical Clinics | AI Dynamic Pro',
    h1: 'HIPAA-Compliant AI Automation for South Florida Medical Clinics: Cutting No-Shows & Billing Delays',
    description:
      'Cut clinic no-shows by 42% and automate patient intake with HIPAA-compliant AI workflows designed for Florida healthcare practices.',
    canonical: `${DOMAIN}/blog/medical-clinic-automation`,
    robots: 'index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1',
  },
  {
    path: '/blog/legal-intake-automation',
    file: 'blog--legal-intake-automation.html',
    lang: 'en',
    ogType: 'article',
    title: 'Legal Intake AI Automation for Florida Law Firms | AI Dynamic Pro',
    h1: 'From Intake to Retainer: How South Florida Law Firms Close Clients Faster with AI',
    description:
      'Qualify legal leads 24/7, perform conflict checks, and execute bilingual retainers in minutes with custom AI intake workflows for South Florida law firms.',
    canonical: `${DOMAIN}/blog/legal-intake-automation`,
    robots: 'index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1',
  },
  {
    path: '/agentic-website',
    file: 'agentic-website.html',
    lang: 'en',
    title: 'Agentic Websites — Built & Staff-Trained Until You Are Gold | AI Dynamic Pro',
    h1: 'Self-Selling Agentic Websites Built for Humans & AI Answer Engines',
    description:
      'Replace static brochure websites with self-selling Agentic Websites featuring live voice/chat conversion, CRM sync, and structured AEO/GEO discovery.',
    canonical: `${DOMAIN}/agentic-website`,
    robots: 'index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1',
  },
  {
    path: '/ai-seo',
    file: 'ai-seo.html',
    lang: 'en',
    title: 'AI SEO & AEO — Generative Engine & Search Optimization | AI Dynamic Pro',
    h1: 'AI SEO, GEO & Answer Engine Optimization',
    description:
      'Rank across Google Search, ChatGPT, Claude, Perplexity, and Gemini with clean Schema.org JSON-LD, /llms.txt architecture, and verified entity signals.',
    canonical: `${DOMAIN}/ai-seo`,
    robots: 'index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1',
  },
  {
    path: '/zero-g',
    file: 'zero-g.html',
    lang: 'en',
    title: 'Zero-G Business Simulation — Built & Trained Until Gold | AI Dynamic Pro',
    h1: 'Zero-G Business Simulation Platform',
    description:
      'Stress-test pricing, staffing, and demand scenarios before committing capital using AI Dynamic Pro multi-agent operational simulations.',
    canonical: `${DOMAIN}/zero-g`,
    robots: 'index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1',
  },
  {
    path: '/simulation',
    file: 'simulation.html',
    lang: 'en',
    title: 'AI Operational Simulation — Save Money & Scale Until Gold | AI Dynamic Pro',
    h1: 'AI Operational & Margin Simulation',
    description:
      'Model workflow bottlenecks, call volume spikes, and payroll recovery with custom digital-twin operational simulations.',
    canonical: `${DOMAIN}/simulation`,
    robots: 'index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1',
  },
  {
    path: '/research',
    file: 'research.html',
    lang: 'en',
    title: 'Target Population & AI Intent Research — Built Until Gold | AI Dynamic Pro',
    h1: 'Target Population & Competitive AI Research',
    description:
      'Deep market, competitor, and target-population intelligence pipelines engineered to make your outreach and operations sharper and more effective.',
    canonical: `${DOMAIN}/research`,
    robots: 'index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1',
  },
  {
    path: '/privacy',
    file: 'privacy.html',
    lang: 'en',
    title: 'Privacy Policy | AI Dynamic Pro',
    h1: 'Privacy Policy & AI Data Disclosure',
    description:
      'Learn how AI Dynamic Pro collects, uses, and safeguards your personal data, AI voice/chat transcripts, and business information.',
    canonical: `${DOMAIN}/privacy`,
    robots: 'index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1',
  },
  {
    path: '/terms',
    file: 'terms.html',
    lang: 'en',
    title: 'Terms of Service & Legal Disclaimers | AI Dynamic Pro',
    h1: 'Terms of Service & AI Protection Policy',
    description:
      'Review the terms, AI liability disclaimers, indemnification, and conditions governing the use of AI Dynamic Pro consulting, custom software, and staff training.',
    canonical: `${DOMAIN}/terms`,
    robots: 'index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1',
  },
  // Non-indexed utility & auth routes
  {
    path: '/hero-lab',
    file: 'hero-lab.html',
    lang: 'en',
    title: '3D Visual Lab | AI Dynamic Pro',
    h1: 'AI Dynamic Pro — Interactive 3D Visual Lab',
    description: 'Interactive WebGL shader and 3D hero showcase lab.',
    canonical: `${DOMAIN}/hero-lab`,
    robots: 'noindex, nofollow',
  },
  {
    path: '/success',
    file: 'success.html',
    lang: 'en',
    title: 'Activation Confirmed | AI Dynamic Pro',
    h1: 'Activation Confirmed — AI Dynamic Pro',
    description: 'Verified AI Dynamic Pro onboarding and kickoff scheduler.',
    canonical: `${DOMAIN}/success`,
    robots: 'noindex, nofollow',
  },
  {
    path: '/login',
    file: 'login.html',
    lang: 'en',
    title: 'Client Sign In | AI Dynamic Pro',
    h1: 'Client Portal Sign In',
    description: 'Sign in to your AI Dynamic Pro client portal.',
    canonical: `${DOMAIN}/login`,
    robots: 'noindex, nofollow',
  },
  {
    path: '/signup',
    file: 'signup.html',
    lang: 'en',
    title: 'Create Client Account | AI Dynamic Pro',
    h1: 'Create Your AI Dynamic Pro Account',
    description: 'Register for the AI Dynamic Pro client portal.',
    canonical: `${DOMAIN}/signup`,
    robots: 'noindex, nofollow',
  },
  {
    path: '/dashboard',
    file: 'dashboard.html',
    lang: 'en',
    title: 'Client Dashboard | AI Dynamic Pro',
    h1: 'AI Dynamic Pro Client Dashboard',
    description: 'Private client dashboard.',
    canonical: `${DOMAIN}/dashboard`,
    robots: 'noindex, nofollow',
  },
  {
    path: '/profile',
    file: 'profile.html',
    lang: 'en',
    title: 'Account Settings | AI Dynamic Pro',
    h1: 'Account Profile & Preferences',
    description: 'Private client profile settings.',
    canonical: `${DOMAIN}/profile`,
    robots: 'noindex, nofollow',
  },
  {
    path: '/admin',
    file: 'admin.html',
    lang: 'en',
    title: 'Executive Operations Console | AI Dynamic Pro',
    h1: 'Executive Operations Console',
    description: 'Private administrative console.',
    canonical: `${DOMAIN}/admin`,
    robots: 'noindex, nofollow',
  },
  {
    path: '/404',
    file: '404.html',
    lang: 'en',
    title: '404 — Page Not Found | AI Dynamic Pro',
    h1: '404 — Page Not Found',
    description: 'The requested page could not be located on AI Dynamic Pro.',
    canonical: null,
    robots: 'noindex, nofollow',
  },
]

for (const p of projects) {
  ROUTES.push({
    path: `/projects/${p.slug}`,
    file: `projects--${p.slug}.html`,
    lang: 'en',
    title: `${p.name} — AI Dynamic Pro`,
    h1: `${p.name} — ${p.tagline}`,
    description: p.summary,
    canonical: `${DOMAIN}/projects/${p.slug}`,
    robots: 'index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1',
    project: p,
  })
}

function buildRouteJsonLd(route) {
  if (!route.canonical || route.robots.startsWith('noindex')) return ''
  const graph = [
    {
      '@type': 'Organization',
      '@id': `${DOMAIN}/#organization`,
      name: 'AI Dynamic Pro',
      url: DOMAIN,
      telephone: '+1-786-643-2099',
      email: 'jasmel@aidynamic.pro',
    },
    {
      '@type': 'BreadcrumbList',
      itemListElement: [
        { '@type': 'ListItem', position: 1, name: 'Home', item: `${DOMAIN}/` },
        ...(route.path.startsWith('/projects/')
          ? [
              { '@type': 'ListItem', position: 2, name: 'Projects', item: `${DOMAIN}/projects` },
              { '@type': 'ListItem', position: 3, name: route.project.name, item: route.canonical },
            ]
          : route.path.startsWith('/blog/')
          ? [
              { '@type': 'ListItem', position: 2, name: 'Blog', item: `${DOMAIN}/blog` },
              { '@type': 'ListItem', position: 3, name: route.h1, item: route.canonical },
            ]
          : [{ '@type': 'ListItem', position: 2, name: route.h1, item: route.canonical }]),
      ],
    },
  ]

  if (route.project) {
    graph.push({
      '@type': 'SoftwareApplication',
      name: route.project.name,
      applicationCategory: route.project.category,
      operatingSystem: 'Cloud / Web / Mobile',
      description: route.project.summary,
      url: route.canonical,
      provider: { '@id': `${DOMAIN}/#organization` },
    })
  } else if (route.schemaType === 'Person') {
    graph.push({
      '@type': 'Person',
      name: 'Jasmel Acosta',
      jobTitle: 'Founder and CEO, AI Dynamics',
      description: route.description,
      url: route.canonical,
      telephone: '+1-786-643-2099',
      sameAs: ['https://www.linkedin.com/in/jasmel-acosta-a20595271'],
      worksFor: { '@id': `${DOMAIN}/#organization` },
    })
  } else if (route.schemaType === 'Service') {
    graph.push({
      '@type': 'Service',
      name: route.h1,
      serviceType: 'Healthcare AI Audit and Human-in-the-Loop Quality',
      description: route.description,
      url: route.canonical,
      provider: { '@id': `${DOMAIN}/#organization` },
    })
  } else if (route.ogType === 'article') {
    graph.push({
      '@type': route.schemaType || 'BlogPosting',
      headline: route.h1,
      description: route.description,
      datePublished: route.datePublished || '2026-12-02',
      dateModified: route.datePublished || '2026-12-02',
      mainEntityOfPage: route.canonical,
      author: { '@type': 'Person', name: 'Jasmel Acosta', url: `${DOMAIN}/resume` },
      publisher: { '@type': 'Organization', name: 'AI Dynamics', url: DOMAIN },
    })
  } else {
    graph.push({
      '@type': 'WebPage',
      '@id': `${route.canonical}#webpage`,
      url: route.canonical,
      name: route.title,
      description: route.description,
      isPartOf: { '@id': `${DOMAIN}/#organization` },
    })
  }

  return `<script type="application/ld+json">\n${JSON.stringify({ '@context': 'https://schema.org', '@graph': graph }, null, 2)}\n    </script>`
}

function buildFallbackBody(route) {
  return `<div id="root">
      <main style="background:#07070c;color:#ffffff;font-family:Inter,sans-serif;padding:40px 24px;max-width:1120px;margin:0 auto;">
        <header>
          <p style="color:#c9a96e;font-family:monospace;letter-spacing:0.2em;text-transform:uppercase;font-size:12px;">AI DYNAMIC PRO // EMBEDDED AI DEVELOPERS &amp; CONSULTANTS</p>
          <h1 style="font-family:Georgia,serif;font-size:36px;line-height:1.2;margin:12px 0 16px;">${escapeHtml(route.h1)}</h1>
          <p style="color:#d4d4d8;font-size:16px;line-height:1.6;">${escapeHtml(route.description)}</p>
        </header>
        <nav aria-label="Primary Sitemap Navigation" style="margin-top:28px;">
          <a href="${DOMAIN}/" style="color:#c9a96e;margin-right:16px;">Home</a>
          <a href="${DOMAIN}/offer" style="color:#c9a96e;margin-right:16px;">$99 Audit + 48h Prototype</a>
          <a href="${DOMAIN}/projects" style="color:#c9a96e;margin-right:16px;">${projects.length} Production AI Systems</a>
          <a href="${DOMAIN}/process" style="color:#c9a96e;margin-right:16px;">Our Embedded Process</a>
          <a href="${DOMAIN}/booking" style="color:#c9a96e;margin-right:16px;">Book Session</a>
          <a href="${DOMAIN}/blog" style="color:#c9a96e;margin-right:16px;">Blog</a>
          <a href="${DOMAIN}/services/ai-audit" style="color:#c9a96e;margin-right:16px;">AI Audit Service</a>
          <a href="${DOMAIN}/resume" style="color:#c9a96e;margin-right:16px;">Resume</a>
          <a href="${DOMAIN}/privacy" style="color:#c9a96e;">Privacy Policy</a>
        </nav>
      </main>
    </div>`
}

function renderRouteHtml(baseHtml, route) {
  let html = baseHtml

  html = html.replace(/<html lang="[^"]*">/, `<html lang="${route.lang || 'en'}">`)
  html = html.replace(/<title>[\s\S]*?<\/title>/, `<title>${escapeHtml(route.title)}</title>`)
  html = html.replace(
    /<meta name="description" content="[^"]*">/,
    `<meta name="description" content="${escapeHtml(route.description)}">`
  )
  html = html.replace(
    /<meta name="robots" content="[^"]*">/,
    `<meta name="robots" content="${route.robots}">`
  )
  html = html.replace(
    /<meta property="og:type" content="[^"]*">/,
    `<meta property="og:type" content="${route.ogType || 'website'}">`
  )
  html = html.replace(
    /<meta property="og:url" content="[^"]*">/,
    `<meta property="og:url" content="${escapeHtml(route.canonical || `${DOMAIN}${route.path}`)}">`
  )
  html = html.replace(
    /<meta property="og:title" content="[^"]*">/,
    `<meta property="og:title" content="${escapeHtml(route.title)}">`
  )
  html = html.replace(
    /<meta property="og:description" content="[^"]*">/,
    `<meta property="og:description" content="${escapeHtml(route.description)}">`
  )
  html = html.replace(
    /<meta (?:name|property)="twitter:url" content="[^"]*">/,
    `<meta name="twitter:url" content="${escapeHtml(route.canonical || `${DOMAIN}${route.path}`)}">`
  )
  html = html.replace(
    /<meta (?:name|property)="twitter:title" content="[^"]*">/,
    `<meta name="twitter:title" content="${escapeHtml(route.title)}">`
  )
  html = html.replace(
    /<meta (?:name|property)="twitter:description" content="[^"]*">/,
    `<meta name="twitter:description" content="${escapeHtml(route.description)}">`
  )

  // Replace or remove canonical link
  if (route.canonical) {
    html = html.replace(
      /<link rel="canonical" href="[^"]*">/,
      `<link rel="canonical" href="${escapeHtml(route.canonical)}">`
    )
  } else {
    html = html.replace(/\s*<link rel="canonical" href="[^"]*">/, '')
  }

  // Strip homepage-only hreflang tags on routes that do not have distinct localized alternates
  if (!route.keepHreflang) {
    html = html.replace(/\s*<link rel="alternate" hreflang="[^"]*" href="[^"]*" \/>/g, '')
  }

  // Replace JSON-LD block with route-specific JSON-LD
  const jsonLdBlock = buildRouteJsonLd(route)
  html = html.replace(/<script type="application\/ld\+json">[\s\S]*?<\/script>/, jsonLdBlock)

  // Replace #root static fallback HTML with route-specific semantic markup
  html = html.replace(
    /<div id="root">[\s\S]*?<\/div>\s*(?=<\/body>|<script type="module")/,
    `${buildFallbackBody(route)}\n  `
  )

  return html
}

if (!existsSync(DIST_INDEX)) {
  throw new Error(`dist/index.html not found at ${DIST_INDEX}. Run vite build first.`)
}

mkdirSync(SEO_DIR, { recursive: true })
const baseHtml = readFileSync(DIST_INDEX, 'utf8')

const routeMap = new Map()
routeMap.set('/', DIST_INDEX)

for (const route of ROUTES) {
  const outPath = resolve(SEO_DIR, route.file)
  const html = renderRouteHtml(baseHtml, route)
  writeFileSync(outPath, html, 'utf8')
  routeMap.set(route.path, outPath)
}

// Verify every <loc> in public/sitemap.xml has an exact matching self-referencing canonical in generated HTML
const sitemapText = readFileSync(SITEMAP_XML, 'utf8')
const locs = Array.from(sitemapText.matchAll(/<loc>([^<]+)<\/loc>/g)).map((m) => m[1].trim())

for (const loc of locs) {
  const urlObj = new URL(loc)
  const routePath = urlObj.pathname === '/' ? '/' : urlObj.pathname.replace(/\/+$/, '')
  const htmlFile = routeMap.get(routePath)
  if (!htmlFile || !existsSync(htmlFile)) {
    throw new Error(`[SEO Build Gate] Sitemap URL ${loc} has no generated static HTML file!`)
  }
  const content = readFileSync(htmlFile, 'utf8')
  const canonMatch = content.match(/<link rel="canonical" href="([^"]+)"/)
  if (!canonMatch || canonMatch[1] !== loc) {
    throw new Error(
      `[SEO Build Gate] Canonical mismatch for ${loc}: expected "${loc}", got "${canonMatch ? canonMatch[1] : 'NONE'}"`
    )
  }
  if (routePath !== '/' && routePath !== '/latam' && content.includes('hreflang=')) {
    throw new Error(`[SEO Build Gate] Unexpected homepage hreflang leaked onto ${loc}`)
  }
}

console.log(
  `[SEO Prerender] Generated ${ROUTES.length} route HTML files in dist/_seo/ and verified all ${locs.length} sitemap canonicals.`
)
