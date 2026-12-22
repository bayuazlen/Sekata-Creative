import { useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { JOURNEY_MILESTONES } from '../data/sekata';

const YEARS = ['All', '2023', '2024', '2025'] as const;
type YearFilter = (typeof YEARS)[number];

export function JourneySection() {
  const [selectedYear, setSelectedYear] = useState<YearFilter>('All');
  const [activeId, setActiveId] = useState<string>(
    JOURNEY_MILESTONES[JOURNEY_MILESTONES.length - 1].id,
  );

  const visibleMilestones =
    selectedYear === 'All'
      ? JOURNEY_MILESTONES
      : JOURNEY_MILESTONES.filter((m) => m.year === selectedYear);

  const activeIdx = Math.max(
    0,
    visibleMilestones.findIndex((m) => m.id === activeId),
  );
  const activeMilestone = visibleMilestones[activeIdx] ?? visibleMilestones[0];

  const handleYearChange = (year: YearFilter) => {
    setSelectedYear(year);
    const nextList =
      year === 'All'
        ? JOURNEY_MILESTONES
        : JOURNEY_MILESTONES.filter((m) => m.year === year);
    if (nextList.length > 0) {
      setActiveId(nextList[0].id);
    }
  };

  const goPrev = () => {
    const prevIdx =
      (activeIdx - 1 + visibleMilestones.length) % visibleMilestones.length;
    setActiveId(visibleMilestones[prevIdx].id);
  };

  const goNext = () => {
    const nextIdx = (activeIdx + 1) % visibleMilestones.length;
    setActiveId(visibleMilestones[nextIdx].id);
  };

  const progressPct =
    visibleMilestones.length > 1
      ? ((activeIdx + 1) / visibleMilestones.length) * 100
      : 100;

  return (
    <section id="journey" className="relative bg-[#050F1E] text-white">
      {/* Smooth bottom gradient bridge dissolving seamlessly into #04162E Services */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 bottom-0 h-28 bg-gradient-to-b from-transparent to-[#04162E]"
      />

      <div className="relative z-10 mx-auto max-w-[1440px] px-6 pt-8 pb-20 lg:px-12 lg:pt-12 lg:pb-24">
        {/* Compact Header Row: title left, year filters & prev/next arrows right */}
        <motion.div
          initial={{ opacity: 0.3, y: 18 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.1 }}
          transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
          className="flex flex-col justify-between gap-6 lg:flex-row lg:items-end"
        >
          <div className="max-w-xl">
            <h2 className="font-display text-[clamp(2rem,3.6vw,3.1rem)] leading-[1.06] font-normal tracking-[-0.03em] text-white">
              Built fast. Proven with global brands.
            </h2>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            {/* Year filter pills */}
            <div className="flex flex-wrap gap-2" role="tablist" aria-label="Filter year">
              {YEARS.map((year) => {
                const isActive = selectedYear === year;
                return (
                  <button
                    key={year}
                    type="button"
                    role="tab"
                    aria-selected={isActive}
                    onClick={() => handleYearChange(year)}
                    className={`rounded-full border px-4 py-1.5 text-[12.5px] font-medium transition-all ${
                      isActive
                        ? 'border-[#A8CC3E] bg-[#A8CC3E] text-[#04162E]'
                        : 'border-white/20 bg-white/5 text-white/75 hover:border-white/45 hover:text-white'
                    }`}
                  >
                    {year}
                  </button>
                );
              })}
            </div>

            {visibleMilestones.length > 1 && (
              <div className="ml-1 flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={goPrev}
                  aria-label="Previous milestone"
                  className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-white/20 bg-white/5 text-white/80 transition-colors hover:border-[#A8CC3E] hover:bg-[#A8CC3E] hover:text-[#04162E]"
                >
                  <ChevronLeft className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  onClick={goNext}
                  aria-label="Next milestone"
                  className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-white/20 bg-white/5 text-white/80 transition-colors hover:border-[#A8CC3E] hover:bg-[#A8CC3E] hover:text-[#04162E]"
                >
                  <ChevronRight className="h-4 w-4" />
                </button>
              </div>
            )}
          </div>
        </motion.div>

        {/* Horizontal Interactive Timeline Rail */}
        <motion.div
          initial={{ opacity: 0.3, y: 18 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.1 }}
          transition={{ duration: 0.45, delay: 0.06, ease: [0.22, 1, 0.36, 1] }}
          className="mt-12"
        >
          <div className="no-scrollbar relative overflow-x-auto pb-4">
            <div className="relative min-w-[740px] lg:min-w-0">
              {/* Base horizontal hairline rail */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute right-6 left-6 top-[46px] h-[1px] bg-white/15"
              />
              {/* Active progress lime hairline */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute top-[46px] left-6 h-[1.5px] bg-gradient-to-r from-[#0F448C] via-[#A8CC3E] to-[#D5EF87] transition-all duration-300"
                style={{
                  width:
                    visibleMilestones.length > 1
                      ? `calc((100% - 48px) * ${activeIdx / (visibleMilestones.length - 1)})`
                      : '0px',
                }}
              />

              <div
                className="grid gap-2"
                style={{
                  gridTemplateColumns: `repeat(${visibleMilestones.length}, minmax(0, 1fr))`,
                }}
              >
                {visibleMilestones.map((item, idx) => {
                  const isActive = item.id === activeMilestone.id;
                  const isPassed = idx <= activeIdx;

                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => setActiveId(item.id)}
                      onMouseEnter={() => setActiveId(item.id)}
                      className="group relative flex flex-col items-center px-1 text-center focus:outline-none"
                    >
                      {/* Year micro-label */}
                      <span
                        className={`text-[11px] font-medium tracking-[0.12em] tabular-nums transition-colors ${
                          isActive ? 'text-[#A8CC3E]' : 'text-white/45 group-hover:text-white/75'
                        }`}
                      >
                        {item.year}
                      </span>

                      {/* Orbital node */}
                      <span className="relative mt-5 flex h-7 w-7 items-center justify-center">
                        {isActive && (
                          <motion.span
                            layoutId="journey-active-ring"
                            transition={{ type: 'spring', stiffness: 320, damping: 28 }}
                            className="absolute inset-0 rounded-full border border-[#A8CC3E]/70 bg-[#A8CC3E]/18 shadow-[0_0_20px_rgba(168,204,62,0.55)]"
                          />
                        )}
                        <span
                          className={`relative h-2.5 w-2.5 rounded-full border transition-all duration-250 ${
                            isActive
                              ? 'scale-110 border-[#D5EF87] bg-[#A8CC3E]'
                              : isPassed
                                ? 'border-[#A8CC3E]/70 bg-[#A8CC3E]/65'
                                : 'border-white/35 bg-[#050F1E] group-hover:border-[#A8CC3E]'
                          }`}
                        />
                      </span>

                      {/* Month */}
                      <span
                        className={`font-display mt-3 text-[17px] tracking-[-0.015em] transition-colors ${
                          isActive
                            ? 'font-medium text-white'
                            : 'font-normal text-white/60 group-hover:text-white'
                        }`}
                      >
                        {item.month}
                      </span>

                      {/* Short teaser title on desktop */}
                      <span
                        className={`mt-1 hidden max-w-[130px] truncate text-[11.5px] transition-colors xl:block ${
                          isActive ? 'text-[#D5EF87]' : 'text-white/38 group-hover:text-white/65'
                        }`}
                      >
                        {item.title}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Sleek horizontal spotlight card displaying active milestone */}
          <div className="relative mt-6 overflow-hidden rounded-[6px] border border-white/15 bg-gradient-to-br from-[#082E62]/52 via-[#062044]/72 to-[#051833]/88 backdrop-blur-md">
            <AnimatePresence mode="wait">
              <motion.div
                key={activeMilestone.id}
                initial={{ opacity: 0.25, x: 14 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0.25, x: -14 }}
                transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
                className="grid items-center gap-6 p-7 sm:p-9 lg:grid-cols-12"
              >
                <div className="lg:col-span-3 lg:border-r lg:border-white/12 lg:pr-8">
                  <span className="inline-flex rounded-full bg-[#A8CC3E] px-3.5 py-1 text-[11.5px] font-semibold tracking-[0.08em] text-[#04162E] tabular-nums">
                    {activeMilestone.month} {activeMilestone.year}
                  </span>
                  <p className="mt-4 text-[12px] tracking-[0.14em] text-white/45 uppercase tabular-nums">
                    Milestone {String(activeIdx + 1).padStart(2, '0')} /{' '}
                    {String(visibleMilestones.length).padStart(2, '0')}
                  </p>
                </div>

                <div className="lg:col-span-9 lg:pl-4">
                  <h3 className="font-display text-[clamp(1.45rem,2.4vw,1.95rem)] leading-[1.2] font-normal tracking-[-0.02em] text-white">
                    {activeMilestone.title}
                  </h3>
                  <p className="mt-2.5 max-w-[68ch] text-[15px] leading-[1.7] text-white/76 sm:text-[16px]">
                    {activeMilestone.description}
                  </p>
                </div>
              </motion.div>
            </AnimatePresence>

            {/* Bottom slim lime progress indicator */}
            <div className="h-[2px] w-full bg-white/10">
              <div
                className="h-full bg-gradient-to-r from-[#0F448C] via-[#A8CC3E] to-[#D5EF87] transition-all duration-300"
                style={{ width: `${progressPct}%` }}
              />
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
