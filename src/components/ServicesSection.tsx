import { useState } from 'react';
import { motion } from 'motion/react';
import { ArrowUpRight } from 'lucide-react';
import { SERVICES } from '../data/sekata';
import { SectionReveal } from './SectionReveal';

export function ServicesSection() {
  const [activeId, setActiveId] = useState<string>(SERVICES[0].id);

  return (
    <section
      id="services"
      className="relative overflow-hidden bg-[#04162E] text-white"
    >
      {/* Subtle radial navy-lime atmosphere */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-40 right-0 h-[520px] w-[520px] rounded-full bg-[#A8CC3E]/12 blur-[120px]"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute bottom-0 -left-32 h-[440px] w-[440px] rounded-full bg-[#0F448C]/35 blur-[120px]"
      />

      <SectionReveal>
      <div className="relative z-10 mx-auto max-w-[1440px] px-6 py-24 lg:px-12 lg:py-32">
        <div className="flex flex-col justify-between gap-6 border-b border-white/12 pb-12 lg:flex-row lg:items-end">
          <motion.div
            initial={{ opacity: 0.2, y: 18 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.08 }}
            transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
          >
            <h2 className="font-display max-w-xl text-[clamp(2.1rem,4.2vw,3.45rem)] leading-[1.06] font-normal tracking-[-0.03em] text-white">
              Seven disciplines. One unified crew.
            </h2>
          </motion.div>

          <motion.p
            initial={{ opacity: 0.2, y: 18 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.08 }}
            transition={{ duration: 0.45, delay: 0.06, ease: [0.22, 1, 0.36, 1] }}
            className="max-w-md text-[15px] leading-[1.68] text-white/70"
          >
            From orchestrating 225 creators simultaneously to building 5×5 booths in
            under two weeks—hover any discipline to inspect our focus.
          </motion.p>
        </div>

        {/* Cursor-following highlight grid */}
        <div className="mt-12 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
          {SERVICES.map((service, idx) => {
            const isActive = activeId === service.id;

            return (
              <motion.article
                key={service.id}
                initial={{ opacity: 0.2, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.06 }}
                transition={{
                  duration: 0.4,
                  delay: idx * 0.04,
                  ease: [0.22, 1, 0.36, 1],
                }}
                onMouseEnter={() => setActiveId(service.id)}
                onFocus={() => setActiveId(service.id)}
                onClick={() => setActiveId(service.id)}
                tabIndex={0}
                className={`group relative flex min-h-[270px] cursor-pointer flex-col justify-between overflow-hidden rounded-[4px] border p-7 transition-colors duration-300 focus:outline-none sm:p-8 ${
                  service.span ?? ''
                } ${
                  isActive
                    ? 'border-[#A8CC3E]/80 shadow-[0_20px_54px_rgba(168,204,62,0.12)]'
                    : 'border-white/14 bg-gradient-to-b from-[#08244A]/85 to-[#051833]/90'
                }`}
              >
                {/* Smoothly gliding shared highlight background */}
                {isActive && (
                  <motion.div
                    layoutId="service-active-bg"
                    transition={{ type: 'spring', stiffness: 280, damping: 30 }}
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-0 bg-gradient-to-br from-[#0E468C] via-[#082E62] to-[#2B5929]"
                  />
                )}

                {/* Subtle top edge lime accent line on active card */}
                {isActive && (
                  <motion.div
                    layoutId="service-active-line"
                    transition={{ type: 'spring', stiffness: 320, damping: 32 }}
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-x-0 top-0 h-[2px] bg-gradient-to-r from-[#A8CC3E] via-[#D5EF87] to-transparent"
                  />
                )}

                <div className="relative z-10 flex items-start justify-between gap-4">
                  <span
                    className={`font-display text-[13px] font-medium tracking-[0.14em] tabular-nums transition-colors duration-250 ${
                      isActive ? 'text-[#D5EF87]' : 'text-[#A8CC3E]/70'
                    }`}
                  >
                    {service.index}
                  </span>
                  <a
                    href="#showcase"
                    aria-label={`View ${service.title} showcase`}
                    className={`inline-flex h-8 w-8 items-center justify-center rounded-full border transition-all duration-250 ${
                      isActive
                        ? 'border-[#A8CC3E] bg-[#A8CC3E] text-[#04162E]'
                        : 'border-white/20 text-white/65'
                    }`}
                  >
                    <ArrowUpRight className="h-4 w-4" />
                  </a>
                </div>

                <div className="relative z-10 mt-10">
                  <p
                    className={`text-[11.5px] font-medium tracking-[0.12em] uppercase transition-colors duration-250 ${
                      isActive ? 'text-[#D5EF87]/85' : 'text-white/50'
                    }`}
                  >
                    {service.tagline}
                  </p>
                  <h3 className="font-display mt-2 text-[25px] leading-[1.18] font-normal tracking-[-0.02em] text-white">
                    {service.title}
                  </h3>
                  <p
                    className={`mt-3 text-[14.5px] leading-[1.66] transition-colors duration-250 ${
                      isActive ? 'text-white/90' : 'text-white/70'
                    }`}
                  >
                    {service.description}
                  </p>
                </div>

                {service.highlightBrand && (
                  <div className="relative z-10 mt-6 flex items-center justify-between border-t border-white/15 pt-4">
                    <span className="text-[11px] tracking-[0.12em] text-white/50 uppercase">
                      Featured Work
                    </span>
                    <span
                      className={`text-[11.5px] font-medium tracking-[0.06em] transition-colors duration-250 ${
                        isActive ? 'text-[#D5EF87]' : 'text-[#A8CC3E]/80'
                      }`}
                    >
                      {service.highlightBrand}
                    </span>
                  </div>
                )}
              </motion.article>
            );
          })}
        </div>
      </div>
      </SectionReveal>
    </section>
  );
}
