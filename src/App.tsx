import { useCallback, useEffect, useState } from 'react';
import Lenis from 'lenis';
import { MotionConfig } from 'motion/react';
import { type ActivePage, Navbar } from './components/Navbar';
import { Hero } from './components/Hero';
import { SolutionsBand } from './components/SolutionsBand';
import { UnveilingView } from './components/UnveilingView';
import { ServicesSection } from './components/ServicesSection';
import { JourneySection } from './components/JourneySection';
import { ImpactBanner } from './components/ImpactBanner';
import { ShowcaseSection } from './components/ShowcaseSection';
import { SquadAndPartners } from './components/SquadAndPartners';
import { ContactFooter } from './components/ContactFooter';
import { CalculatorPage } from './components/CalculatorPage';
import { SectionSheet } from './components/SectionReveal';

function getPageFromHash(): ActivePage {
  return window.location.hash.toLowerCase().startsWith('#calculator')
    ? 'calculator'
    : 'home';
}

export default function App() {
  const [activePage, setActivePage] = useState<ActivePage>(() => getPageFromHash());

  useEffect(() => {
    const onHashChange = () => {
      setActivePage(getPageFromHash());
    };
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, []);

  useEffect(() => {
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) return;

    const lenis = new Lenis({
      duration: 1.08,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      smoothWheel: true,
    });

    let rafId = 0;
    const raf = (time: number) => {
      lenis.raf(time);
      rafId = requestAnimationFrame(raf);
    };
    rafId = requestAnimationFrame(raf);

    return () => {
      cancelAnimationFrame(rafId);
      lenis.destroy();
    };
  }, [activePage]);

  const handleNavigate = useCallback((page: ActivePage, hash?: string) => {
    if (page === 'calculator') {
      if (window.location.hash !== '#calculator') {
        window.history.pushState(null, '', '#calculator');
      }
      setActivePage('calculator');
      window.scrollTo({ top: 0, behavior: 'auto' });
      return;
    }

    const targetHash = hash || '#top';
    const switchingFromCalculator = activePage !== 'home';
    setActivePage('home');
    window.history.pushState(null, '', targetHash === '#top' ? window.location.pathname : targetHash);

    const scrollToTarget = () => {
      if (targetHash === '#top') {
        window.scrollTo({ top: 0, behavior: 'smooth' });
        return;
      }
      const el = document.querySelector(targetHash);
      if (el) {
        el.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    };

    if (switchingFromCalculator) {
      window.setTimeout(scrollToTarget, 60);
    } else {
      scrollToTarget();
    }
  }, [activePage]);

  return (
    <MotionConfig reducedMotion="user">
      <div className="min-h-screen bg-[#031126] text-white">
        <Navbar activePage={activePage} onNavigate={handleNavigate} />

        {activePage === 'calculator' ? (
          <main>
            <CalculatorPage onBackHome={() => handleNavigate('home', '#top')} />
          </main>
        ) : (
          <>
            <main>
              <Hero />
              <SolutionsBand />

              <SectionSheet fromColor="#03152E" bgColor="#F4F6F8">
                <UnveilingView />
              </SectionSheet>

              <SectionSheet fromColor="#F4F6F8" bgColor="#050F1E">
                <JourneySection />
              </SectionSheet>

              <ServicesSection />
              <ImpactBanner />

              <SectionSheet fromColor="#03152E" bgColor="#F4F6F8">
                <ShowcaseSection />
              </SectionSheet>

              <SquadAndPartners />
            </main>

            <ContactFooter />
          </>
        )}
      </div>
    </MotionConfig>
  );
}
