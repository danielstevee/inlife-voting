import CTASection from '../../components/home/CTASection'
import FeaturedCandidates from '../../components/home/FeaturedCandidates'
import HeroSection from '../../components/home/HeroSection'
import HowItWorks from '../../components/home/HowItWorks'
import Layout from '../../components/layout/Layout'

export default function LandingPage() {
  return (
    <Layout>
      <HeroSection />
      <HowItWorks />
      <FeaturedCandidates />
      <CTASection />
    </Layout>
  )
}
