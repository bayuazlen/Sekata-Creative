import { useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { CheckCircle2, Expand, X } from 'lucide-react';
import { CASE_STUDIES, type CaseStudyImage } from '../data/sekata';
import { SectionReveal } from './SectionReveal';

export function ShowcaseSection() {
  const [activeId, setActiveId] = useState(CASE_STUDIES[0].id);
  const [lightboxImg, setLightboxImg] = useState<CaseStudyImage | null>(null);

  const activeCase =
    CASE_STUDIES.find((item) => item.id === activeId) ?? CASE_STUDIES[0];

  const renderGallery = () => {
    const imgs = activeCase.gallery;

    if (activeCase.galleryLayout === 'portrait-2') {
      return (
        <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2">
          {imgs.map((img) => (
            <button
              key={img.src}
              type="button"
              onClick={() => setLightboxImg(img)}
              className="group relative aspect-[3/4] max-h-[440px] w-full overflow-hidden rounded-[10px] bg-[#04162E] text-left"
              aria-label={`Zoom image: ${img.alt}`}
            >
              <img
                src={img.src}
                alt={img.alt}
                className="h-full w-full object-cover object-top transition-transform duration-500 group-hover:scale-[1.03]"
              />
              <span className="pointer-events-none absolute top-3 right-3 inline-flex h-8 w-8 items-center justify-center rounded-full bg-[#04162E]/65 text-white opacity-0 backdrop-blur-sm transition-opacity group-hover:opacity-100">
                <Expand className="h-3.5 w-3.5" />
              </span>
            </button>
          ))}
        </div>
      );
    }

    if (activeCase.galleryLayout === 'hero-3') {
      return (
        <div className="space-y-3.5">
          <button
            type="button"
            onClick={() => setLightboxImg(imgs[0])}
            className="group relative block aspect-[16/9] w-full overflow-hidden rounded-[12px] bg-[#04162E] text-left"
            aria-label={`Zoom image: ${imgs[0].alt}`}
          >
            <img
              src={imgs[0].src}
              alt={imgs[0].alt}
              className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
            />
            <span className="pointer-events-none absolute top-3 right-3 inline-flex h-8 w-8 items-center justify-center rounded-full bg-[#04162E]/65 text-white opacity-0 backdrop-blur-sm transition-opacity group-hover:opacity-100">
              <Expand className="h-3.5 w-3.5" />
            </span>
          </button>
          <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2">
            {imgs.slice(1).map((img) => (
              <button
                key={img.src}
                type="button"
                onClick={() => setLightboxImg(img)}
                className="group relative aspect-[3/2] w-full overflow-hidden rounded-[12px] bg-[#04162E] text-left"
                aria-label={`Zoom image: ${img.alt}`}
              >
                <img
                  src={img.src}
                  alt={img.alt}
                  className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
                />
                <span className="pointer-events-none absolute top-3 right-3 inline-flex h-8 w-8 items-center justify-center rounded-full bg-[#04162E]/65 text-white opacity-0 backdrop-blur-sm transition-opacity group-hover:opacity-100">
                  <Expand className="h-3.5 w-3.5" />
                </span>
              </button>
            ))}
          </div>
        </div>
      );
    }

    if (activeCase.galleryLayout === 'grid-4') {
      return (
        <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2">
          {imgs.map((img) => (
            <button
              key={img.src}
              type="button"
              onClick={() => setLightboxImg(img)}
              className="group relative aspect-[3/2] w-full overflow-hidden rounded-[12px] bg-[#04162E] text-left"
              aria-label={`Zoom image: ${img.alt}`}
            >
              <img
                src={img.src}
                alt={img.alt}
                className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
              />
              <span className="pointer-events-none absolute top-3 right-3 inline-flex h-8 w-8 items-center justify-center rounded-full bg-[#04162E]/65 text-white opacity-0 backdrop-blur-sm transition-opacity group-hover:opacity-100">
                <Expand className="h-3.5 w-3.5" />
              </span>
            </button>
          ))}
        </div>
      );
    }

    // pair-2 (POCO C71)
    return (
      <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2">
        {imgs.map((img) => (
          <button
            key={img.src}
            type="button"
            onClick={() => setLightboxImg(img)}
            className="group relative aspect-[3/2] w-full overflow-hidden rounded-[12px] bg-[#04162E] text-left"
            aria-label={`Zoom image: ${img.alt}`}
          >
            <img
              src={img.src}
              alt={img.alt}
              className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
            />
            <span className="pointer-events-none absolute top-3 right-3 inline-flex h-8 w-8 items-center justify-center rounded-full bg-[#04162E]/65 text-white opacity-0 backdrop-blur-sm transition-opacity group-hover:opacity-100">
              <Expand className="h-3.5 w-3.5" />
            </span>
          </button>
        ))}
      </div>
    );
  };

  return (
    <section id="showcase" className="bg-[#F4F6F8] text-[#071D3A]">
      <SectionReveal>
      <div className="mx-auto max-w-[1440px] px-6 pt-8 pb-24 lg:px-12 lg:pt-12 lg:pb-28">
        <div className="max-w-2xl">
          <h2 className="font-display text-[clamp(2.1rem,4.2vw,3.45rem)] leading-[1.06] font-normal tracking-[-0.03em] text-[#071D3A]">
            This could be your next launch.
          </h2>
          <p className="mt-4 text-[15.5px] leading-[1.68] text-[#4B5D75]">
            Real campaign documentation spanning KOL ecosystems, Grade AA gaming
            festivals, 3D booth builds, soundstage DVCs, social media, and live
            sports broadcasts. Click any photo to enlarge.
          </p>
        </div>

        {/* Cemiar "This could be you" interactive split switcher */}
        <div className="mt-14 grid gap-10 border-t border-[#082E62]/15 pt-10 lg:grid-cols-12 lg:gap-0">
          {/* Left vertical selector list */}
          <div
            className="no-scrollbar flex gap-2 overflow-x-auto pb-1 lg:col-span-4 lg:flex-col lg:gap-1 lg:overflow-visible lg:border-r lg:border-[#082E62]/15 lg:pr-8 lg:pb-0"
            role="tablist"
            aria-label="Case study selector"
          >
            {CASE_STUDIES.map((study, idx) => {
              const isActive = study.id === activeCase.id;
              return (
                <button
                  key={study.id}
                  type="button"
                  role="tab"
                  aria-selected={isActive}
                  onClick={() => setActiveId(study.id)}
                  className={`relative flex shrink-0 items-center justify-between gap-4 rounded-[3px] px-4 py-3 text-left whitespace-nowrap transition-colors lg:w-full lg:px-5 lg:py-4 lg:whitespace-normal ${
                    isActive
                      ? 'bg-[#082E62] text-white lg:bg-transparent lg:text-[#071D3A]'
                      : 'border border-[#082E62]/12 bg-white text-[#4B5D75] hover:bg-[#082E62]/5 hover:text-[#071D3A] lg:border-0 lg:bg-transparent'
                  }`}
                >
                  {isActive && (
                    <motion.span
                      layoutId="showcase-active-bar"
                      transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
                      className="hidden lg:absolute lg:inset-y-2 lg:-right-[33px] lg:block lg:w-[2px] lg:bg-[#A8CC3E]"
                    />
                  )}
                  <div>
                    <span
                      className={`block text-[10.5px] font-medium tracking-[0.12em] uppercase tabular-nums sm:text-[11px] ${
                        isActive ? 'text-[#A8CC3E]' : 'text-[#4B5D75]/75'
                      }`}
                    >
                      0{idx + 1} · {study.category}
                    </span>
                    <span
                      className={`font-display mt-0.5 block text-[16px] font-normal tracking-[-0.015em] sm:text-[19px] ${
                        isActive
                          ? 'text-white lg:text-[#082E62] lg:font-medium'
                          : 'text-[#071D3A]/85'
                      }`}
                    >
                      {study.client}
                    </span>
                  </div>
                  <span
                    className={`hidden text-[12px] font-medium lg:inline-flex ${
                      isActive ? 'text-[#082E62]' : 'text-transparent'
                    }`}
                  >
                    →
                  </span>
                </button>
              );
            })}
          </div>

          {/* Right detail panel */}
          <div className="lg:col-span-8 lg:pl-12">
            <AnimatePresence mode="wait">
              <motion.div
                key={activeCase.id}
                initial={{ opacity: 0.25, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0.25, y: -6 }}
                transition={{ duration: 0.18, ease: [0.22, 1, 0.36, 1] }}
              >
                {/* Header bar with client title + unobstructed key metric badge */}
                <div className="mb-5 flex flex-wrap items-end justify-between gap-4">
                  <div>
                    <p className="text-[11px] font-medium tracking-[0.14em] text-[#082E62]/65 uppercase">
                      {activeCase.category}
                    </p>
                    <h3 className="font-display text-[clamp(1.75rem,3vw,2.3rem)] leading-tight font-normal tracking-[-0.025em] text-[#082E62]">
                      {activeCase.client}
                    </h3>
                  </div>

                  <div className="border border-[#082E62]/15 bg-white px-4 py-2.5 shadow-[0_8px_24px_rgba(8,46,98,0.06)]">
                    <p className="text-[10px] font-medium tracking-[0.14em] text-[#4B5D75] uppercase">
                      {activeCase.statLabel}
                    </p>
                    <p className="font-display mt-0.5 text-[17px] font-medium tracking-[-0.02em] text-[#082E62] tabular-nums">
                      {activeCase.statValue}
                    </p>
                  </div>
                </div>

                {/* Actual PDF Project Gallery */}
                <div className="rounded-[16px] border border-[#082E62]/12 bg-white p-3 shadow-[0_18px_46px_rgba(8,46,98,0.07)] sm:p-4">
                  {renderGallery()}
                </div>

                {/* Brief / What We Do / Achievement */}
                <div className="mt-8 grid gap-6 md:grid-cols-3">
                  <div className="border-t border-[#082E62]/18 pt-5">
                    <h4 className="text-[11.5px] font-semibold tracking-[0.15em] text-[#082E62] uppercase">
                      Brief
                    </h4>
                    <ul className="mt-3.5 space-y-2.5 text-[14px] leading-[1.6] text-[#4B5D75]">
                      {activeCase.brief.map((point) => (
                        <li key={point} className="flex gap-2.5">
                          <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-[#082E62]/50" />
                          <span>{point}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div className="border-t border-[#082E62]/18 pt-5">
                    <h4 className="text-[11.5px] font-semibold tracking-[0.15em] text-[#082E62] uppercase">
                      What We Do
                    </h4>
                    <ul className="mt-3.5 space-y-2.5 text-[14px] leading-[1.6] text-[#4B5D75]">
                      {activeCase.whatWeDo.map((point) => (
                        <li key={point} className="flex gap-2.5">
                          <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-[#A8CC3E]" />
                          <span>{point}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div className="border-t border-[#A8CC3E] bg-white p-5 shadow-[0_12px_32px_rgba(8,46,98,0.06)]">
                    <h4 className="text-[11.5px] font-semibold tracking-[0.15em] text-[#082E62] uppercase">
                      Achievement
                    </h4>
                    <ul className="mt-3.5 space-y-2.5 text-[14px] leading-[1.58] text-[#071D3A]">
                      {activeCase.achievement.map((point) => (
                        <li key={point} className="flex gap-2.5">
                          <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#86A824]" />
                          <span>{point}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              </motion.div>
            </AnimatePresence>
          </div>
        </div>
      </div>
      </SectionReveal>

      {/* Lightbox Modal for full-size PDF project photos */}
      <AnimatePresence>
        {lightboxImg && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setLightboxImg(null)}
            className="fixed inset-0 z-[100] flex items-center justify-center bg-[#020C1B]/90 p-4 backdrop-blur-md sm:p-8"
            role="dialog"
            aria-modal="true"
            aria-label={lightboxImg.alt}
          >
            <button
              type="button"
              onClick={() => setLightboxImg(null)}
              className="absolute top-5 right-5 inline-flex h-10 w-10 items-center justify-center rounded-full border border-white/30 bg-white/10 text-white transition-colors hover:border-[#A8CC3E] hover:bg-[#A8CC3E] hover:text-[#04162E]"
              aria-label="Close image preview"
            >
              <X className="h-5 w-5" />
            </button>
            <motion.img
              initial={{ scale: 0.94, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.96, opacity: 0 }}
              transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
              src={lightboxImg.src}
              alt={lightboxImg.alt}
              onClick={(e) => e.stopPropagation()}
              className="max-h-[86vh] max-w-[92vw] rounded-[10px] object-contain shadow-[0_24px_80px_rgba(0,0,0,0.65)]"
            />
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
}
