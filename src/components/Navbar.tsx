import { useEffect, useState } from 'react';
import { AnimatePresence, motion, useScroll, useSpring } from 'motion/react';
import { Menu, X } from 'lucide-react';
import { BrandMark } from './BrandMark';

export type ActivePage = 'home' | 'calculator' | 'privacy';

interface NavbarProps {
  activePage: ActivePage;
  onNavigate: (page: ActivePage, hash?: string) => void;
}

const NAV_LINKS: { label: string; href: string; page: ActivePage }[] = [
  { label: 'About', href: '#about', page: 'home' },
  { label: 'The View', href: '#view', page: 'home' },
  { label: 'Journey', href: '#journey', page: 'home' },
  { label: 'Services', href: '#services', page: 'home' },
  { label: 'Showcase', href: '#showcase', page: 'home' },
  { label: 'The Squad', href: '#squad', page: 'home' },
  { label: 'ER Calculator', href: '#calculator', page: 'calculator' },
];

export function Navbar({ activePage, onNavigate }: NavbarProps) {
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const { scrollYProgress } = useScroll();
  const smoothProgress = useSpring(scrollYProgress, {
    stiffness: 140,
    damping: 26,
    restDelta: 0.001,
  });

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 40);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const handleLinkClick = (
    e: React.MouseEvent<HTMLAnchorElement>,
    page: ActivePage,
    hash?: string,
  ) => {
    e.preventDefault();
    setMobileOpen(false);
    onNavigate(page, hash);
  };

  return (
    <header className="fixed inset-x-0 top-0 z-50">
      {/* Cemiar-inspired top utility strip */}
      <div
        className={`hidden transition-all duration-300 md:block ${
          scrolled ? 'max-h-0 overflow-hidden opacity-0' : 'max-h-12 opacity-100'
        }`}
      >
        <div className="mx-auto flex max-w-[1440px] items-center justify-end gap-5 px-6 pt-3 pb-2 text-[12px] tracking-[0.01em] text-white/80 lg:px-12">
          <a
            href="#partners"
            onClick={(e) => handleLinkClick(e, 'home', '#partners')}
            className="transition-colors hover:text-white"
          >
            Partners
          </a>
          <span className="text-white/30">·</span>
          <span className="text-white/60">Jakarta, ID</span>
          <a
            href="#contact"
            onClick={(e) => handleLinkClick(e, 'home', '#contact')}
            className="rounded-full border border-white/35 bg-white/5 px-3.5 py-1 text-[12px] font-medium text-white backdrop-blur-md transition-colors hover:border-[#A8CC3E] hover:bg-[#A8CC3E]/15"
          >
            Contact
          </a>
        </div>
      </div>

      {/* Main frosted glass bar */}
      <div
        className={`relative border-y transition-all duration-300 ${
          scrolled
            ? 'border-white/15 bg-[#041833]/82 shadow-[0_8px_32px_rgba(2,12,27,0.35)] backdrop-blur-xl'
            : 'border-white/15 bg-[#082E62]/30 backdrop-blur-md'
        }`}
      >
        {/* Sleek scroll progress line */}
        <motion.div
          style={{ scaleX: smoothProgress, transformOrigin: '0% 50%' }}
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 bottom-0 h-[2px] bg-gradient-to-r from-[#0F448C] via-[#A8CC3E] to-[#D5EF87]"
        />
        <div className="mx-auto flex h-16 max-w-[1440px] items-center justify-between px-6 lg:px-12">
          <a
            href="#top"
            onClick={(e) => handleLinkClick(e, 'home', '#top')}
            className="flex shrink-0 items-center transition-opacity hover:opacity-90"
            aria-label="Sekata Creative home"
          >
            <BrandMark variant="light" className="h-9 w-auto" />
          </a>

          <nav
            className="hidden items-center gap-6 lg:flex xl:gap-7"
            aria-label="Primary Navigation"
          >
            {NAV_LINKS.map((link) => {
              const isActive =
                link.page === 'calculator' && activePage === 'calculator';
              return (
                <a
                  key={link.href}
                  href={link.href}
                  onClick={(e) =>
                    handleLinkClick(
                      e,
                      link.page,
                      link.page === 'home' ? link.href : '#calculator',
                    )
                  }
                  className={`text-[13.5px] transition-colors ${
                    isActive
                      ? 'font-medium text-[#D5EF87]'
                      : 'font-normal text-white/80 hover:text-white'
                  }`}
                >
                  {link.label}
                </a>
              );
            })}
          </nav>

          <div className="flex items-center gap-3">
            <a
              href="#contact"
              onClick={(e) => handleLinkClick(e, 'home', '#contact')}
              className="hidden rounded-[3px] border border-white/30 bg-white/10 px-5 py-2 text-[13px] font-medium text-white backdrop-blur-sm transition-all hover:border-[#A8CC3E] hover:bg-[#A8CC3E] hover:text-[#04162E] sm:inline-flex"
            >
              Start a Project
            </a>

            <button
              type="button"
              onClick={() => setMobileOpen((prev) => !prev)}
              className="inline-flex h-10 w-10 items-center justify-center rounded-[3px] border border-white/25 bg-white/5 text-white transition-colors hover:bg-white/15 lg:hidden"
              aria-label={mobileOpen ? 'Close menu' : 'Open menu'}
              aria-expanded={mobileOpen}
            >
              {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Drawer */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ opacity: 0, y: -12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -12 }}
            transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
            className="border-b border-white/15 bg-[#04162E]/95 px-6 py-6 backdrop-blur-2xl lg:hidden"
          >
            <nav className="flex flex-col gap-1" aria-label="Mobile Navigation">
              {NAV_LINKS.map((link) => {
                const isActive =
                  link.page === 'calculator' && activePage === 'calculator';
                return (
                  <a
                    key={link.href}
                    href={link.href}
                    onClick={(e) =>
                      handleLinkClick(
                        e,
                        link.page,
                        link.page === 'home' ? link.href : '#calculator',
                      )
                    }
                    className={`border-b border-white/10 py-3 text-[16px] transition-colors ${
                      isActive
                        ? 'font-medium text-[#D5EF87]'
                        : 'font-normal text-white/85 hover:text-[#A8CC3E]'
                    }`}
                  >
                    {link.label}
                  </a>
                );
              })}
              <a
                href="#contact"
                onClick={(e) => handleLinkClick(e, 'home', '#contact')}
                className="mt-4 inline-flex items-center justify-center rounded-[3px] bg-[#A8CC3E] px-5 py-3 text-[14px] font-medium text-[#04162E] transition-colors hover:bg-[#BCE053]"
              >
                Start a Project
              </a>
            </nav>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
