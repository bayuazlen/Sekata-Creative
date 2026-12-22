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
    document.title = 'Kebijakan Privasi — Sekata Creative Listing Manager';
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
            Terakhir diperbarui: 23 Desember 2026
          </div>

          <h1 className="font-display text-[clamp(2rem,4.2vw,3.25rem)] leading-[1.08] font-normal tracking-[-0.03em] text-white">
            Kebijakan Privasi —{' '}
            <span className="text-[#D5EF87]">Sekata Creative Listing Manager</span>
          </h1>

          <p className="mt-5 max-w-[68ch] text-[15.5px] leading-[1.72] text-white/80">
            Sekata Creative — Listing Manager (&ldquo;Ekstensi&rdquo;) menghormati dan
            melindungi privasi pengguna.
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
              <span className="mr-2.5 text-[#A8CC3E]">1.</span>Data yang Diproses
            </h2>
            <p className="mt-3.5 text-[15px] leading-[1.72] text-white/78">
              Ketika pengguna secara aktif membuka halaman profil kreator (Instagram,
              TikTok, YouTube, X) atau halaman Link-in-Bio (Linktree, Beacons, Desty,
              Lynk.id, Heylink, s.id, dll.) dan menjalankan ekstensi, Ekstensi hanya
              membaca informasi yang tampil secara publik di halaman tersebut, seperti:
            </p>
            <ul className="mt-4 space-y-2.5 text-[14.5px] leading-[1.68] text-white/78">
              <li className="flex gap-3">
                <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-[#A8CC3E]" />
                <span>
                  Username, nama display, link profil, jumlah followers, teks bio, lokasi
                  (jika tertulis di bio), dan tautan bio.
                </span>
              </li>
              <li className="flex gap-3">
                <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-[#A8CC3E]" />
                <span>
                  Kontak bisnis publik yang tertulis di bio atau Link-in-Bio
                  (email/WhatsApp).
                </span>
              </li>
              <li className="flex gap-3">
                <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-[#A8CC3E]" />
                <span>
                  Angka views, likes, komentar, share, serta tanggal posting dari konten
                  non-pinned terbaru untuk menghitung metrik performa (ER, VFR, estimasi
                  CPV/CPE).
                </span>
              </li>
            </ul>
          </article>

          <article className="rounded-[12px] border border-white/14 bg-[#051630]/72 p-6 backdrop-blur-xl sm:p-8">
            <h2 className="font-display text-[21px] font-medium tracking-[-0.015em] text-white">
              <span className="mr-2.5 text-[#A8CC3E]">2.</span>Penyimpanan Data (100% Lokal)
            </h2>
            <ul className="mt-4 space-y-2.5 text-[14.5px] leading-[1.68] text-white/78">
              <li className="flex gap-3">
                <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-[#A8CC3E]" />
                <span>
                  Seluruh daftar KOL dan preferensi pengguna (bahasa ID/EN dan jumlah
                  sampel video 5/10/15) disimpan secara lokal di browser pengguna
                  menggunakan{' '}
                  <code className="rounded bg-white/10 px-1.5 py-0.5 text-[13px] text-[#D5EF87]">
                    chrome.storage.local
                  </code>
                  .
                </span>
              </li>
              <li className="flex gap-3">
                <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-[#A8CC3E]" />
                <span>
                  Fitur ekspor Excel (
                  <code className="rounded bg-white/10 px-1.5 py-0.5 text-[13px] text-[#D5EF87]">
                    .xlsx
                  </code>
                  ) dan CSV dijalankan sepenuhnya secara lokal di perangkat pengguna.
                </span>
              </li>
            </ul>
          </article>

          <article className="rounded-[12px] border border-white/14 bg-[#051630]/72 p-6 backdrop-blur-xl sm:p-8">
            <h2 className="font-display text-[21px] font-medium tracking-[-0.015em] text-white">
              <span className="mr-2.5 text-[#A8CC3E]">3.</span>Pembagian &amp; Pengiriman Data
            </h2>
            <ul className="mt-4 space-y-2.5 text-[14.5px] leading-[1.68] text-white/78">
              <li className="flex gap-3">
                <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-[#A8CC3E]" />
                <span>
                  Ekstensi <strong>TIDAK</strong> mengumpulkan, mengirim, menyimpan, atau
                  menjual data pengguna ke server eksternal milik pengembang maupun pihak
                  ketiga.
                </span>
              </li>
              <li className="flex gap-3">
                <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-[#A8CC3E]" />
                <span>
                  Ekstensi <strong>TIDAK</strong> menggunakan kode jarak jauh (remote code)
                  atau pelacak iklan (analytics/tracking).
                </span>
              </li>
            </ul>
          </article>

          <article className="rounded-[12px] border border-white/14 bg-[#051630]/72 p-6 backdrop-blur-xl sm:p-8">
            <h2 className="font-display text-[21px] font-medium tracking-[-0.015em] text-white">
              <span className="mr-2.5 text-[#A8CC3E]">4.</span>Izin yang Digunakan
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
                  </code>
                  : Membaca informasi publik pada tab aktif saat pengguna menggunakan fitur
                  tarik data.
                </span>
              </li>
              <li className="flex gap-3">
                <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-[#A8CC3E]" />
                <span>
                  <code className="rounded bg-white/10 px-1.5 py-0.5 text-[13px] text-[#D5EF87]">
                    storage
                  </code>
                  : Menyimpan daftar KOL dan pengaturan pengguna secara lokal.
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
                  </code>
                  : Mendeteksi URL tab aktif serta menampilkan Ekstensi pada Side Panel
                  atau layar penuh.
                </span>
              </li>
            </ul>
          </article>

          <article className="rounded-[12px] border border-white/14 bg-[#051630]/72 p-6 backdrop-blur-xl sm:p-8">
            <h2 className="font-display text-[21px] font-medium tracking-[-0.015em] text-white">
              <span className="mr-2.5 text-[#A8CC3E]">5.</span>Penghapusan Data
            </h2>
            <p className="mt-3.5 text-[15px] leading-[1.72] text-white/78">
              Pengguna dapat menghapus seluruh data yang tersimpan kapan saja melalui
              tombol &ldquo;Hapus&rdquo; / &ldquo;Clear&rdquo; di dalam Ekstensi atau
              dengan menghapus Ekstensi dari Chrome.
            </p>
          </article>

          <article className="rounded-[12px] border border-[#A8CC3E]/35 bg-gradient-to-br from-[#082E62]/75 to-[#1F4A2D]/60 p-6 backdrop-blur-xl sm:p-8">
            <h2 className="font-display text-[21px] font-medium tracking-[-0.015em] text-white">
              <span className="mr-2.5 text-[#A8CC3E]">6.</span>Kontak
            </h2>
            <p className="mt-3.5 text-[15px] leading-[1.72] text-white/82">
              Pertanyaan terkait Kebijakan Privasi ini dapat menghubungi:
            </p>
            <p className="mt-2 text-[15.5px] font-medium text-white">
              Sekata Creative —{' '}
              <a
                href="https://sekata-creative.vercel.app/"
                target="_blank"
                rel="noopener noreferrer"
                className="text-[#D5EF87] underline decoration-[#A8CC3E]/60 underline-offset-4 transition-colors hover:text-white"
              >
                https://sekata-creative.vercel.app/
              </a>
            </p>
          </article>
        </motion.div>

        {/* Subtle footer */}
        <footer className="mt-14 flex flex-col justify-between gap-3 border-t border-white/12 pt-8 text-[12.5px] text-white/55 sm:flex-row sm:items-center">
          <p>© 2025–2026 Sekata Creative. All rights reserved.</p>
          <p>Kebijakan Privasi · Sekata Creative Listing Manager</p>
        </footer>
      </div>
    </section>
  );
}
