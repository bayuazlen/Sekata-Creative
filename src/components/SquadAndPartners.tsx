import { useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { PARTNER_GROUPS, SQUAD_MEMBERS } from '../data/sekata';
import { SectionReveal, SectionSheet } from './SectionReveal';

export function SquadAndPartners() {
  const [activeGroupId, setActiveGroupId] = useState(PARTNER_GROUPS[0].id);
  const activeGroup =
    PARTNER_GROUPS.find((g) => g.id === activeGroupId) ?? PARTNER_GROUPS[0];

  return (
    <>
      {/* 06 | THE SQUAD — smooth dark sheet sliding over Showcase light canvas */}
      <SectionSheet fromColor="#F4F6F8" bgColor="#04162E">
        <section id="squad" className="bg-[#04162E] text-white">
          <SectionReveal>
            <div className="mx-auto max-w-[1440px] px-6 pt-8 pb-24 lg:px-12 lg:pt-12 lg:pb-28">
          <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
            <motion.div
              initial={{ opacity: 0.2, y: 14 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.08 }}
              transition={{ duration: 0.38, ease: [0.22, 1, 0.36, 1] }}
            >
              <h2 className="font-display text-[clamp(2.1rem,4.2vw,3.45rem)] leading-[1.06] font-normal tracking-[-0.03em] text-white">
                Leadership with energy and taste.
              </h2>
            </motion.div>

            <motion.p
              initial={{ opacity: 0.2, y: 14 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.08 }}
              transition={{ duration: 0.38, delay: 0.06, ease: [0.22, 1, 0.36, 1] }}
              className="max-w-md text-[15px] leading-[1.68] text-white/70"
            >
              We bring our combined expertise and energy to every project, so when
              you work with us, you&apos;re gaining a dedicated crew committed to your
              success.
            </motion.p>
          </div>

          <div className="mt-14 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {SQUAD_MEMBERS.map((member, idx) => (
              <motion.article
                key={member.id}
                initial={{ opacity: 0.2, y: 16 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.08 }}
                transition={{
                  duration: 0.38,
                  delay: idx * 0.05,
                  ease: [0.22, 1, 0.36, 1],
                }}
                className="group sekata-wave-mesh relative flex min-h-[380px] flex-col justify-between overflow-hidden rounded-[12px] border border-white/18 p-7 transition-transform duration-300 hover:-translate-y-1"
              >
                <img
                  src="/assets/wave-bg.jpg"
                  alt=""
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 h-full w-full object-cover opacity-75 transition-transform duration-700 group-hover:scale-105"
                />
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 bg-gradient-to-b from-[#03152E]/50 via-[#03152E]/35 to-[#021227]/92"
                />

                {/* Top row mirroring Cemiar award card (year + Winner pill) */}
                <div className="relative z-10 flex items-center justify-between">
                  <span className="font-display text-[13px] font-medium tracking-[0.12em] text-white/75 tabular-nums">
                    {member.index}
                  </span>
                  <span className="rounded-full border border-white/35 bg-white/10 px-3 py-1 text-[11px] font-medium tracking-[0.04em] text-[#D5EF87] backdrop-blur-md">
                    {member.shortRole}
                  </span>
                </div>

                {/* Centered subtle quote */}
                <p className="relative z-10 my-6 text-[14.5px] leading-[1.65] font-light text-white/86 italic">
                  &ldquo;{member.quote}&rdquo;
                </p>

                {/* Bottom director identity */}
                <div className="relative z-10 border-t border-white/18 pt-4">
                  <h3 className="font-display text-[21px] leading-[1.2] font-normal tracking-[-0.02em] text-white">
                    {member.name}
                  </h3>
                  <p className="mt-1.5 text-[12.5px] leading-[1.45] text-white/65">
                    {member.role}
                  </p>
                </div>
              </motion.article>
            ))}
          </div>
        </div>
          </SectionReveal>
        </section>
      </SectionSheet>

      {/* 07 | OUR BREAKOUT STAR — smooth light sheet sliding over dark Squad */}
      <SectionSheet fromColor="#04162E" bgColor="#F4F6F8">
        <section id="partners" className="bg-[#F4F6F8] text-[#071D3A]">
          <SectionReveal>
            <div className="mx-auto max-w-[1440px] px-6 pt-8 pb-24 lg:px-12 lg:pt-12 lg:pb-28">
          <div className="flex flex-col justify-between gap-8 lg:flex-row lg:items-end">
            <div className="max-w-xl">
              <h2 className="font-display text-[clamp(2rem,3.8vw,3.15rem)] leading-[1.08] font-normal tracking-[-0.03em] text-[#071D3A]">
                Trusted by icons, challengers, and breakout brands.
              </h2>
            </div>

            {/* Category tabs */}
            <div
              className="flex flex-wrap gap-2"
              role="tablist"
              aria-label="Partner category filter"
            >
              {PARTNER_GROUPS.map((group) => {
                const isActive = group.id === activeGroup.id;
                return (
                  <button
                    key={group.id}
                    type="button"
                    role="tab"
                    aria-selected={isActive}
                    onClick={() => setActiveGroupId(group.id)}
                    className={`rounded-full border px-4 py-2 text-[12.5px] font-medium transition-all ${
                      isActive
                        ? 'border-[#082E62] bg-[#082E62] text-white'
                        : 'border-[#082E62]/20 bg-white text-[#4B5D75] hover:border-[#082E62]/50 hover:text-[#082E62]'
                    }`}
                  >
                    {group.label}
                    <span
                      className={`ml-2 text-[11px] tabular-nums ${
                        isActive ? 'text-[#A8CC3E]' : 'text-[#4B5D75]/70'
                      }`}
                    >
                      {group.logos.length}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          <AnimatePresence mode="wait">
            <motion.div
              key={activeGroup.id}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
              className="mt-10"
            >
              <p className="mb-6 text-[14.5px] text-[#4B5D75]">
                {activeGroup.subtitle}
              </p>

              <div className="rounded-[20px] border border-[#082E62]/10 bg-white p-6 shadow-[0_20px_56px_rgba(8,46,98,0.06)] sm:p-8 lg:p-10">
                <div
                  className={`grid items-center justify-items-center gap-4 sm:gap-6 ${
                    activeGroup.logos.length === 5
                      ? 'grid-cols-2 sm:grid-cols-3 lg:grid-cols-5'
                      : activeGroup.logos.length === 11
                        ? 'grid-cols-2 sm:grid-cols-4 lg:grid-cols-6'
                        : 'grid-cols-2 sm:grid-cols-4 md:grid-cols-5 lg:grid-cols-6'
                  }`}
                >
                  {activeGroup.logos.map((logo) => (
                    <div
                      key={logo.src}
                      className="flex h-[84px] w-full items-center justify-center rounded-[10px] border border-[#082E62]/6 bg-white p-3 transition-all duration-250 hover:-translate-y-0.5 hover:border-[#082E62]/20 hover:shadow-[0_10px_24px_rgba(8,46,98,0.08)] sm:h-[96px] sm:p-3.5"
                    >
                      <img
                        src={logo.src}
                        alt={logo.name}
                        title={logo.name}
                        loading="lazy"
                        className="max-h-[60px] w-auto max-w-[130px] object-contain sm:max-h-[68px]"
                      />
                    </div>
                  ))}
                </div>
              </div>
            </motion.div>
          </AnimatePresence>
        </div>
          </SectionReveal>
        </section>
      </SectionSheet>
    </>
  );
}
