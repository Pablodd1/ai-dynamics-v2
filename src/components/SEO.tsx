/* eslint-disable react-refresh/only-export-components */
import { useEffect } from 'react'
import { useLocation } from 'react-router-dom'

interface SEOProps {
  title?: string
  description?: string
  ogImage?: string
  ogType?: string
  canonical?: string
  noindex?: boolean
  schema?: object
}

const defaultDescription = "Miami-based AI Consulting, $99 Workflow Audits, Custom Automation & Corporate Staff Training across Healthcare, Legal, Real Estate, Construction & Logistics. Backed by 21 production AI platforms."

const defaultOgImage = "https://www.aidynamic.pro/og-image.jpg"

const HREFLANG_ALTERNATES: { hreflang: string; href: string }[] = [
  { hreflang: 'en', href: 'https://www.aidynamic.pro/' },
  { hreflang: 'en-US', href: 'https://www.aidynamic.pro/' },
  { hreflang: 'es', href: 'https://www.aidynamic.pro/latam' },
  { hreflang: 'es-419', href: 'https://www.aidynamic.pro/latam' },
  { hreflang: 'es-CL', href: 'https://www.aidynamic.pro/latam' },
  { hreflang: 'es-CO', href: 'https://www.aidynamic.pro/latam' },
  { hreflang: 'es-PE', href: 'https://www.aidynamic.pro/latam' },
  { hreflang: 'es-AR', href: 'https://www.aidynamic.pro/latam' },
  { hreflang: 'es-MX', href: 'https://www.aidynamic.pro/latam' },
  { hreflang: 'es-VE', href: 'https://www.aidynamic.pro/latam' },
  { hreflang: 'x-default', href: 'https://www.aidynamic.pro/' },
]

export function SEO({
  title = "Embedded AI Developers & Consultants · Built & Staff-Trained Until Gold | AI Dynamic Pro",
  description = defaultDescription,
  ogImage = defaultOgImage,
  ogType = "website",
  canonical,
  noindex = false,
  schema
}: SEOProps) {
  const location = useLocation()
  const normalizedPath = location.pathname === '/' ? '/' : location.pathname.replace(/\/+$/, '')
  const url = `https://www.aidynamic.pro${normalizedPath}`
  const resolvedCanonical = canonical || url

  useEffect(() => {
    document.title = title

    const metaTags: Record<string, string> = {
      'description': description,
      'keywords': 'AI consulting Miami, business workflow audit, enterprise staff AI training, AI automation, small business automation, workflow automation, business process automation, AI for healthcare, AI for legal, AI for real estate, AI for construction, 24/7 bilingual AI receptionist, AI Dynamic Pro, Jasmel Acosta',
      'author': 'AI Dynamic Pro',
      'robots': noindex ? 'noindex, nofollow' : 'index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1',
      'googlebot': noindex ? 'noindex, nofollow' : 'index, follow',
      'bingbot': noindex ? 'noindex, nofollow' : 'index, follow',
      'viewport': 'width=device-width, initial-scale=1.0',
      'theme-color': '#0a0a0f',
      'format-detection': 'telephone=no',

      // Open Graph
      'og:title': title,
      'og:description': description,
      'og:type': ogType,
      'og:url': resolvedCanonical,
      'og:image': ogImage,
      'og:image:width': '1200',
      'og:image:height': '630',
      'og:image:alt': title,
      'og:site_name': 'AI Dynamic Pro',
      'og:locale': normalizedPath === '/latam' ? 'es_ES' : 'en_US',
      'og:locale:alternate': normalizedPath === '/latam' ? 'en_US' : 'es_ES',

      // Twitter/X
      'twitter:card': 'summary_large_image',
      'twitter:url': resolvedCanonical,
      'twitter:site': '@aidynamicpro',
      'twitter:creator': '@jasmelacosta',
      'twitter:title': title,
      'twitter:description': description,
      'twitter:image': ogImage,
      'twitter:image:alt': title,

      // Apple / iOS
      'apple-mobile-web-app-capable': 'yes',
      'apple-mobile-web-app-status-bar-style': 'black-translucent',
      'apple-mobile-web-app-title': 'AI Dynamics',

      // Microsoft
      'msapplication-TileColor': '#0a0a0f',
      'msapplication-config': '/browserconfig.xml',
    }

    // Update or create meta tags
    for (const [name, content] of Object.entries(metaTags)) {
      if (!content) continue

      let meta: HTMLMetaElement | null
      if (name.startsWith('og:')) {
        meta = document.querySelector(`meta[property="${name}"]`)
        if (!meta) {
          meta = document.createElement('meta')
          meta.setAttribute('property', name)
          document.head.appendChild(meta)
        }
      } else {
        meta = document.querySelector(`meta[name="${name}"], meta[property="${name}"]`)
        if (!meta) {
          meta = document.createElement('meta')
          meta.setAttribute('name', name)
          document.head.appendChild(meta)
        }
      }
      meta.setAttribute('content', content)
    }

    // Update or remove canonical link (never place a canonical on 404/noindex pages unless explicit)
    let linkCanonical = document.querySelector('link[rel="canonical"]') as HTMLLinkElement | null
    if (noindex && !canonical) {
      linkCanonical?.remove()
    } else {
      if (!linkCanonical) {
        linkCanonical = document.createElement('link')
        linkCanonical.setAttribute('rel', 'canonical')
        document.head.appendChild(linkCanonical)
      }
      linkCanonical.setAttribute('href', resolvedCanonical)
    }

    // Keep hreflang alternates strictly on localized pair routes ('/' <-> '/latam')
    document.querySelectorAll('link[rel="alternate"][hreflang]').forEach(el => el.remove())
    if (!noindex && (normalizedPath === '/' || normalizedPath === '/latam')) {
      for (const alt of HREFLANG_ALTERNATES) {
        const linkAlt = document.createElement('link')
        linkAlt.setAttribute('rel', 'alternate')
        linkAlt.setAttribute('hreflang', alt.hreflang)
        linkAlt.setAttribute('href', alt.href)
        document.head.appendChild(linkAlt)
      }
    }

    // Add JSON-LD schema
    if (schema) {
      let scriptTag = document.getElementById('json-ld-schema') as HTMLScriptElement | null
      if (!scriptTag) {
        scriptTag = document.createElement('script')
        scriptTag.id = 'json-ld-schema'
        scriptTag.setAttribute('type', 'application/ld+json')
        document.head.appendChild(scriptTag)
      }
      scriptTag.textContent = JSON.stringify(schema)
    }

    return () => {
      // Cleanup only our dynamically added tags on unmount
      document.querySelectorAll('meta[data-dynamic="seo"]').forEach(el => el.remove())
    }
  }, [title, description, ogImage, ogType, canonical, noindex, schema, normalizedPath, resolvedCanonical])

  return null
}

// Pre-built schemas for common pages
export const organizationSchema = {
  "@context": "https://schema.org",
  "@type": "Organization",
  "@id": "https://www.aidynamic.pro/#organization",
  "name": "AI Dynamics",
  "alternateName": "AI Dynamics.PRO",
  "url": "https://www.aidynamic.pro",
  "logo": {
    "@type": "ImageObject",
    "url": "https://www.aidynamic.pro/og-image.png",
    "width": 1200,
    "height": 630
  },
  "description": defaultDescription,
  "foundingDate": "2024",
  "address": {
    "@type": "PostalAddress",
    "addressLocality": "Miami",
    "addressRegion": "FL",
    "addressCountry": "US"
  },
  "contactPoint": {
    "@type": "ContactPoint",
    "telephone": "+1-786-643-2099",
    "contactType": "customer service",
    "email": "jasmel@aidynamic.pro",
    "areaServed": "US-FL",
    "availableLanguage": ["English", "Spanish"]
  },
  "sameAs": [
    "https://github.com/Pablodd1",
    "https://www.linkedin.com/in/ai-dynamic-75983a407/",
    "https://www.instagram.com/aidynamicspro/",
    "https://t.me/aidynamicpro"
  ],
  "areaServed": {
    "@type": "City",
    "name": "Miami",
    "containedInPlace": {
      "@type": "State",
      "name": "Florida"
    }
  },
  "hasOfferCatalog": {
    "@type": "OfferCatalog",
    "name": "AI Services",
    "itemListElement": [
      {
        "@type": "Offer",
        "itemOffered": {
          "@type": "Service",
          "name": "Custom AI Agents",
          "description": "Intelligent agents tailored to your business operations"
        }
      },
      {
        "@type": "Offer",
        "itemOffered": {
          "@type": "Service",
          "name": "Workflow Automation",
          "description": "End-to-end process automation and optimization"
        }
      },
      {
        "@type": "Offer",
        "itemOffered": {
          "@type": "Service",
          "name": "AI Integration",
          "description": "Seamless integration of AI into existing systems"
        }
      }
    ]
  }
}

export const localBusinessSchema = {
  "@context": "https://schema.org",
  "@type": "ProfessionalService",
  "@id": "https://www.aidynamic.pro/#business",
  "name": "AI Dynamics",
  "image": "https://www.aidynamic.pro/og-image.jpg",
  "url": "https://www.aidynamic.pro",
  "telephone": "+1-786-643-2099",
  "email": "jasmel@aidynamic.pro",
  "priceRange": "$$$",
  "address": {
    "@type": "PostalAddress",
    "addressLocality": "Miami",
    "addressRegion": "FL",
    "postalCode": "33101",
    "addressCountry": "US"
  },
  "geo": {
    "@type": "GeoCoordinates",
    "latitude": 25.7617,
    "longitude": -80.1918
  },
  "openingHoursSpecification": [
    {
      "@type": "OpeningHoursSpecification",
      "dayOfWeek": ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday"],
      "opens": "09:00",
      "closes": "18:00"
    }
  ],
  "serviceType": [
    "AI Consulting",
    "Business Process Automation",
    "Machine Learning Integration",
    "Custom AI Development"
  ],
  "aggregateRating": {
    "@type": "AggregateRating",
    "ratingValue": "4.9",
    "reviewCount": "47"
  }
}

export const websiteSchema = {
  "@context": "https://schema.org",
  "@type": "WebSite",
  "@id": "https://www.aidynamic.pro/#website",
  "url": "https://www.aidynamic.pro",
  "name": "AI Dynamics",
  "alternateName": "AI Dynamics.PRO",
  "publisher": {
    "@id": "https://www.aidynamic.pro/#organization"
  },
  "potentialAction": {
    "@type": "SearchAction",
    "target": {
      "@type": "EntryPoint",
      "urlTemplate": "https://www.aidynamic.pro/projects?q={search_term_string}"
    },
    "query-input": "required name=search_term_string"
  },
  "inLanguage": ["en-US", "es-ES"]
}

export const serviceSchema = {
  "@context": "https://schema.org",
  "@type": "Service",
  "serviceType": "AI Consulting and Automation",
  "provider": {
    "@id": "https://www.aidynamic.pro/#organization"
  },
  "areaServed": {
    "@type": "State",
    "name": "Florida"
  },
  "hasOfferCatalog": {
    "@type": "OfferCatalog",
    "name": "AI Dynamics Services",
    "itemListElement": [
      {
        "@type": "ListItem",
        "position": 1,
        "item": {
          "@type": "Offer",
          "itemOffered": {
            "@type": "Service",
            "name": "Custom AI Agents",
            "description": "Intelligent agents for customer service, scheduling, and operations"
          }
        }
      },
      {
        "@type": "ListItem",
        "position": 2,
        "item": {
          "@type": "Offer",
          "itemOffered": {
            "@type": "Service",
            "name": "Workflow Automation",
            "description": "Automate repetitive tasks and document processing"
          }
        }
      },
      {
        "@type": "ListItem",
        "position": 3,
        "item": {
          "@type": "Offer",
          "itemOffered": {
            "@type": "Service",
            "name": "AI Integration",
            "description": "Seamless AI integration into existing business systems"
          }
        }
      },
      {
        "@type": "ListItem",
        "position": 4,
        "item": {
          "@type": "Offer",
          "itemOffered": {
            "@type": "Service",
            "name": "Process Intelligence",
            "description": "AI-powered analytics and process optimization"
          }
        }
      },
      {
        "@type": "ListItem",
        "position": 5,
        "item": {
          "@type": "Offer",
          "itemOffered": {
            "@type": "Service",
            "name": "AI Strategy",
            "description": "Roadmap development for AI adoption and digital transformation"
          }
        }
      },
      {
        "@type": "ListItem",
        "position": 6,
        "item": {
          "@type": "Offer",
          "itemOffered": {
            "@type": "Service",
            "name": "Staff Augmentation",
            "description": "On-demand AI engineering and development resources"
          }
        }
      }
    ]
  }
}

export const breadcrumbSchema = (items: { name: string; url: string }[]) => ({
  "@context": "https://schema.org",
  "@type": "BreadcrumbList",
  "itemListElement": items.map((item, index) => ({
    "@type": "ListItem",
    "position": index + 1,
    "name": item.name,
    "item": item.url
  }))
})

export default SEO
