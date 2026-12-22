import { useRef } from 'react';
import { motion, useScroll, useTransform } from 'motion/react';
import { SectionReveal } from './SectionReveal';

const METRICS = [
  { label: 'Peak Campaign Wave', value: '225+', sub: 'Simultaneous KOLs' },
  { label: 'Partner Ecosystem', value: '60+', sub: 'Global & local brands' },
  { label: 'One-Stop Scope', value: '07', sub: 'Integrated services' },
];

export function ImpactBanner() {
  const ref = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ['start end', 'end start'],
  });
  const waveY = useTransform(scrollYProgress, [0, 1], ['-10%', '10%']);

  return (
    <section
      ref={ref}
      className="sekata-banner-mesh relative overflow-hidden bg-[#04162E]"
    >
      <motion.img
        style={{ y: waveY, scale: 1.18 }}
        src="/assets/wave-bg.jpg"
        alt=""
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 h-full w-full object-cover opacity-75"
      />
      {/* Seamless top feather from #04162E Services */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 h-28 bg-gradient-to-b from-[#04162E] via-[#04162E]/55 to-transparent"
      />
      {/* Seamless bottom feather into #03152E before Showcase sheet */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 bottom-0 h-28 bg-gradient-to-t from-[#03152E] via-[#03152E]/55 to-transparent"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[#03152E]/32"
      />

      <SectionReveal>
        <div className="relative z-10 mx-auto flex max-w-[1440px] flex-col justify-between gap-12 px-6 py-24 lg:flex-row lg:items-center lg:px-12 lg:py-28">
          <div className="max-w-xl">
            <p className="text-[12px] font-medium tracking-[0.16em] text-[#D5EF87] uppercase">
              Built For Velocity
            </p>
            <h2 className="font-display mt-3 text-[clamp(1.9rem,3.6vw,3rem)] leading-[1.08] font-normal tracking-[-0.03em] text-white">
              Scale your brand momentum. Not the corporate drama.
            </h2>
          </div>

          <div className="grid grid-cols-1 gap-8 sm:grid-cols-3 sm:gap-10">
            {METRICS.map((metric, idx) => (
              <motion.div
                key={metric.label}
                initial={{ opacity: 0.25, y: 18 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.1 }}
                transition={{
                  duration: 0.42,
                  delay: idx * 0.08,
                  ease: [0.22, 1, 0.36, 1],
                }}
                className="border-l border-white/25 pl-5"
              >
                <p className="text-[11px] font-medium tracking-[0.14em] text-white/60 uppercase">
                  {metric.label}
                </p>
                <p className="font-display mt-2 text-[clamp(2.2rem,3.6vw,3.1rem)] leading-none font-normal tracking-[-0.03em] text-white tabular-nums">
                  {metric.value}
                </p>
                <p className="mt-2 text-[13px] text-[#D5EF87]">{metric.sub}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </SectionReveal>
    </section>
  );
}
