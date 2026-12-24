import { useEffect } from 'react'
import { useLocation } from 'react-router-dom'
import { ArrowRight, Shield } from 'lucide-react'
import SEO from '../../components/SEO'

const title = 'AI Risk, Security & Governance Assessment | AI Dynamic Pro'
const description = 'Scoped AI readiness assessments for businesses: review security, privacy, human oversight, reliability and governance; receive evidence-based findings and remediation priorities.'
const url = 'https://www.aidynamic.pro/services/ai-assurance'
const areas = [
  ['Governance & accountability', 'AI inventory, ownership, intended use, policies, escalation and human oversight.'],
  ['Data & security', 'Review permissions, data flows, vendor controls, retention and safeguards for sensitive information.'],
  ['Quality & reliability', 'Agreed tests using synthetic or otherwise authorized data, including errors, unsafe outputs and recovery.'],
  ['Evidence & next steps', 'Document findings, severity, limitations and remediation priorities; agree on any subsequent retesting separately.'],
]

export default function AIAssuranceService() {
  const { hash } = useLocation()
  useEffect(() => {
    if (hash === '#espanol') document.getElementById('espanol')?.scrollIntoView()
    else window.scrollTo(0, 0)
  }, [hash])

  return (
    <div className="min-h-screen bg-[#0a0a0f] text-white">
      <SEO title={title} description={description} canonical={url} schema={{ '@context': 'https://schema.org', '@type': 'Service', name: 'AI Risk, Security & Governance Assessment', description, url, provider: { '@type': 'Organization', name: 'AI Dynamic Pro', url: 'https://www.aidynamic.pro/' } }} />
      <header className="border-b border-white/10 px-4 sm:px-8 py-5"><a href="/" className="font-serif text-xl text-luxury-gold font-bold">AI Dynamic Pro</a><a href="/#services" className="float-right underline text-zinc-200">All services</a></header>
      <main className="max-w-4xl mx-auto px-4 sm:px-6 pt-32 pb-20">
        <header className="mb-10 pb-8 border-b border-white/10">
          <Shield className="w-10 h-10 text-luxury-gold mb-5" aria-hidden="true" />
          <p className="text-xs uppercase tracking-widest font-mono text-luxury-gold mb-3">AI assurance services</p>
          <h1 className="text-3xl sm:text-5xl font-serif font-bold leading-tight mb-5">AI Risk, Security &amp; Governance Assessment</h1>
          <p className="text-lg text-zinc-200 leading-relaxed mb-4">Know where your AI workflow may fail before you deploy it or scale it. We offer scoped readiness assessments for local, cloud and third-party AI in healthcare, professional services, hospitality and other businesses.</p>
          <a href="#espanol" lang="es" className="text-luxury-gold underline underline-offset-4">Información en español</a>
        </header>
        <section className="mb-10" aria-labelledby="review-title">
          <h2 id="review-title" className="text-2xl font-serif font-bold mb-5">What we review</h2>
          <div className="grid sm:grid-cols-2 gap-4">
            {areas.map(([heading, body]) => <article key={heading} className="rounded-2xl border border-white/10 bg-white/[0.03] p-5"><h3 className="text-lg font-semibold mb-2">{heading}</h3><p className="text-zinc-300 leading-relaxed">{body}</p></article>)}
          </div>
        </section>
        <section className="mb-10 space-y-3" aria-labelledby="scope-title">
          <h2 id="scope-title" className="text-2xl font-serif font-bold">What you receive</h2>
          <p className="text-zinc-300 leading-relaxed">An agreed scope, a dated assessment report distinguishing observed findings from untested areas, and a prioritized action plan. We can reference relevant frameworks such as NIST AI RMF and applicable HIPAA requirements. Technical testing requires your explicit authorization.</p>
          <p className="text-zinc-300 leading-relaxed">This is a readiness assessment, not legal advice, an accredited certification, a HIPAA compliance guarantee or a guarantee of security. Where formal certification is required, an appropriately accredited independent provider is needed. Remediation and any independent retest are separate from the assessment.</p>
          <p className="text-zinc-300 leading-relaxed">Looking for a clinic efficiency and human-in-the-loop audit instead? <a href="/services/ai-audit" className="text-luxury-gold underline underline-offset-4">See our existing clinic AI audit service.</a></p>
        </section>
        <section className="rounded-2xl border border-luxury-gold/40 bg-luxury-gold/5 p-6 sm:p-8 mb-12" aria-labelledby="quote-title">
          <h2 id="quote-title" className="text-2xl font-serif font-bold mb-3">Request a scoped quote</h2>
          <p className="text-zinc-200 mb-4">Start with a business-level discussion of the AI workflow, intended use and assessment objectives. Choose a preferred call time, subject to confirmation. Please do not include patient information, credentials, secrets or confidential files.</p>
          <a href="/booking?service=free_ai_consultation&interest=ai-assurance" className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-luxury-gold text-dark text-sm font-semibold hover:bg-luxury-champagne">Request a scoping call <ArrowRight className="w-4 h-4" aria-hidden="true" /></a>
        </section>
        <section id="espanol" lang="es" className="scroll-mt-32 space-y-4" aria-labelledby="spanish-title">
          <h2 id="spanish-title" className="text-2xl font-serif font-bold">Evaluación de riesgos, seguridad y gobernanza de IA</h2>
          <p className="text-zinc-300 leading-relaxed">Evaluamos un flujo de IA acordado para revisar privacidad, seguridad, supervisión humana, confiabilidad y gobernanza. Entregamos un informe fechado con evidencia, áreas no evaluadas y recomendaciones priorizadas.</p>
          <p className="text-zinc-300 leading-relaxed">No es asesoría legal, certificación acreditada ni garantía de cumplimiento o seguridad. Las pruebas técnicas requieren autorización expresa. La remediación y las nuevas pruebas se acuerdan por separado. Para certificación formal, se requiere un proveedor independiente acreditado.</p>
          <p className="text-zinc-300 leading-relaxed">Solicite una cotización según el alcance. No comparta datos de pacientes, contraseñas, secretos ni archivos confidenciales en el formulario.</p>
          <a href="/booking?service=free_ai_consultation&interest=ai-assurance" className="inline-flex items-center gap-2 text-luxury-gold underline underline-offset-4">Solicitar una llamada <ArrowRight className="w-4 h-4" aria-hidden="true" /></a>
        </section>
      </main>
      <footer className="border-t border-white/10 p-6 text-center text-zinc-300"><a className="underline" href="/privacy">Privacy policy</a> · <a className="underline" href="tel:+17866432099">+1 (786) 643-2099</a></footer>
    </div>
  )
}
