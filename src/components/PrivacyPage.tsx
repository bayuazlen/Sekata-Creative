import { useEffect } from 'react';
import { motion } from 'motion/react';
import { ArrowLeft, ShieldCheck } from 'lucide-react';
import { DynamicWaveCanvas } from './DynamicWaveCanvas';

interface PrivacyPageProps {
  onBackHome: () => void;
}

export function PrivacyPage({ onBackHome }: PrivacyPageProps) {
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'auto' });
    const prevTitle = document.title;
    document.title = 'Privacy Policy — Sekata Creative Listing Manager';
    return () => {
      document.title = prevTitle;
    };
  }, []);

  return (
    <section
      id="privacy-page"
      className="sekata-wave-mesh relative min-h-screen overflow-hidden bg-[#031126] pt-28 pb-16 text-white lg:pt-32"
    >
      {/* Matching Sekata Creative living wave background */}
      <img
        src="/assets/wave-bg.jpg"
        alt=""
        aria-hidden="true"
        className="wave-drift pointer-events-none fixed inset-0 h-full w-full object-cover opacity-36"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 overflow-hidden"
      >
        <DynamicWaveCanvas className="opacity-90" />
        <div className="hero-aurora-lime absolute top-[10%] right-[5%] h-[440px] w-[440px] rounded-full bg-[#A8CC3E]/18 blur-[120px] mix-blend-screen" />
        <div className="hero-aurora-navy absolute bottom-[12%] left-[5%] h-[420px] w-[420px] rounded-full bg-[#1C6DD0]/20 blur-[125px] mix-blend-screen" />
      </div>
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 bg-gradient-to-b from-[#021227]/72 via-[#03152E]/56 to-[#021227]/84"
      />

      <div className="relative z-10 mx-auto max-w-[960px] px-6 lg:px-10">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0.3, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.42, ease: [0.22, 1, 0.36, 1] }}
          className="border-b border-white/14 pb-9"
        >
          <button
            type="button"
            onClick={onBackHome}
            className="mb-6 inline-flex items-center gap-2 rounded-full border border-white/25 bg-white/8 px-3.5 py-1.5 text-[12px] font-medium text-white/85 backdrop-blur-md transition-colors hover:border-[#A8CC3E] hover:text-[#D5EF87]"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Back to Home
          </button>

          <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-[#A8CC3E]/40 bg-[#A8CC3E]/12 px-3.5 py-1 text-[11.5px] font-medium tracking-[0.04em] text-[#D5EF87]">
            <ShieldCheck className="h-3.5 w-3.5" />
            Last updated: December 23, 2026
          </div>

          <h1 className="font-display text-[clamp(2rem,4.2vw,3.25rem)] leading-[1.08] font-normal tracking-[-0.03em] text-white">
            Privacy Policy —{' '}
            <span className="text-[#D5EF87]">Sekata Creative Listing Manager</span>
          </h1>

          <p className="mt-5 max-w-[70ch] text-[15.5px] leading-[1.72] text-white/80">
            Sekata Creative — Listing Manager (&ldquo;the Extension&rdquo;) is designed to
            help agencies, brands, and marketers manage creator (KOL) listings cleanly and
            securely. This Privacy Policy explains how the Extension (including the
            draggable floating panel and Target CPV evaluation introduced in version 2.9.0)
            processes and protects your data.
          </p>
        </motion.div>

        {/* Policy Sections */}
        <motion.div
          initial={{ opacity: 0.3, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45, delay: 0.08, ease: [0.22, 1, 0.36, 1] }}
          className="mt-10 space-y-5"
        >
          <article className="rounded-[12px] border border-white/14 bg-[#051630]/72 p-6 backdrop-blur-xl sm:p-8">
            <h2 className="font-display text-[21px] font-medium tracking-[-0.015em] text-white">
              <span className="mr-2.5 text-[#A8CC3E]">1.</span>Information Processed
            </h2>
            <p className="mt-3.5 text-[15px] leading-[1.72] text-white/78">
              When a user actively opens a creator profile (such as Instagram, TikTok,
              YouTube, or X) or a Link-in-Bio page and runs the Extension, it only reads
              publicly visible information from that page:
            </p>
            <ul className="mt-4 space-y-2.5 text-[14.5px] leading-[1.68] text-white/78">
              <li className="flex gap-3">
                <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-[#A8CC3E]" />
                <span>
                  Platform, username, display name, profile URL, follower count, bio text,
                  and location (if publicly listed in the bio).
                </span>
              </li>
              <li className="flex gap-3">
                <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-[#A8CC3E]" />
                <span>
                  Public bio links (multi-links, including business contact and social
                  media links) and publicly listed business contacts (email or WhatsApp
                  number).
                </span>
              </li>
              <li className="flex gap-3">
                <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-[#A8CC3E]" />
                <span>
                  Views, likes, comments, shares, and recent post dates from non-pinned
                  content to calculate performance metrics (ER, VFR, Grade, Est. CPV, and
                  Est. CPE).
                </span>
              </li>
              <li className="flex gap-3">
                <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-[#A8CC3E]" />
                <span>
                  Manual user inputs such as talent Rate Card and Target CPV for campaign
                  budget comparison.
                </span>
              </li>
            </ul>
          </article>

          <article className="rounded-[12px] border border-white/14 bg-[#051630]/72 p-6 backdrop-blur-xl sm:p-8">
            <h2 className="font-display text-[21px] font-medium tracking-[-0.015em] text-white">
              <span className="mr-2.5 text-[#A8CC3E]">2.</span>Data Storage (100% Local)
            </h2>
            <ul className="mt-4 space-y-2.5 text-[14.5px] leading-[1.68] text-white/78">
              <li className="flex gap-3">
                <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-[#A8CC3E]" />
                <span>
                  All saved KOL listings (including Rate Card and Target CPV values),
                  language preferences (ID / EN), and video sample settings (5 / 10 / 15)
                  are stored strictly on the user&apos;s device via{' '}
                  <code className="rounded bg-white/10 px-1.5 py-0.5 text-[13px] text-[#D5EF87]">
                    chrome.storage.local
                  </code>
                  .
                </span>
              </li>
              <li className="flex gap-3">
                <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-[#A8CC3E]" />
                <span>
                  The floating panel, scoring/Target CPV calculations, and Excel (
                  <code className="rounded bg-white/10 px-1.5 py-0.5 text-[13px] text-[#D5EF87]">
                    .xlsx
                  </code>
                  ) exports run completely inside the user&apos;s browser with no external
                  servers.
                </span>
              </li>
            </ul>
          </article>

          <article className="rounded-[12px] border border-white/14 bg-[#051630]/72 p-6 backdrop-blur-xl sm:p-8">
            <h2 className="font-display text-[21px] font-medium tracking-[-0.015em] text-white">
              <span className="mr-2.5 text-[#A8CC3E]">3.</span>Data Sharing &amp; Transmission
            </h2>
            <ul className="mt-4 space-y-2.5 text-[14.5px] leading-[1.68] text-white/78">
              <li className="flex gap-3">
                <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-[#A8CC3E]" />
                <span>
                  The Extension does not collect, transmit, store, or sell user data or KOL
                  lists to any external developer or third-party servers.
                </span>
              </li>
              <li className="flex gap-3">
                <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-[#A8CC3E]" />
                <span>
                  The Extension does not load remote code, display ads, or use third-party
                  analytics/tracking scripts.
                </span>
              </li>
            </ul>
          </article>

          <article className="rounded-[12px] border border-white/14 bg-[#051630]/72 p-6 backdrop-blur-xl sm:p-8">
            <h2 className="font-display text-[21px] font-medium tracking-[-0.015em] text-white">
              <span className="mr-2.5 text-[#A8CC3E]">4.</span>Browser Permissions Used
            </h2>
            <ul className="mt-4 space-y-2.5 text-[14.5px] leading-[1.68] text-white/78">
              <li className="flex gap-3">
                <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-[#A8CC3E]" />
                <span>
                  <code className="rounded bg-white/10 px-1.5 py-0.5 text-[13px] text-[#D5EF87]">
                    activeTab
                  </code>{' '}
                  &amp;{' '}
                  <code className="rounded bg-white/10 px-1.5 py-0.5 text-[13px] text-[#D5EF87]">
                    scripting
                  </code>{' '}
                  — Reads public profile details from the active tab and renders the
                  draggable, minimizable floating panel when the user clicks the Extension
                  icon.
                </span>
              </li>
              <li className="flex gap-3">
                <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-[#A8CC3E]" />
                <span>
                  <code className="rounded bg-white/10 px-1.5 py-0.5 text-[13px] text-[#D5EF87]">
                    storage
                  </code>{' '}
                  — Saves KOL listings, Rate Card/Target CPV inputs, and user preferences
                  locally inside Chrome.
                </span>
              </li>
              <li className="flex gap-3">
                <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-[#A8CC3E]" />
                <span>
                  <code className="rounded bg-white/10 px-1.5 py-0.5 text-[13px] text-[#D5EF87]">
                    tabs
                  </code>{' '}
                  &amp;{' '}
                  <code className="rounded bg-white/10 px-1.5 py-0.5 text-[13px] text-[#D5EF87]">
                    sidePanel
                  </code>{' '}
                  — Detects the active tab URL and offers optional views in Chrome&apos;s
                  Side Panel or full-screen dashboard.
                </span>
              </li>
              <li className="flex gap-3">
                <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-[#A8CC3E]" />
                <span>
                  <code className="rounded bg-white/10 px-1.5 py-0.5 text-[13px] text-[#D5EF87]">
                    host_permissions
                  </code>{' '}
                  — Enables reading public creator profile pages and scanning public
                  business contacts on Link-in-Bio services linked from the creator&apos;s
                  bio.
                </span>
              </li>
            </ul>
            <p className="mt-5 rounded-[8px] border border-[#A8CC3E]/25 bg-[#A8CC3E]/8 px-4 py-3 text-[13.5px] leading-[1.65] text-[#E6F4BC]">
              <strong>Note:</strong> As of version 2.9.0, the Extension does not request{' '}
              <code className="rounded bg-white/10 px-1.5 py-0.5 text-[12.5px] text-[#D5EF87]">
                optional_host_permissions
              </code>{' '}
              and does not access domains outside the manifest&apos;s declared host list.
            </p>
          </article>

          <article className="rounded-[12px] border border-white/14 bg-[#051630]/72 p-6 backdrop-blur-xl sm:p-8">
            <h2 className="font-display text-[21px] font-medium tracking-[-0.015em] text-white">
              <span className="mr-2.5 text-[#A8CC3E]">5.</span>Data Deletion &amp; Control
            </h2>
            <p className="mt-3.5 text-[15px] leading-[1.72] text-white/78">
              Users have full control over all stored data. You can delete saved listings
              anytime using the delete/reset controls inside the Extension, or remove all
              data by uninstalling the Extension from Chrome.
            </p>
          </article>

          <article className="rounded-[12px] border border-[#A8CC3E]/35 bg-gradient-to-br from-[#082E62]/75 to-[#1F4A2D]/60 p-6 backdrop-blur-xl sm:p-8">
            <h2 className="font-display text-[21px] font-medium tracking-[-0.015em] text-white">
              <span className="mr-2.5 text-[#A8CC3E]">6.</span>Policy Updates &amp; Contact
            </h2>
            <p className="mt-3.5 text-[15px] leading-[1.72] text-white/82">
              Any future changes to this policy will be reflected by updating the
              &ldquo;Last updated&rdquo; date above. For privacy inquiries, please contact
              us via our official website:{' '}
              <a
                href="https://sekata-creative.vercel.app/"
                target="_blank"
                rel="noopener noreferrer"
                className="font-medium text-[#D5EF87] underline decoration-[#A8CC3E]/60 underline-offset-4 transition-colors hover:text-white"
              >
                https://sekata-creative.vercel.app/
              </a>
            </p>
          </article>
        </motion.div>

        {/* Subtle footer */}
        <footer className="mt-14 flex flex-col justify-between gap-3 border-t border-white/12 pt-8 text-[12.5px] text-white/55 sm:flex-row sm:items-center">
          <p>© 2025–2026 Sekata Creative. All rights reserved.</p>
          <p>Privacy Policy · Sekata Creative Listing Manager</p>
        </footer>
      </div>
    </section>
  );
}
