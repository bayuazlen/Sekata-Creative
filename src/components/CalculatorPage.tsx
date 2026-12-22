import { useEffect, useRef, useState } from 'react';
import { motion } from 'motion/react';
import { ArrowLeft, Calculator, ShieldCheck, TrendingUp } from 'lucide-react';
import { DynamicWaveCanvas } from './DynamicWaveCanvas';

interface CalculatorPageProps {
  onBackHome: () => void;
}

export function CalculatorPage({ onBackHome }: CalculatorPageProps) {
  const iframeRef = useRef<HTMLIFrameElement>(null);
  const [frameHeight, setFrameHeight] = useState(1180);

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'auto' });
  }, []);

  useEffect(() => {
    const iframe = iframeRef.current;
    if (!iframe) return;

    let ro: ResizeObserver | null = null;
    let mo: MutationObserver | null = null;
    let intervalId = 0;

    const updateHeight = () => {
      try {
        const doc = iframe.contentWindow?.document;
        if (!doc?.body) return;
        const shell = doc.querySelector('.app-shell') as HTMLElement | null;
        const nextHeight = Math.max(
          860,
          Math.ceil((shell ? shell.scrollHeight : doc.body.scrollHeight) + 24),
        );
        setFrameHeight((prev) => (Math.abs(prev - nextHeight) > 4 ? nextHeight : prev));
      } catch {
        // Ignore transient load states
      }
    };

    const attachObservers = () => {
      updateHeight();
      try {
        const doc = iframe.contentWindow?.document;
        if (!doc?.body) return;

        ro?.disconnect();
        ro = new ResizeObserver(updateHeight);
        ro.observe(doc.body);

        mo?.disconnect();
        mo = new MutationObserver(updateHeight);
        mo.observe(doc.body, {
          childList: true,
          subtree: true,
          attributes: true,
          attributeFilter: ['class', 'hidden', 'style', 'data-theme'],
        });

        doc.addEventListener('click', () => window.setTimeout(updateHeight, 80));
        doc.addEventListener('input', () => window.setTimeout(updateHeight, 60));
      } catch {
        // Ignore if not yet ready
      }
    };

    iframe.addEventListener('load', attachObservers);
    if (iframe.contentDocument?.readyState === 'complete') {
      attachObservers();
    }
    intervalId = window.setInterval(updateHeight, 700);

    return () => {
      iframe.removeEventListener('load', attachObservers);
      ro?.disconnect();
      mo?.disconnect();
      window.clearInterval(intervalId);
    };
  }, []);

  return (
    <section
      id="calculator-page"
      className="sekata-wave-mesh relative min-h-screen overflow-hidden bg-[#031126] pt-28 pb-12 text-white lg:pt-32"
    >
      {/* Matching Sekata Creative living wave background */}
      <img
        src="/assets/wave-bg.jpg"
        alt=""
        aria-hidden="true"
        className="wave-drift pointer-events-none fixed inset-0 h-full w-full object-cover opacity-38"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 overflow-hidden"
      >
        <DynamicWaveCanvas className="opacity-92" />
        <div className="hero-aurora-lime absolute top-[8%] right-[4%] h-[460px] w-[460px] rounded-full bg-[#A8CC3E]/20 blur-[120px] mix-blend-screen" />
        <div className="hero-aurora-navy absolute bottom-[10%] left-[4%] h-[440px] w-[440px] rounded-full bg-[#1C6DD0]/22 blur-[125px] mix-blend-screen" />
      </div>
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 bg-gradient-to-b from-[#021227]/68 via-[#03152E]/50 to-[#021227]/78"
      />

      {/* Editorial Page Header */}
      <div className="relative z-10 mx-auto max-w-[1440px] px-6 pb-8 lg:px-12">
        <motion.div
          initial={{ opacity: 0.3, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
          className="flex flex-col justify-between gap-6 border-b border-white/12 pb-8 lg:flex-row lg:items-end"
        >
          <div className="max-w-2xl">
            <button
              type="button"
              onClick={onBackHome}
              className="mb-5 inline-flex items-center gap-2 rounded-full border border-white/25 bg-white/8 px-3.5 py-1.5 text-[12px] font-medium text-white/85 backdrop-blur-md transition-colors hover:border-[#A8CC3E] hover:text-[#D5EF87]"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              Back to Home
            </button>

            <h1 className="font-display text-[clamp(2rem,4vw,3.35rem)] leading-[1.06] font-normal tracking-[-0.03em] text-white">
              ER &amp; Avg. Views{' '}
              <span className="text-[#D5EF87]">Calculator.</span>
            </h1>
            <p className="mt-3.5 max-w-[60ch] text-[15px] leading-[1.68] text-white/75 sm:text-[16px]">
              Hitung Engagement Rate, Average Views (Mean, Trimmed &amp; Median),
              estimasi CPV, deteksi suntik konten, dan audit keaslian KOL secara
              langsung di browser.
            </p>
          </div>

          <div className="flex flex-wrap gap-2.5 text-[12px]">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-white/20 bg-white/8 px-3.5 py-1.5 text-white/85 backdrop-blur-md">
              <Calculator className="h-3.5 w-3.5 text-[#A8CC3E]" />
              ER, Mean &amp; Median
            </span>
            <span className="inline-flex items-center gap-1.5 rounded-full border border-white/20 bg-white/8 px-3.5 py-1.5 text-white/85 backdrop-blur-md">
              <TrendingUp className="h-3.5 w-3.5 text-[#A8CC3E]" />
              CPV &amp; Fair Price
            </span>
            <span className="inline-flex items-center gap-1.5 rounded-full border border-white/20 bg-white/8 px-3.5 py-1.5 text-white/85 backdrop-blur-md">
              <ShieldCheck className="h-3.5 w-3.5 text-[#A8CC3E]" />
              Audit Fake Engagement
            </span>
          </div>
        </motion.div>
      </div>

      {/* Seamless transparent auto-resizing embedded calculator */}
      <div className="relative z-10 w-full">
        <iframe
          ref={iframeRef}
          src="/calculator/index.html?embedded=1"
          title="Sekata Creative ER & AVG Views Calculator"
          scrolling="no"
          style={{
            height: `${frameHeight}px`,
            background: 'transparent',
            colorScheme: 'dark',
          }}
          className="block w-full border-0 bg-transparent transition-[height] duration-200"
        />
      </div>

      {/* Subtle unified site footer bar on Calculator page */}
      <footer className="relative z-10 mx-auto mt-4 flex max-w-[1440px] flex-col justify-between gap-3 border-t border-white/12 px-6 pt-8 pb-4 text-[12.5px] text-white/55 sm:flex-row sm:items-center lg:px-12">
        <p>© 2025–2026 Sekata Creative. All rights reserved.</p>
        <p>ER &amp; Avg. Views Calculator · Built for creators &amp; brands</p>
      </footer>
    </section>
  );
}
