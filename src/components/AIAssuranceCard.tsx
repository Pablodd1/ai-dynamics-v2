import { Link } from 'react-router-dom'
import { ArrowRight, Shield } from 'lucide-react'

export default function AIAssuranceCard({ spanish = false }: { spanish?: boolean }) {
  return (
    <section aria-labelledby="ai-assurance-title" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div lang={spanish ? 'es' : 'en'} className="rounded-2xl border border-luxury-gold/30 bg-white/[0.03] p-6 sm:p-8 flex flex-col md:flex-row md:items-center gap-6">
        <Shield className="w-10 h-10 shrink-0 text-luxury-gold" aria-hidden="true" />
        <div className="flex-1">
          <p className="text-xs uppercase tracking-widest font-mono text-luxury-gold mb-2">{spanish ? 'Evaluación de IA' : 'AI assurance'}</p>
          <h2 id="ai-assurance-title" className="text-2xl sm:text-3xl font-serif font-bold text-white mb-3">{spanish ? 'Evaluación de riesgos, seguridad y gobernanza de IA' : 'AI Risk, Security & Governance Assessment'}</h2>
          <p className="text-luxury-silver leading-relaxed">{spanish ? 'Revise un flujo de IA definido antes de implementarlo o ampliarlo. Reciba hallazgos sustentados en evidencia, límites y prioridades de remediación.' : 'Review a defined AI workflow before deployment or expansion. Receive evidence-based findings, limitations and prioritized remediation recommendations.'}</p>
        </div>
        <Link to={spanish ? '/services/ai-assurance#espanol' : '/services/ai-assurance'} className="inline-flex items-center justify-center gap-2 rounded-xl px-5 py-3 text-sm font-semibold bg-luxury-gold text-dark hover:bg-luxury-champagne focus-visible:outline focus-visible:outline-2 focus-visible:outline-white">
          {spanish ? 'Más información' : 'Explore assessment'} <ArrowRight className="w-4 h-4" aria-hidden="true" />
        </Link>
      </div>
    </section>
  )
}
