import Navigation from './components/Navigation'
import Hero from './components/Hero'
import SEO from './components/SEO'
import VisionGlassSystemsDeck from './components/VisionGlassSystemsDeck'
import AIAssuranceCard from './components/AIAssuranceCard'
import SystemArchitectureShowcase from './components/SystemArchitectureShowcase'
import FeaturedProjects from './components/FeaturedProjects'
import InstantJAssPreview from './components/InstantJAssPreview'
import LiveCallSimulator from './components/LiveCallSimulator'
import ROICalculator from './components/ROICalculator'
import Pricing from './components/Pricing'
import Founder from './components/Founder'
import FAQ from './components/FAQ'
import Contact from './components/Contact'
import Footer from './components/Footer'
import AIAssistantWidget from './components/AIAssistantWidget'

function LandingPage() {
  return (
    <div className="min-h-screen bg-[#040407] text-white overflow-x-clip">
      <SEO
        title="AI Consulting & Automation in Miami for Clinics & Small Businesses | AI Dynamic Pro"
        description="AI Dynamic Pro (AI Dynamics) builds and trains practical AI for Miami clinics and small businesses: workflow automation, 24/7 bilingual AI receptionist, medical scribe, staff bootcamp, and AI risk & governance assessments."
        canonical="https://www.aidynamic.pro/"
      />
      <Navigation />
      <main>
        <Hero />
        <VisionGlassSystemsDeck />
        <AIAssuranceCard />
        <SystemArchitectureShowcase />
        <FeaturedProjects />
        <InstantJAssPreview />
        <LiveCallSimulator />
        <ROICalculator />
        <Pricing />
        <Founder />
        <FAQ />
        <Contact />
      </main>
      <Footer />
      <AIAssistantWidget />
    </div>
  )
}

export default LandingPage
