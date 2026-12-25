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
import { ExtensionPage } from './components/ExtensionPage';
import { PrivacyPage } from './components/PrivacyPage';
import { SectionSheet } from './components/SectionReveal';

function getPageFromLocation(): ActivePage {
  const path = window.location.pathname.toLowerCase().replace(/\/+$/, '');
  const hash = window.location.hash.toLowerCase();
  if (path === '/privacy' || hash.startsWith('#privacy')) return 'privacy';
  if (path === '/extension' || hash.startsWith('#extension')) return 'extension';
  return 'home';
}

const PAGE_SEO: Record<ActivePage, { canonical: string; description: string }> = {
  home: {
    canonical: 'https://www.sekatacreative.com/',
    description:
      'Sekata Creative is a one-stop creative agency in Jakarta, Indonesia (est. 2023) for KOL & Talent Management, Event Organizer, Production House, Hard Production, Social Media Management, Livestream Production, and Massive Campaigns.',
  },
  extension: {
    canonical: 'https://www.sekatacreative.com/extension',
    description:
      'Sekata Creative — Listing Manager Chrome Extension. Rekap data kreator (KOL), hitung performa konten non-pinned (ER, VFR, Est. CPV/CPE), dan export ke Excel (.xlsx) rapi langsung dari browser.',
  },
  privacy: {
    canonical: 'https://www.sekatacreative.com/privacy',
    description:
      'Privacy Policy for Sekata Creative — Listing Manager Chrome Extension. 100% local storage in chrome.storage.local with no external data transmission.',
  },
};

export default function App() {
  const [activePage, setActivePage] = useState<ActivePage>(() => getPageFromLocation());

  useEffect(() => {
    const seo = PAGE_SEO[activePage];
    const canonicalEl = document.querySelector<HTMLLinkElement>('link[rel="canonical"]');
    if (canonicalEl) canonicalEl.href = seo.canonical;

    const ogUrlEl = document.querySelector<HTMLMetaElement>('meta[property="og:url"]');
    if (ogUrlEl) ogUrlEl.content = seo.canonical;

    const descEl = document.querySelector<HTMLMetaElement>('meta[name="description"]');
    if (descEl) descEl.content = seo.description;

    const ogDescEl = document.querySelector<HTMLMetaElement>('meta[property="og:description"]');
    if (ogDescEl) ogDescEl.content = seo.description;

    const twDescEl = document.querySelector<HTMLMetaElement>('meta[name="twitter:description"]');
    if (twDescEl) twDescEl.content = seo.description;
  }, [activePage]);

  useEffect(() => {
    const syncRoute = () => setActivePage(getPageFromLocation());
    window.addEventListener('hashchange', syncRoute);
    window.addEventListener('popstate', syncRoute);
    return () => {
      window.removeEventListener('hashchange', syncRoute);
      window.removeEventListener('popstate', syncRoute);
    };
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
    if (page === 'extension') {
      if (window.location.pathname !== '/extension') {
        window.history.pushState(null, '', '/extension');
      }
      setActivePage('extension');
      window.scrollTo({ top: 0, behavior: 'auto' });
      return;
    }

    if (page === 'privacy') {
      if (window.location.pathname !== '/privacy') {
        window.history.pushState(null, '', '/privacy');
      }
      setActivePage('privacy');
      window.scrollTo({ top: 0, behavior: 'auto' });
      return;
    }

    const targetHash = hash || '#top';
    const switchingFromSubpage = activePage !== 'home';
    setActivePage('home');
    window.history.pushState(null, '', targetHash === '#top' ? '/' : `/${targetHash}`);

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

    if (switchingFromSubpage) {
      window.setTimeout(scrollToTarget, 60);
    } else {
      scrollToTarget();
    }
  }, [activePage]);

  return (
    <MotionConfig reducedMotion="user">
      <div className="min-h-screen bg-[#031126] text-white">
        <Navbar activePage={activePage} onNavigate={handleNavigate} />

        {activePage === 'extension' ? (
          <main>
            <ExtensionPage
              onBackHome={() => handleNavigate('home', '#top')}
              onOpenPrivacy={() => handleNavigate('privacy')}
            />
          </main>
        ) : activePage === 'privacy' ? (
          <main>
            <PrivacyPage onBackHome={() => handleNavigate('home', '#top')} />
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
