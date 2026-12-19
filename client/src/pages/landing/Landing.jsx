import useReveal from '../../hooks/useReveal';
import LandingNavbar from '../../components/landing/LandingNavbar';
import Hero from '../../components/landing/Hero';
import HowItWorks from '../../components/landing/HowItWorks';
import AiAssistantSection from '../../components/landing/AiAssistantSection';
import Features from '../../components/landing/Features';
import BusinessExamples from '../../components/landing/BusinessExamples';
import CustomizationShowcase from '../../components/landing/CustomizationShowcase';
import Pricing from '../../components/landing/Pricing';
import CtaSection from '../../components/landing/CtaSection';
import LandingFooter from '../../components/landing/LandingFooter';

export default function Landing() {
  const ref = useReveal();

  return (
    <div ref={ref} className="landing">
      <LandingNavbar />
      <main>
        <Hero />
        <HowItWorks />
        <AiAssistantSection />
        <BusinessExamples />
        <Features />
        <CustomizationShowcase />
        <Pricing />
        <CtaSection />
      </main>
      <LandingFooter />
    </div>
  );
}
