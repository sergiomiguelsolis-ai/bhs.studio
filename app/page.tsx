import SmoothScroll from '@/components/ui/SmoothScroll';
import Cursor from '@/components/ui/Cursor';
import Grain from '@/components/ui/Grain';
import WaveBackground from '@/components/ui/WaveBackground';
import SoundToggle from '@/components/ui/SoundToggle';
import Menu from '@/components/ui/Menu';
import Hero from '@/components/sections/Hero';
import Manifesto from '@/components/sections/Manifesto';
import PortfolioTitle from '@/components/sections/PortfolioTitle';
import ProjectsGrid from '@/components/sections/ProjectsGrid';
import FeaturedCase from '@/components/sections/FeaturedCase';
import About from '@/components/sections/About';
import ServiceLED from '@/components/sections/ServiceLED';
import Packages from '@/components/sections/Packages';
import FAQ from '@/components/sections/FAQ';
import FooterCTA from '@/components/sections/FooterCTA';

export default function Home() {
  return (
    <>
      <SmoothScroll />
      <WaveBackground />
      <Menu />
      <main className="relative z-[1]">
        <Hero />
        <Manifesto />
        <PortfolioTitle />
        <ProjectsGrid />
        <FeaturedCase />
        <About />
        <ServiceLED />
        <Packages />
        <FAQ />
      </main>
      <FooterCTA />
      <SoundToggle />
      <Cursor />
      <Grain />
    </>
  );
}
