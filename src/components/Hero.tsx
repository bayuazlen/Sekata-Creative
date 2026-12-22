import { useEffect, useRef, useState } from 'react';
import {
  AnimatePresence,
  motion,
  useMotionValue,
  useScroll,
  useSpring,
  useTransform,
} from 'motion/react';
import { ArrowUpRight } from 'lucide-react';
import { HERO_CAPABILITIES, HERO_MARQUEE_LOGOS } from '../data/sekata';

export function Hero() {
  const [capIndex, setCapIndex] = useState(0);
  const heroRef = useRef<HTMLElement>(null);

  // Scroll-linked parallax depth as the user scrolls down past the Hero
  const { scrollYProgress } = useScroll({
    target: heroRef,
    offset: ['start start', 'end start'],
  });
  const bgParallaxY = useTransform(scrollYProgress, [0, 1], ['0%', '18%']);
  const bgParallaxScale = useTransform(scrollYProgress, [0, 1], [1.06, 1.18]);
  const contentParallaxY = useTransform(scrollYProgress, [0, 1], ['0%', '12%']);
  const contentOpacity = useTransform(scrollYProgress, [0, 0.9], [1, 0.45]);

  // Cursor-reactive floating tilt on the hero artwork
  const mouseX = useMotionValue(0);
  const mouseY = useMotionValue(0);
  const smoothX = useSpring(mouseX, { stiffness: 70, damping: 24 });
  const smoothY = useSpring(mouseY, { stiffness: 70, damping: 24 });

  useEffect(() => {
    const timer = window.setInterval(() => {
      setCapIndex((prev) => (prev + 1) % HERO_CAPABILITIES.length);
    }, 2800);
    return () => window.clearInterval(timer);
  }, []);

  const handleMouseMove = (e: React.MouseEvent<HTMLElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const nx = (e.clientX - rect.left) / rect.width - 0.5;
    const ny = (e.clientY - rect.top) / rect.height - 0.5;
    mouseX.set(nx * -28);
    mouseY.set(ny * -20);
  };

  const handleMouseLeave = () => {
    mouseX.set(0);
    mouseY.set(0);
  };

  return (
    <section
      ref={heroRef}
      id="top"
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      className="grain-overlay sekata-wave-mesh relative flex min-h-[100svh] flex-col justify-between overflow-hidden pt-28"
    >
      {/* Animated moving 3D torus backdrop (gentle breathing + mouse tilt + scroll parallax) */}
      <motion.div
        style={{ y: bgParallaxY, x: smoothX }}
        aria-hidden="true"
        className="pointer-events-none absolute -inset-8 overflow-hidden"
      >
        <motion.div
          style={{ scale: bgParallaxScale, y: smoothY }}
          className="h-full w-full"
        >
          <img
            src="/assets/hero-torus.jpg"
            alt=""
            className="hero-ken-burns h-full w-full object-cover object-center opacity-95"
          />
        </motion.div>
      </motion.div>

      {/* Living aurora silk glow orbs drifting over the 3D torus */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
        <div className="hero-aurora-lime absolute -top-24 right-[4%] h-[520px] w-[520px] rounded-full bg-[#A8CC3E]/26 blur-[110px] mix-blend-screen" />
        <div className="hero-aurora-navy absolute bottom-[8%] left-[22%] h-[420px] w-[420px] rounded-full bg-[#1C6DD0]/24 blur-[120px] mix-blend-screen" />
      </div>

      {/* Subtle slowly orbiting hairline crescent arc inspired by the Sekata logo */}
      <svg
        aria-hidden="true"
        viewBox="0 0 800 800"
        fill="none"
        className="hero-orbit-spin pointer-events-none absolute top-1/2 right-[-12%] hidden h-[720px] w-[720px] -translate-y-1/2 opacity-22 lg:block"
      >
        <circle
          cx="400"
          cy="400"
          r="330"
          stroke="url(#sekataOrbitGrad)"
          strokeWidth="1"
          strokeDasharray="120 80 280 90"
        />
        <circle
          cx="400"
          cy="400"
          r="268"
          stroke="#D5EF87"
          strokeOpacity="0.35"
          strokeWidth="0.75"
          strokeDasharray="40 160"
        />
        <defs>
          <linearGradient id="sekataOrbitGrad" x1="0" y1="0" x2="800" y2="800">
            <stop offset="0%" stopColor="#A8CC3E" stopOpacity="0.9" />
            <stop offset="50%" stopColor="#FFFFFF" stopOpacity="0.15" />
            <stop offset="100%" stopColor="#D5EF87" stopOpacity="0.75" />
          </linearGradient>
        </defs>
      </svg>

      {/* Careful left-to-right scrim for crisp editorial legibility */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-gradient-to-r from-[#021227]/92 via-[#041D3D]/58 to-[#041D3D]/10"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 bottom-0 h-56 bg-gradient-to-t from-[#031126] via-[#031126]/78 to-transparent"
      />

      {/* Main content container with gentle scroll fade/parallax */}
      <motion.div
        style={{ y: contentParallaxY, opacity: contentOpacity }}
        className="relative z-10 mx-auto flex w-full max-w-[1440px] flex-1 flex-col justify-center px-6 py-12 lg:px-12 lg:py-16"
      >
        <div className="grid items-end gap-12 lg:grid-cols-12">
          <div className="lg:col-span-8">
            {/* Cemiar-style split frosted pill */}
            <div className="mb-8 inline-flex items-center overflow-hidden rounded-full border border-white/25 bg-white/10 text-[12px] backdrop-blur-md">
              <span className="border-r border-white/20 px-3.5 py-1.5 font-medium text-white">
                Creative Agency
              </span>
              <span className="px-3.5 py-1.5 text-[#D5EF87]">Since 2023</span>
            </div>

            {/* Architectural geometric headline */}
            <h1 className="font-display max-w-[16ch] text-[clamp(2.65rem,6vw,5.15rem)] leading-[1.03] font-normal tracking-[-0.035em] text-white">
              The Multiverse of{' '}
              <span className="text-[#D5EF87]">Creative Solutions.</span>
            </h1>

            <p className="mt-7 max-w-[54ch] text-[15.5px] leading-[1.68] font-normal text-white/78 sm:text-[17px]">
              We&apos;re not your average agency—we&apos;re your creative ride-or-die.
              One-stop solutions spanning KOL campaigns, Grade AA events, production
              house, hard production, social media, and live broadcasts.
            </p>

            {/* Dual Cemiar-style sharp buttons */}
            <div className="mt-10 flex flex-wrap items-center gap-3.5">
              <a
                href="#contact"
                className="group inline-flex items-center gap-2 rounded-[3px] bg-[#A8CC3E] px-6 py-3.5 text-[14px] font-medium text-[#04162E] transition-colors hover:bg-[#BCE053]"
              >
                Let&apos;s Make It Slap
                <ArrowUpRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
              </a>
              <a
                href="#showcase"
                className="inline-flex items-center rounded-[3px] border border-white/30 bg-white/8 px-6 py-3.5 text-[14px] font-normal text-white backdrop-blur-md transition-colors hover:border-white/60 hover:bg-white/15"
              >
                Explore Showcase
              </a>
            </div>
          </div>

          {/* Right floating frosted glass rotating capability indicator */}
          <div className="flex lg:col-span-4 lg:justify-end">
            <motion.div
              animate={{ y: [0, -6, 0] }}
              transition={{ duration: 6, repeat: Infinity, ease: 'easeInOut' }}
              className="w-full max-w-[300px] border border-white/25 bg-[#04162E]/48 p-5 backdrop-blur-xl"
            >
              <div className="flex items-center justify-between text-[11px] tracking-[0.14em] text-white/55 uppercase">
                <span>Active Capability</span>
                <span className="tabular-nums text-[#A8CC3E]">
                  0{capIndex + 1} / 0{HERO_CAPABILITIES.length}
                </span>
              </div>
              <div className="relative mt-3 h-7 overflow-hidden">
                <AnimatePresence mode="wait">
                  <motion.p
                    key={HERO_CAPABILITIES[capIndex]}
                    initial={{ opacity: 0, y: 12 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -12 }}
                    transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
                    className="font-display text-[17px] font-medium tracking-[-0.015em] text-white"
                  >
                    {HERO_CAPABILITIES[capIndex]}
                  </motion.p>
                </AnimatePresence>
              </div>
              <div className="mt-4 h-[1px] w-full bg-white/15">
                <motion.div
                  key={capIndex}
                  initial={{ scaleX: 0 }}
                  animate={{ scaleX: 1 }}
                  transition={{ duration: 2.8, ease: 'linear' }}
                  style={{ transformOrigin: '0% 50%' }}
                  className="h-full bg-[#A8CC3E]"
                />
              </div>
            </motion.div>
          </div>
        </div>
      </motion.div>

      {/* Bottom hairline-framed B&W running client logo strip dissolving cleanly into #031126 */}
      <div className="relative z-10 border-t border-white/12 bg-gradient-to-b from-[#031126]/70 to-[#031126] backdrop-blur-md">
        <div className="marquee-fade overflow-hidden py-5">
          <div className="animate-marquee flex flex-nowrap items-center gap-12 px-6 sm:gap-14">
            {[...HERO_MARQUEE_LOGOS, ...HERO_MARQUEE_LOGOS].map((logo, idx) => (
              <div
                key={`${logo.name}-${idx}`}
                className="flex h-8 shrink-0 items-center justify-center sm:h-9"
              >
                <img
                  src={logo.src}
                  alt={logo.name}
                  title={logo.name}
                  loading="eager"
                  draggable={false}
                  className="h-full w-auto max-w-[110px] object-contain opacity-65 grayscale transition-all duration-300 hover:scale-105 hover:opacity-100"
                />
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
