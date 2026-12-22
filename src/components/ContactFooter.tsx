import { FormEvent, useRef, useState } from 'react';
import { motion, useScroll, useTransform } from 'motion/react';
import { AlertCircle, ArrowUpRight, CheckCircle2, Loader2 } from 'lucide-react';
import { BrandMark } from './BrandMark';
import { SectionReveal, SectionSheet } from './SectionReveal';
import { DynamicWaveCanvas } from './DynamicWaveCanvas';

const FORMSPREE_ENDPOINT = 'https://formspree.io/f/myejnbpq';

export function ContactFooter() {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [company, setCompany] = useState('');
  const [message, setMessage] = useState('');
  const [submitted, setSubmitted] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  const footerRef = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({
    target: footerRef,
    offset: ['start end', 'end end'],
  });
  const footerWaveY = useTransform(scrollYProgress, [0, 1], ['-10%', '0%']);

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    if (!name.trim() || !email.trim() || submitting) return;

    setSubmitting(true);
    setErrorMsg('');

    try {
      const response = await fetch(FORMSPREE_ENDPOINT, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Accept: 'application/json',
        },
        body: JSON.stringify({
          name: name.trim(),
          email: email.trim(),
          company: company.trim(),
          message: message.trim(),
          _subject: `New Project Brief from ${name.trim()} — Sekata Creative`,
        }),
      });

      if (response.ok) {
        setSubmitted(true);
      } else {
        const data = (await response.json().catch(() => null)) as {
          errors?: { message?: string }[];
        } | null;
        const apiError = data?.errors?.map((e) => e.message).filter(Boolean).join(', ');
        setErrorMsg(
          apiError || 'Could not send your brief right now. Please try again in a moment.',
        );
      }
    } catch {
      setErrorMsg('Network error. Please check your connection and try again.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <SectionSheet fromColor="#F4F6F8" bgColor="#021227">
      {/* Cemiar-style 3D torus CTA + minimal underline form split */}
      <section
        id="contact"
        className="relative overflow-hidden bg-[#021227] text-white"
      >
        <img
          src="/assets/hero-torus.jpg"
          alt=""
          aria-hidden="true"
          className="hero-ken-burns pointer-events-none absolute inset-0 h-full w-full -scale-x-100 object-cover opacity-55"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-gradient-to-r from-[#021227]/92 via-[#041D3D]/78 to-[#021227]/92"
        />
        {/* Seamless dissolve from top #021227 gradient bridge into torus background */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 top-0 h-32 bg-gradient-to-b from-[#021227] via-[#021227]/70 to-transparent"
        />
        {/* Seamless dissolve downward into the wave footer */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 bottom-0 h-36 bg-gradient-to-t from-[#03152E] via-[#03152E]/65 to-transparent"
        />

        <SectionReveal>
          <div className="relative z-10 mx-auto grid max-w-[1440px] gap-14 px-6 pt-8 pb-24 lg:grid-cols-12 lg:items-center lg:px-12 lg:pt-12 lg:pb-28">
          <motion.div
            initial={{ opacity: 0.2, y: 14 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.08 }}
            transition={{ duration: 0.38, ease: [0.22, 1, 0.36, 1] }}
            className="lg:col-span-6"
          >
            <p className="text-[12px] font-medium tracking-[0.16em] text-[#A8CC3E] uppercase">
              Start The Conversation
            </p>
            <h2 className="font-display mt-4 text-[clamp(2.2rem,4.4vw,3.6rem)] leading-[1.05] font-normal tracking-[-0.03em] text-white">
              Let&apos;s make something that slaps.
            </h2>
            <p className="mt-5 max-w-md text-[15.5px] leading-[1.7] text-white/72">
              Got a crazy idea? Bet. Tell us about your upcoming launch, campaign,
              event, or film—no boring meetings, just sharp creative strategy.
            </p>
            <div className="mt-9 flex flex-wrap items-center gap-3.5">
              <a
                href="#showcase"
                className="inline-flex items-center gap-2 rounded-[3px] bg-white px-6 py-3.5 text-[14px] font-medium text-[#04162E] transition-colors hover:bg-[#D5EF87]"
              >
                Review Our Work
                <ArrowUpRight className="h-4 w-4" />
              </a>
              <a
                href="#services"
                className="inline-flex items-center rounded-[3px] border border-white/30 bg-white/5 px-6 py-3.5 text-[14px] text-white transition-colors hover:border-white/60 hover:bg-white/10"
              >
                See All Services
              </a>
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0.2, y: 14 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.08 }}
            transition={{ duration: 0.38, delay: 0.06, ease: [0.22, 1, 0.36, 1] }}
            className="lg:col-span-6 lg:pl-10"
          >
            {submitted ? (
              <div className="border border-[#A8CC3E]/50 bg-[#04162E]/75 p-10 backdrop-blur-xl">
                <CheckCircle2 className="h-9 w-9 text-[#A8CC3E]" />
                <h3 className="font-display mt-5 text-[26px] font-normal text-white">
                  Brief received, {name}.
                </h3>
                <p className="mt-3 text-[15px] leading-[1.68] text-white/75">
                  Thanks for reaching out to Sekata Creative. Your brief has been sent
                  to our crew, and we&apos;ll reply to{' '}
                  <span className="text-[#D5EF87]">{email}</span> soon.
                </p>
                <button
                  type="button"
                  onClick={() => {
                    setSubmitted(false);
                    setName('');
                    setEmail('');
                    setCompany('');
                    setMessage('');
                  }}
                  className="mt-7 rounded-[3px] border border-white/30 px-5 py-2.5 text-[13px] font-medium text-white transition-colors hover:border-[#A8CC3E] hover:text-[#D5EF87]"
                >
                  Send Another Brief
                </button>
              </div>
            ) : (
              <form
                onSubmit={handleSubmit}
                className="space-y-7 border border-white/15 bg-[#04162E]/60 p-8 backdrop-blur-xl sm:p-10"
              >
                <div className="grid gap-7 sm:grid-cols-2">
                  <div>
                    <label
                      htmlFor="contact-name"
                      className="block text-[11px] font-medium tracking-[0.14em] text-white/55 uppercase"
                    >
                      Your Name *
                    </label>
                    <input
                      id="contact-name"
                      type="text"
                      required
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="Alya Pratama"
                      className="mt-2.5 w-full border-0 border-b border-white/25 bg-transparent pb-2.5 text-[15px] text-white placeholder:text-white/30 focus:border-[#A8CC3E] focus:outline-none"
                    />
                  </div>
                  <div>
                    <label
                      htmlFor="contact-email"
                      className="block text-[11px] font-medium tracking-[0.14em] text-white/55 uppercase"
                    >
                      Work Email *
                    </label>
                    <input
                      id="contact-email"
                      type="email"
                      required
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="alya@brand.com"
                      className="mt-2.5 w-full border-0 border-b border-white/25 bg-transparent pb-2.5 text-[15px] text-white placeholder:text-white/30 focus:border-[#A8CC3E] focus:outline-none"
                    />
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="contact-company"
                    className="block text-[11px] font-medium tracking-[0.14em] text-white/55 uppercase"
                  >
                    Brand / Company
                  </label>
                  <input
                    id="contact-company"
                    type="text"
                    value={company}
                    onChange={(e) => setCompany(e.target.value)}
                    placeholder="Brand name & campaign focus"
                    className="mt-2.5 w-full border-0 border-b border-white/25 bg-transparent pb-2.5 text-[15px] text-white placeholder:text-white/30 focus:border-[#A8CC3E] focus:outline-none"
                  />
                </div>

                <div>
                  <label
                    htmlFor="contact-message"
                    className="block text-[11px] font-medium tracking-[0.14em] text-white/55 uppercase"
                  >
                    Tell Us Your Wildest Idea
                  </label>
                  <textarea
                    id="contact-message"
                    rows={3}
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    placeholder="KOL wave, Grade AA event, booth, DVC, livestream..."
                    className="mt-2.5 w-full resize-none border-0 border-b border-white/25 bg-transparent pb-2.5 text-[15px] text-white placeholder:text-white/30 focus:border-[#A8CC3E] focus:outline-none"
                  />
                </div>

                <div className="space-y-4 pt-2">
                  {errorMsg && (
                    <div
                      role="alert"
                      className="flex items-start gap-2.5 border border-red-400/40 bg-red-500/10 px-4 py-3 text-[13.5px] text-red-100"
                    >
                      <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-red-300" />
                      <span>{errorMsg}</span>
                    </div>
                  )}

                  <button
                    type="submit"
                    disabled={submitting}
                    className="inline-flex w-full items-center justify-center gap-2 rounded-[3px] border border-[#A8CC3E] bg-[#A8CC3E] px-6 py-3.5 text-[14px] font-medium text-[#04162E] transition-colors hover:bg-[#BCE053] disabled:cursor-not-allowed disabled:opacity-70 sm:w-auto sm:px-8"
                  >
                    {submitting ? (
                      <>
                        <Loader2 className="h-4 w-4 animate-spin" />
                        Sending...
                      </>
                    ) : (
                      'Submit Request'
                    )}
                  </button>
                </div>
              </form>
            )}
          </motion.div>
          </div>
        </SectionReveal>
      </section>

      {/* Full-bleed luminous Navy-to-Lime Wave Footer mirroring Cemiar */}
      <footer
        ref={footerRef}
        className="sekata-wave-mesh relative overflow-hidden bg-[#03152E] text-white"
      >
        <motion.img
          style={{ y: footerWaveY, scale: 1.15 }}
          src="/assets/wave-bg.jpg"
          alt=""
          aria-hidden="true"
          className="wave-drift pointer-events-none absolute inset-0 h-full w-full object-cover opacity-52"
        />
        {/* Live 60fps flowing silk light-wave canvas */}
        <DynamicWaveCanvas className="absolute inset-0 opacity-95" />
        {/* Soft drifting aurora glow layers */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 overflow-hidden"
        >
          <div className="hero-aurora-lime absolute right-[6%] bottom-[6%] h-[440px] w-[440px] rounded-full bg-[#A8CC3E]/22 blur-[115px] mix-blend-screen" />
          <div className="hero-aurora-navy absolute top-[18%] -left-[4%] h-[420px] w-[420px] rounded-full bg-[#1C6DD0]/24 blur-[120px] mix-blend-screen" />
        </div>
        {/* Seamless top feather dissolving from #03152E Contact bottom */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 top-0 h-32 bg-gradient-to-b from-[#03152E] via-[#03152E]/65 to-transparent"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-gradient-to-b from-transparent via-[#03152E]/28 to-[#020C1B]/82"
        />

        <div className="relative z-10 mx-auto max-w-[1440px] px-6 pt-20 pb-10 lg:px-12 lg:pt-28">
          <div className="inline-flex items-center overflow-hidden rounded-full border border-white/25 bg-white/10 text-[12px] backdrop-blur-md">
            <span className="border-r border-white/20 px-3.5 py-1.5 font-medium text-white">
              Sekata Creative
            </span>
            <span className="px-3.5 py-1.5 text-[#D5EF87]">Profile 2025</span>
          </div>

          <div className="mt-7">
            <BrandMark variant="light" className="h-16 w-auto sm:h-20" />
          </div>

          {/* 5-column link grid */}
          <div className="mt-16 grid grid-cols-2 gap-10 border-b border-white/18 pb-16 sm:grid-cols-3 lg:grid-cols-5">
            <div>
              <h3 className="font-display text-[19px] font-normal text-white">
                Studio
              </h3>
              <ul className="mt-4 space-y-2.5 text-[14px] text-white/72">
                <li><a href="#top" className="hover:text-[#D5EF87]">Home</a></li>
                <li><a href="#about" className="hover:text-[#D5EF87]">About Us</a></li>
                <li><a href="#view" className="hover:text-[#D5EF87]">Unveiling The View</a></li>
                <li><a href="#journey" className="hover:text-[#D5EF87]">Journey</a></li>
              </ul>
            </div>

            <div>
              <h3 className="font-display text-[19px] font-normal text-white">
                Services
              </h3>
              <ul className="mt-4 space-y-2.5 text-[14px] text-white/72">
                <li><a href="#services" className="hover:text-[#D5EF87]">KOL &amp; Talent</a></li>
                <li><a href="#services" className="hover:text-[#D5EF87]">Event Organizer</a></li>
                <li><a href="#services" className="hover:text-[#D5EF87]">Production House</a></li>
                <li><a href="#services" className="hover:text-[#D5EF87]">Hard Production</a></li>
              </ul>
            </div>

            <div>
              <h3 className="font-display text-[19px] font-normal text-white">
                Capabilities
              </h3>
              <ul className="mt-4 space-y-2.5 text-[14px] text-white/72">
                <li><a href="#services" className="hover:text-[#D5EF87]">Social Media</a></li>
                <li><a href="#services" className="hover:text-[#D5EF87]">Livestream</a></li>
                <li><a href="#services" className="hover:text-[#D5EF87]">Massive Campaign</a></li>
                <li><a href="#calculator" className="text-[#D5EF87] hover:text-white">ER &amp; Views Calculator</a></li>
              </ul>
            </div>

            <div>
              <h3 className="font-display text-[19px] font-normal text-white">
                Showcase
              </h3>
              <ul className="mt-4 space-y-2.5 text-[14px] text-white/72">
                <li><a href="#showcase" className="hover:text-[#D5EF87]">DJARUM</a></li>
                <li><a href="#showcase" className="hover:text-[#D5EF87]">TECNO GameFest</a></li>
                <li><a href="#showcase" className="hover:text-[#D5EF87]">DRX Booth &amp; Live</a></li>
                <li><a href="#showcase" className="hover:text-[#D5EF87]">POCO · froMeltiona</a></li>
              </ul>
            </div>

            <div>
              <h3 className="font-display text-[19px] font-normal text-white">
                Connect
              </h3>
              <ul className="mt-4 space-y-2.5 text-[14px] text-white/72">
                <li><a href="#squad" className="hover:text-[#D5EF87]">The Squad</a></li>
                <li><a href="#partners" className="hover:text-[#D5EF87]">Brand Partners</a></li>
                <li><a href="#contact" className="hover:text-[#D5EF87]">Start a Project</a></li>
                <li><a href="/privacy" className="hover:text-[#D5EF87]">Privacy Policy</a></li>
              </ul>
            </div>
          </div>

          <div className="mt-8 flex flex-col justify-between gap-4 text-[12.5px] text-white/60 sm:flex-row sm:items-center">
            <div className="flex flex-wrap items-center gap-x-4 gap-y-1">
              <p>© 2025–2026 Sekata Creative. All rights reserved.</p>
              <span aria-hidden="true" className="hidden text-white/30 sm:inline">·</span>
              <a href="/privacy" className="transition-colors hover:text-[#D5EF87]">
                Privacy Policy
              </a>
            </div>
            <p>The Multiverse of Solutions · Jakarta, Indonesia</p>
          </div>
        </div>
      </footer>
    </SectionSheet>
  );
}
