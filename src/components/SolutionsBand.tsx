import { useRef } from 'react';
import { motion, useScroll, useTransform } from 'motion/react';
import { ArrowRight } from 'lucide-react';
import { ABOUT_COPY, SOLUTION_PILLARS } from '../data/sekata';
import { SectionReveal } from './SectionReveal';
import { DynamicWaveCanvas } from './DynamicWaveCanvas';

export function SolutionsBand() {
  const waveRef = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({
    target: waveRef,
    offset: ['start end', 'end start'],
  });
  const waveY = useTransform(scrollYProgress, [0, 1], ['-8%', '10%']);

  return (
    <section id="about" className="relative bg-[#031126]">
      {/* Dark obsidian intro strip — seamless match with Hero bottom (#031126) */}
      <SectionReveal>
        <div className="mx-auto grid max-w-[1440px] gap-10 px-6 pt-20 pb-24 lg:grid-cols-12 lg:px-12 lg:pt-28 lg:pb-32">
          <motion.div
            initial={{ opacity: 0.25, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.1 }}
            transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
            className="lg:col-span-5"
          >
            <h2 className="font-display text-[clamp(2rem,3.6vw,3.1rem)] leading-[1.08] font-normal tracking-[-0.03em] text-white">
              Built for brands that ditch the corporate basics.
            </h2>
          </motion.div>

          <motion.div
            initial={{ opacity: 0.25, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.1 }}
            transition={{ duration: 0.45, delay: 0.08, ease: [0.22, 1, 0.36, 1] }}
            className="flex flex-col justify-between gap-8 lg:col-span-7 lg:pl-10"
          >
            <p className="text-[16px] leading-[1.78] font-normal text-white/76 sm:text-[17.5px]">
              {ABOUT_COPY}
            </p>
            <div className="flex flex-wrap items-center gap-x-10 gap-y-4 border-t border-white/12 pt-6 text-[13px] text-white/60">
              <span>
                <strong className="font-display mr-2 text-[22px] font-normal text-white tabular-nums">
                  2023
                </strong>
                Founded
              </span>
              <span>
                <strong className="font-display mr-2 text-[22px] font-normal text-[#A8CC3E] tabular-nums">
                  225+
                </strong>
                KOLs in one wave
              </span>
              <span>
                <strong className="font-display mr-2 text-[22px] font-normal text-white tabular-nums">
                  7
                </strong>
                Core capabilities
              </span>
            </div>
          </motion.div>
        </div>
      </SectionReveal>

      {/* Luminous Navy-to-Lime Wave 3-step horizontal rail with live dynamic wave canvas */}
      <div ref={waveRef} className="sekata-wave-mesh relative overflow-hidden">
        <motion.img
          style={{ y: waveY, scale: 1.18 }}
          src="/assets/wave-bg.jpg"
          alt=""
          aria-hidden="true"
          className="wave-drift pointer-events-none absolute inset-0 h-full w-full object-cover opacity-55"
        />
        {/* Live 60fps flowing silk light-wave canvas */}
        <DynamicWaveCanvas className="absolute inset-0 opacity-95" />
        {/* Soft drifting aurora glow layers */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 overflow-hidden"
        >
          <div className="hero-aurora-lime absolute top-[12%] -left-[6%] h-[420px] w-[420px] rounded-full bg-[#A8CC3E]/24 blur-[110px] mix-blend-screen" />
          <div className="hero-aurora-navy absolute right-[-4%] bottom-[10%] h-[460px] w-[460px] rounded-full bg-[#1C6DD0]/26 blur-[120px] mix-blend-screen" />
        </div>
        {/* Top feathered dissolve straight from #031126 so ZERO hard line appears */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 top-0 h-44 bg-gradient-to-b from-[#031126] via-[#031126]/65 to-transparent"
        />
        {/* Bottom feathered dissolve straight into #03152E */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 bottom-0 h-44 bg-gradient-to-t from-[#03152E] via-[#03152E]/65 to-transparent"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-[#03152E]/28"
        />

        <SectionReveal>
          <div className="relative z-10 mx-auto max-w-[1440px] px-6 py-28 lg:px-12 lg:py-36">
            <motion.div
              initial={{ opacity: 0.25, y: 18 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.1 }}
              transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
              className="max-w-2xl"
            >
              <h3 className="font-display text-[clamp(2.1rem,4.2vw,3.5rem)] leading-[1.06] font-normal tracking-[-0.03em] text-white">
                A creative rhythm designed around your momentum.
              </h3>
            </motion.div>

            {/* Horizontal connected rail matching Cemiar */}
            <div className="mt-16 grid gap-10 md:grid-cols-3 md:gap-8">
              {SOLUTION_PILLARS.map((pillar, idx) => (
                <motion.article
                  key={pillar.id}
                  initial={{ opacity: 0.25, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.1 }}
                  transition={{
                    duration: 0.42,
                    delay: idx * 0.08,
                    ease: [0.22, 1, 0.36, 1],
                  }}
                  className="relative flex flex-col"
                >
                  <div className="flex items-center gap-4">
                    <span className="inline-flex shrink-0 items-center rounded-full border border-white/35 bg-white/10 px-4 py-1.5 text-[12px] font-medium tracking-[0.02em] text-white backdrop-blur-md">
                      {pillar.tag}
                    </span>
                    <div className="h-[1px] flex-1 bg-white/30" />
                    {idx < SOLUTION_PILLARS.length - 1 && (
                      <ArrowRight className="hidden h-4 w-4 shrink-0 text-[#D5EF87] md:block" />
                    )}
                  </div>

                  <h4 className="font-display mt-8 text-[26px] leading-[1.2] font-normal tracking-[-0.02em] text-white">
                    {pillar.title}
                  </h4>
                  <p className="mt-3.5 text-[15px] leading-[1.68] text-white/80">
                    {pillar.description}
                  </p>
                  <p className="mt-auto pt-6 text-[12px] font-medium tracking-[0.12em] text-[#D5EF87] uppercase">
                    {pillar.detail}
                  </p>
                </motion.article>
              ))}
            </div>
          </div>
        </SectionReveal>
      </div>
    </section>
  );
}
