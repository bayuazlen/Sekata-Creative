import { useRef, useState } from 'react';
import { motion, useScroll, useTransform } from 'motion/react';
import { ArrowRight } from 'lucide-react';
import { BEFORE_AFTER_ITEMS } from '../data/sekata';
import { DynamicCoilCanvas } from './DynamicCoilCanvas';

const STAGGER_OFFSETS = [
  'lg:mt-0 lg:self-start',
  'lg:mt-20 lg:self-center',
  'lg:mt-4 lg:self-start',
];

export function UnveilingView() {
  const [activeId, setActiveId] = useState<string>(BEFORE_AFTER_ITEMS[0].id);
  const sectionRef = useRef<HTMLElement>(null);

  // Scroll-linked choreography mirroring Cemiar's live section 02
  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ['start end', 'end start'],
  });

  // Sweeping blurred 3D arc gently lifts & breathes on scroll
  const arcY = useTransform(scrollYProgress, [0, 1], ['6%', '-6%']);
  const arcScale = useTransform(scrollYProgress, [0, 0.5, 1], [1.02, 1.07, 1.02]);

  // Hairline looping spline progressively draws itself on scroll
  const splineProgress = useTransform(scrollYProgress, [0.12, 0.62], [0, 1]);

  // Staggered card parallax depth
  const card0Y = useTransform(scrollYProgress, [0, 1], [28, -22]);
  const card1Y = useTransform(scrollYProgress, [0, 1], [60, -10]);
  const card2Y = useTransform(scrollYProgress, [0, 1], [36, -34]);
  const cardParallax = [card0Y, card1Y, card2Y];

  return (
    <section
      ref={sectionRef}
      id="view"
      className="relative overflow-hidden bg-[#F4F6F8] text-[#071D3A]"
    >
      {/* Ambient soft depth-of-field background motion matching Sekata Navy + Lime */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
        <div className="view-ambient-navy absolute top-[18%] -left-24 h-[440px] w-[440px] rounded-full bg-[#082E62]/14 blur-[110px]" />
        <div className="view-ambient-lime absolute right-[6%] bottom-[8%] h-[420px] w-[420px] rounded-full bg-[#A8CC3E]/18 blur-[120px]" />
      </div>

      {/* Live 60fps undulating 3D ribbed Navy-Lime coil background (blur depth-of-field + scroll parallax) */}
      <motion.div
        style={{ y: arcY, scale: arcScale }}
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-[-4%] top-[20%] bottom-[-6%]"
      >
        <DynamicCoilCanvas className="opacity-95 blur-[4.5px]" />
      </motion.div>

      {/* Main content container */}
      <div className="relative z-10 mx-auto max-w-[1440px] px-6 pt-8 pb-24 lg:px-12 lg:pt-12 lg:pb-28">
        {/* Centered Cemiar-style editorial header */}
        <motion.div
          initial={{ opacity: 0.25, y: 18 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.08 }}
          transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
          className="mx-auto max-w-2xl text-center"
        >
          <h2 className="font-display text-[clamp(2.2rem,4.5vw,3.65rem)] leading-[1.06] font-normal tracking-[-0.03em] text-[#071D3A]">
            The shift from forgettable to undeniable.
          </h2>
          <p className="mt-5 text-[15.5px] leading-[1.68] text-[#4B5D75]">
            Here is what changes the moment your brand stops settling for basic
            execution and steps into the Sekata Creative playground.
          </p>
          <a
            href="#showcase"
            className="mt-7 inline-flex items-center rounded-[4px] bg-[#082E62] px-5 py-2.5 text-[13px] font-medium text-white transition-colors hover:bg-[#0D4185]"
          >
            See What&apos;s Possible
          </a>
        </motion.div>

        {/* Staggered frosted glass cards + looping self-drawing SVG spline connector */}
        <div className="relative mt-20 lg:mt-24 lg:pb-16">
          {/* Cemiar-style looping hairline spline path weaving under Card 1 -> Card 2 -> Card 3 */}
          <svg
            aria-hidden="true"
            viewBox="0 0 1280 420"
            fill="none"
            preserveAspectRatio="none"
            className="pointer-events-none absolute inset-0 hidden h-full w-full lg:block"
          >
            {/* Base subtle track */}
            <path
              id="sekataViewSpline"
              d="M210 215 L210 340 C210 400, 290 400, 345 340 C395 285, 425 235, 470 235 L810 235 C875 235, 895 365, 965 365 C1030 365, 1065 290, 1065 215"
              stroke="#082E62"
              strokeOpacity="0.18"
              strokeWidth="1.25"
            />
            {/* Scroll-drawn active lime-navy hairline */}
            <motion.path
              d="M210 215 L210 340 C210 400, 290 400, 345 340 C395 285, 425 235, 470 235 L810 235 C875 235, 895 365, 965 365 C1030 365, 1065 290, 1065 215"
              stroke="url(#sekataSplineGrad)"
              strokeWidth="1.75"
              strokeLinecap="round"
              style={{ pathLength: splineProgress }}
            />
            {/* Glowing travelling energy dot along the spline */}
            <circle r="4.5" fill="#A8CC3E">
              <animateMotion
                dur="7s"
                repeatCount="indefinite"
                path="M210 215 L210 340 C210 400, 290 400, 345 340 C395 285, 425 235, 470 235 L810 235 C875 235, 895 365, 965 365 C1030 365, 1065 290, 1065 215"
              />
            </circle>
            <defs>
              <linearGradient id="sekataSplineGrad" x1="0%" y1="0%" x2="100%" y2="0%">
                <stop offset="0%" stopColor="#082E62" />
                <stop offset="50%" stopColor="#A8CC3E" />
                <stop offset="100%" stopColor="#082E62" />
              </linearGradient>
            </defs>
          </svg>

          {/* 3 Staggered Frosted Glass Transformation Cards */}
          <div className="relative z-10 grid items-start gap-6 lg:grid-cols-3 lg:gap-10">
            {BEFORE_AFTER_ITEMS.map((item, idx) => {
              const isActive = activeId === item.id;

              return (
                <motion.div
                  key={item.id}
                  style={{ y: cardParallax[idx] }}
                  className={STAGGER_OFFSETS[idx]}
                >
                  <motion.article
                    initial={{ opacity: 0.25, y: 20 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true, amount: 0.08 }}
                    animate={{ y: isActive ? -10 : 0 }}
                    transition={{
                      opacity: { duration: 0.42, delay: idx * 0.08 },
                      y: { type: 'spring', stiffness: 260, damping: 26 },
                    }}
                    onMouseEnter={() => setActiveId(item.id)}
                    onFocus={() => setActiveId(item.id)}
                    onClick={() => setActiveId(item.id)}
                    tabIndex={0}
                    className={`relative flex min-h-[296px] cursor-pointer flex-col justify-between overflow-hidden rounded-[2px] border p-7 backdrop-blur-2xl transition-shadow duration-300 focus:outline-none sm:p-8 ${
                      isActive
                        ? 'border-[#A8CC3E]/75 text-white shadow-[0_28px_68px_rgba(8,46,98,0.28)]'
                        : 'border-[#082E62]/22 bg-white/58 text-[#071D3A] shadow-[0_18px_46px_rgba(8,46,98,0.08)]'
                    }`}
                  >
                    {/* Shared gliding frosted navy-lime gradient when hovered/active */}
                    {isActive && (
                      <motion.div
                        layoutId="view-active-bg"
                        transition={{ type: 'spring', stiffness: 260, damping: 28 }}
                        aria-hidden="true"
                        className="pointer-events-none absolute inset-0 bg-gradient-to-br from-[#082E62]/92 via-[#0C3F82]/88 to-[#2F6636]/84"
                      />
                    )}

                    {/* Subtle sheen top hairline when active */}
                    {isActive && (
                      <motion.div
                        layoutId="view-active-line"
                        transition={{ type: 'spring', stiffness: 300, damping: 30 }}
                        aria-hidden="true"
                        className="pointer-events-none absolute inset-x-0 top-0 h-[2px] bg-gradient-to-r from-[#A8CC3E] via-[#D5EF87] to-transparent"
                      />
                    )}

                    <div className="relative z-10">
                      <span
                        className={`text-[11px] font-medium tracking-[0.14em] uppercase transition-colors duration-250 ${
                          isActive ? 'text-[#D5EF87]' : 'text-[#082E62]/70'
                        }`}
                      >
                        {item.label}
                      </span>

                      <div
                        className={`mt-6 border-b pb-5 transition-colors duration-250 ${
                          isActive ? 'border-white/18' : 'border-[#082E62]/14'
                        }`}
                      >
                        <p
                          className={`text-[11px] font-semibold tracking-[0.16em] uppercase transition-colors duration-250 ${
                            isActive ? 'text-white/60' : 'text-[#4B5D75]'
                          }`}
                        >
                          Before
                        </p>
                        <p
                          className={`mt-2 text-[15.5px] leading-[1.45] line-through transition-colors duration-250 ${
                            isActive
                              ? 'text-white/68 decoration-[#A8CC3E]/75'
                              : 'text-[#4B5D75] decoration-[#082E62]/30'
                          }`}
                        >
                          {item.before}
                        </p>
                      </div>

                      <div className="mt-5">
                        <div className="flex items-center gap-2">
                          <span
                            className={`inline-flex h-5 w-5 items-center justify-center rounded-full transition-colors duration-250 ${
                              isActive
                                ? 'bg-[#A8CC3E] text-[#04162E]'
                                : 'bg-[#082E62]/12 text-[#082E62]'
                            }`}
                          >
                            <ArrowRight className="h-3 w-3" />
                          </span>
                          <p
                            className={`text-[11px] font-semibold tracking-[0.16em] uppercase transition-colors duration-250 ${
                              isActive ? 'text-[#D5EF87]' : 'text-[#082E62]'
                            }`}
                          >
                            After
                          </p>
                        </div>
                        <p
                          className={`font-display mt-3 text-[20px] leading-[1.34] font-normal tracking-[-0.015em] transition-colors duration-250 ${
                            isActive ? 'text-white' : 'text-[#071D3A]'
                          }`}
                        >
                          {item.after}
                        </p>
                      </div>
                    </div>
                  </motion.article>
                </motion.div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
