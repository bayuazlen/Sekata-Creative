import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  ArrowLeft,
  ArrowUpRight,
  Calculator,
  Chrome,
  Download,
  Expand,
  FileSpreadsheet,
  Globe2,
  Layers,
  Link2,
  ShieldCheck,
  Sparkles,
  UserCheck,
  X,
} from 'lucide-react';
import { DynamicWaveCanvas } from './DynamicWaveCanvas';

const CHROME_STORE_URL =
  'https://chromewebstore.google.com/detail/sekata-creative-%E2%80%94-listing/elnocnpaabfpjcmfmonkfhljhiikpdml';

interface ExtensionPageProps {
  onBackHome: () => void;
  onOpenPrivacy: () => void;
}

const FEATURES = [
  {
    id: 'auto-profile',
    icon: UserCheck,
    title: 'Tarik Data Profil Otomatis',
    description:
      'Buka profil kreator di Instagram, TikTok, YouTube, atau X lalu klik Fetch Active Profile. Username, nama display, jumlah followers, link profil, bio bersih, lokasi, dan tanggal posting terakhir (beserta status aktif 30 hari) langsung terisi otomatis.',
  },
  {
    id: 'multi-link',
    icon: Link2,
    title: 'Deteksi Multi-Link Bio & Kontak Bisnis',
    description:
      'Menangkap seluruh tautan di bio secara lengkap (termasuk jika tersembunyi di balik multi-link). Dilengkapi tombol Scan untuk mencari kontak bisnis publik (email & nomor WhatsApp) dari halaman tautan bio.',
  },
  {
    id: 'scoring',
    icon: Sparkles,
    title: 'Scoring Otomatis (Tanpa Video Pinned)',
    description:
      'Pilih sampel 5, 10, atau 15 konten terbaru. Postingan yang di-pin otomatis dilewati agar rata-rata views, likes, komentar, dan share/save akurat. Menghitung ER (%), VFR (%), dan Grade kelayakan (A / B / C) secara otomatis.',
  },
  {
    id: 'cpv',
    icon: Calculator,
    title: 'Estimasi CPV/CPE & Cek Target CPV',
    description:
      'Otomatis menghitung Est. CPV dan Est. CPE dari performa kreator. Cukup masukkan harga Rate Card dan Target CPV (IDR) untuk langsung melihat apakah harga talent sesuai budget, selisihnya (%), serta batas maksimal rate card yang ideal. Dilengkapi tombol fx Rumus transparan agar tim paham cara hitungnya.',
  },
  {
    id: 'floating',
    icon: Layers,
    title: 'Floating Popup Fleksibel',
    description:
      'Bekerja nyaman dalam jendela melayang (floating panel) yang bisa digeser dan di-minimize menjadi ikon bubble kecil saat berpindah profil. Posisi tampilan tidak lompat ke atas saat menyimpan data atau mengganti sampel video. Tersedia juga opsi Side Panel dan dashboard layar penuh.',
  },
  {
    id: 'excel',
    icon: FileSpreadsheet,
    title: 'Export Excel (.xlsx) Sekali Klik',
    description:
      'Seluruh daftar kreator langsung diekspor menjadi file Excel asli 27 kolom rapi — lengkap dengan header beku (freeze header), AutoFilter, format angka & Rupiah (IDR), serta status harga dan keaktifan 30 hari.',
  },
  {
    id: 'privacy',
    icon: Globe2,
    title: 'Bilingual ID / EN & Privasi Terjaga',
    description:
      'Mendukung tampilan Bahasa Indonesia dan Bahasa Inggris. Seluruh daftar KOL, input evaluasi, dan proses ekspor Excel dijalankan 100% lokal di browser (chrome.storage.local) tanpa mengirim data ke server eksternal, tanpa iklan, dan tanpa pelacakan.',
    span: 'md:col-span-2 lg:col-span-1',
  },
];

const STEPS = [
  {
    step: '01',
    title: 'Buka Profil Kreator',
    description:
      'Kunjungi halaman profil kreator di Instagram, TikTok, YouTube, atau X.',
  },
  {
    step: '02',
    title: 'Klik Ikon Ekstensi',
    description:
      'Floating panel muncul dan klik Fetch Active Profile untuk menarik profil, multi-link bio, WA/email, dan postingan terakhir.',
  },
  {
    step: '03',
    title: 'Cek Performa & Budget',
    description:
      'Pilih sampel 5 / 10 / 15 video non-pinned, lalu masukkan Rate Card & Target CPV untuk evaluasi otomatis.',
  },
  {
    step: '04',
    title: 'Simpan & Export Excel',
    description:
      'Klik Save to KOL List, ulangi untuk kreator berikutnya, lalu klik Export Excel untuk mengunduh file .xlsx siap pakai.',
  },
];

const SPECS = [
  {
    label: 'Kompatibilitas',
    value: 'Google Chrome & browser berbasis Chromium',
  },
  {
    label: 'Platform Profil',
    value: 'Instagram, TikTok, YouTube, X (Twitter)',
  },
  {
    label: 'Output Export',
    value: 'Microsoft Excel (.xlsx) — 27 kolom terstruktur',
  },
  {
    label: 'Bahasa Antarmuka',
    value: 'Bahasa Indonesia (ID) & English (EN)',
  },
  {
    label: 'Standar Grade (VFR)',
    value: 'Grade A (≥ 30%) • Grade B (≥ 12%) • Grade C (< 12%)',
  },
  {
    label: 'Penyimpanan & Privasi',
    value: '100% lokal di perangkat pengguna (chrome.storage.local), tanpa server pihak ketiga',
  },
];

export function ExtensionPage({ onBackHome, onOpenPrivacy }: ExtensionPageProps) {
  const [activeFeatureId, setActiveFeatureId] = useState<string | null>(null);
  const [lightboxOpen, setLightboxOpen] = useState(false);

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'auto' });
    const prevTitle = document.title;
    document.title = 'Sekata Creative — Listing Manager Extension';
    return () => {
      document.title = prevTitle;
    };
  }, []);

  return (
    <section
      id="extension-page"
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
        <DynamicWaveCanvas className="opacity-92" />
        <div className="hero-aurora-lime absolute top-[8%] right-[4%] h-[460px] w-[460px] rounded-full bg-[#A8CC3E]/20 blur-[120px] mix-blend-screen" />
        <div className="hero-aurora-navy absolute bottom-[10%] left-[4%] h-[440px] w-[440px] rounded-full bg-[#1C6DD0]/22 blur-[125px] mix-blend-screen" />
      </div>
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 bg-gradient-to-b from-[#021227]/68 via-[#03152E]/50 to-[#021227]/84"
      />

      <div className="relative z-10 mx-auto max-w-[1320px] px-6 lg:px-12">
        {/* Back button + Chrome Extension badge */}
        <div className="flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={onBackHome}
            className="inline-flex items-center gap-2 rounded-full border border-white/25 bg-white/8 px-3.5 py-1.5 text-[12px] font-medium text-white/85 backdrop-blur-md transition-colors hover:border-[#A8CC3E] hover:text-[#D5EF87]"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Back to Home
          </button>

          <span className="inline-flex items-center gap-2 rounded-full border border-[#A8CC3E]/40 bg-[#A8CC3E]/12 px-3.5 py-1.5 text-[12px] font-medium text-[#D5EF87] backdrop-blur-md">
            <Chrome className="h-3.5 w-3.5" />
            Chrome Extension · Listing Manager
          </span>
        </div>

        {/* 1. SCREENSHOT & VIDEO SHOWCASE (above title, as requested) */}
        <motion.div
          initial={{ opacity: 0.35, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
          className="mt-7 grid gap-5 lg:grid-cols-12"
        >
          {/* Promo Video */}
          <div className="overflow-hidden rounded-[14px] border border-white/18 bg-[#04162E]/85 p-2.5 shadow-[0_24px_64px_rgba(2,12,27,0.45)] backdrop-blur-xl lg:col-span-6">
            <div className="mb-2 flex items-center justify-between px-2 pt-1 text-[11px] font-medium tracking-[0.12em] text-white/60 uppercase">
              <span>Video Demo · 30s</span>
              <span className="text-[#A8CC3E]">HD Preview</span>
            </div>
            <div className="aspect-[16/10] w-full overflow-hidden rounded-[10px] bg-[#020C1B]">
              <video
                src="/assets/extension/listing-manager-promo.mp4"
                poster="/assets/extension/listing-manager-preview.jpg"
                controls
                playsInline
                preload="metadata"
                className="h-full w-full object-contain"
              >
                Browser kamu tidak mendukung pemutaran video HTML5.
              </video>
            </div>
          </div>

          {/* Workflow Screenshot */}
          <div className="overflow-hidden rounded-[14px] border border-white/18 bg-[#04162E]/85 p-2.5 shadow-[0_24px_64px_rgba(2,12,27,0.45)] backdrop-blur-xl lg:col-span-6">
            <div className="mb-2 flex items-center justify-between px-2 pt-1 text-[11px] font-medium tracking-[0.12em] text-white/60 uppercase">
              <span>Screenshot Preview</span>
              <span className="text-[#D5EF87]">Klik untuk perbesar</span>
            </div>
            <button
              type="button"
              onClick={() => setLightboxOpen(true)}
              aria-label="Perbesar screenshot Sekata Creative Listing Manager"
              className="group relative block aspect-[16/10] w-full overflow-hidden rounded-[10px] bg-[#F4F6F8] text-left"
            >
              <img
                src="/assets/extension/listing-manager-preview.jpg"
                alt="Sekata Creative Listing Manager Chrome Extension workflow screenshot"
                className="h-full w-full object-cover object-center transition-transform duration-500 group-hover:scale-[1.03]"
              />
              <span className="pointer-events-none absolute top-3 right-3 inline-flex h-9 w-9 items-center justify-center rounded-full bg-[#04162E]/75 text-white backdrop-blur-sm transition-transform group-hover:scale-105">
                <Expand className="h-4 w-4" />
              </span>
            </button>
          </div>
        </motion.div>

        {/* 2. DOWNLOAD BUTTON (directly below screenshot & video, as requested) */}
        <motion.div
          initial={{ opacity: 0.35, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, delay: 0.08, ease: [0.22, 1, 0.36, 1] }}
          className="mt-7 flex flex-wrap items-center justify-center gap-3.5"
        >
          <a
            href={CHROME_STORE_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="group inline-flex items-center gap-2.5 rounded-[4px] bg-[#A8CC3E] px-7 py-3.5 text-[14.5px] font-semibold text-[#04162E] shadow-[0_14px_34px_rgba(168,204,62,0.28)] transition-all hover:-translate-y-0.5 hover:bg-[#BCE053]"
          >
            <Download className="h-4 w-4" />
            Download on Chrome Web Store
            <ArrowUpRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
          </a>

          <button
            type="button"
            onClick={onOpenPrivacy}
            className="inline-flex items-center gap-2 rounded-[4px] border border-white/25 bg-white/6 px-5 py-3.5 text-[14px] font-normal text-white/90 backdrop-blur-md transition-colors hover:border-[#A8CC3E] hover:text-[#D5EF87]"
          >
            <ShieldCheck className="h-4 w-4 text-[#A8CC3E]" />
            Privacy Policy
          </button>
        </motion.div>

        {/* 3. MAIN TITLE & SUBTITLE */}
        <motion.div
          initial={{ opacity: 0.3, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.1 }}
          transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
          className="mx-auto mt-14 max-w-3xl border-b border-white/14 pb-12 text-center"
        >
          <h1 className="font-display text-[clamp(2.25rem,4.6vw,3.75rem)] leading-[1.06] font-normal tracking-[-0.03em] text-white">
            Sekata Creative —{' '}
            <span className="text-[#D5EF87]">Listing Manager</span>
          </h1>
          <p className="mx-auto mt-5 max-w-[64ch] text-[16px] leading-[1.72] text-white/78 sm:text-[17.5px]">
            Rekap data kreator (KOL), hitung performa konten non-pinned, cek kesesuaian
            rate card terhadap Target CPV, dan export ke Excel (.xlsx) rapi langsung dari
            browser — tanpa setup API atau Google Apps Script.
          </p>
        </motion.div>

        {/* 4. FITUR UTAMA (7 cursor-reactive frosted-glass cards) */}
        <section className="mt-16">
          <div className="mb-9 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div>
              <h2 className="font-display text-[clamp(1.75rem,3vw,2.5rem)] leading-[1.1] font-normal tracking-[-0.025em] text-white">
                Fitur Utama
              </h2>
              <p className="mt-2 text-[15px] text-white/65">
                Semua kebutuhan listing &amp; evaluasi KOL dalam satu ekstensi ringan.
              </p>
            </div>
          </div>

          <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
            {FEATURES.map((feat, idx) => {
              const Icon = feat.icon;
              const isActive = activeFeatureId === feat.id;

              return (
                <motion.article
                  key={feat.id}
                  initial={{ opacity: 0.25, y: 16 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.08 }}
                  transition={{
                    duration: 0.38,
                    delay: idx * 0.04,
                    ease: [0.22, 1, 0.36, 1],
                  }}
                  onMouseEnter={() => setActiveFeatureId(feat.id)}
                  onMouseLeave={() => setActiveFeatureId(null)}
                  onFocus={() => setActiveFeatureId(feat.id)}
                  onBlur={() => setActiveFeatureId(null)}
                  tabIndex={0}
                  className={`relative flex flex-col overflow-hidden rounded-[8px] border p-7 backdrop-blur-xl transition-all duration-250 focus:outline-none ${
                    feat.span ?? ''
                  } ${
                    isActive
                      ? 'border-[#A8CC3E]/75 bg-gradient-to-br from-[#0D3E80]/92 via-[#082E62]/90 to-[#27582A]/88 -translate-y-1 shadow-[0_20px_52px_rgba(2,12,27,0.42)]'
                      : 'border-white/14 bg-[#051630]/72'
                  }`}
                >
                  {isActive && (
                    <div
                      aria-hidden="true"
                      className="pointer-events-none absolute inset-x-0 top-0 h-[2px] bg-gradient-to-r from-[#A8CC3E] via-[#D5EF87] to-transparent"
                    />
                  )}
                  <div
                    className={`inline-flex h-10 w-10 items-center justify-center rounded-[6px] border transition-colors ${
                      isActive
                        ? 'border-[#A8CC3E] bg-[#A8CC3E] text-[#04162E]'
                        : 'border-white/18 bg-white/8 text-[#D5EF87]'
                    }`}
                  >
                    <Icon className="h-5 w-5" />
                  </div>
                  <h3 className="font-display mt-5 text-[20px] leading-[1.25] font-medium tracking-[-0.015em] text-white">
                    {feat.title}
                  </h3>
                  <p className="mt-3 text-[14.5px] leading-[1.68] text-white/78">
                    {feat.description}
                  </p>
                </motion.article>
              );
            })}
          </div>
        </section>

        {/* 5. CARA KERJA (4 Langkah Singkat) */}
        <section className="mt-20">
          <div className="mb-9">
            <h2 className="font-display text-[clamp(1.75rem,3vw,2.5rem)] leading-[1.1] font-normal tracking-[-0.025em] text-white">
              Cara Kerja
            </h2>
            <p className="mt-2 text-[15px] text-white/65">
              4 langkah singkat dari buka profil sampai file Excel siap dibagikan ke klien.
            </p>
          </div>

          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {STEPS.map((item, idx) => (
              <motion.div
                key={item.step}
                initial={{ opacity: 0.25, y: 16 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.08 }}
                transition={{
                  duration: 0.38,
                  delay: idx * 0.06,
                  ease: [0.22, 1, 0.36, 1],
                }}
                className="relative flex flex-col rounded-[8px] border border-white/14 bg-[#051630]/72 p-6 backdrop-blur-xl"
              >
                <span className="font-display inline-flex h-8 w-8 items-center justify-center rounded-full bg-[#A8CC3E] text-[12px] font-semibold text-[#04162E] tabular-nums">
                  {item.step}
                </span>
                <h3 className="font-display mt-5 text-[18.5px] font-medium text-white">
                  {item.title}
                </h3>
                <p className="mt-2.5 text-[14px] leading-[1.65] text-white/74">
                  {item.description}
                </p>
              </motion.div>
            ))}
          </div>
        </section>

        {/* 6. RINGKASAN SPESIFIKASI (Info Teknis) */}
        <section className="mt-20">
          <div className="mb-8">
            <h2 className="font-display text-[clamp(1.75rem,3vw,2.5rem)] leading-[1.1] font-normal tracking-[-0.025em] text-white">
              Ringkasan Spesifikasi
            </h2>
            <p className="mt-2 text-[15px] text-white/65">
              Info teknis singkat untuk tim agency, brand, dan marketer.
            </p>
          </div>

          <div className="overflow-hidden rounded-[12px] border border-white/14 bg-[#051630]/72 backdrop-blur-xl">
            <dl className="divide-y divide-white/10">
              {SPECS.map((spec) => (
                <div
                  key={spec.label}
                  className="grid gap-1.5 px-6 py-4.5 sm:grid-cols-12 sm:items-center sm:gap-6 sm:px-8"
                >
                  <dt className="text-[13px] font-medium tracking-[0.04em] text-[#D5EF87] sm:col-span-4">
                    {spec.label}
                  </dt>
                  <dd className="text-[14.5px] leading-[1.6] text-white/86 sm:col-span-8">
                    {spec.value}
                  </dd>
                </div>
              ))}
            </dl>
          </div>
        </section>

        {/* Bottom CTA repeat */}
        <div className="mt-16 flex flex-col items-center justify-between gap-6 rounded-[14px] border border-[#A8CC3E]/35 bg-gradient-to-r from-[#082E62]/85 via-[#0C3F82]/75 to-[#1F4A2D]/75 p-8 text-center backdrop-blur-xl sm:flex-row sm:text-left sm:p-10">
          <div>
            <h3 className="font-display text-[24px] font-normal tracking-[-0.02em] text-white">
              Siap mempercepat listing KOL tim kamu?
            </h3>
            <p className="mt-1.5 text-[14.5px] text-white/75">
              Gratis dipasang di Google Chrome — 100% lokal tanpa server pihak ketiga.
            </p>
          </div>
          <a
            href={CHROME_STORE_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex shrink-0 items-center gap-2 rounded-[4px] bg-[#A8CC3E] px-6 py-3.5 text-[14px] font-semibold text-[#04162E] transition-colors hover:bg-[#BCE053]"
          >
            <Download className="h-4 w-4" />
            Install Extension
          </a>
        </div>

        {/* Unified footer */}
        <footer className="mt-14 flex flex-col justify-between gap-3 border-t border-white/12 pt-8 text-[12.5px] text-white/55 sm:flex-row sm:items-center">
          <p>© 2025–2026 Sekata Creative. All rights reserved.</p>
          <div className="flex flex-wrap items-center gap-4">
            <button
              type="button"
              onClick={onOpenPrivacy}
              className="transition-colors hover:text-[#D5EF87]"
            >
              Privacy Policy
            </button>
            <span className="text-white/25">·</span>
            <span>Sekata Creative — Listing Manager</span>
          </div>
        </footer>
      </div>

      {/* Screenshot Lightbox */}
      <AnimatePresence>
        {lightboxOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setLightboxOpen(false)}
            className="fixed inset-0 z-[100] flex items-center justify-center bg-[#020C1B]/92 p-4 backdrop-blur-md sm:p-8"
            role="dialog"
            aria-modal="true"
            aria-label="Preview screenshot Sekata Creative Listing Manager"
          >
            <button
              type="button"
              onClick={() => setLightboxOpen(false)}
              className="absolute top-5 right-5 inline-flex h-10 w-10 items-center justify-center rounded-full border border-white/30 bg-white/10 text-white transition-colors hover:border-[#A8CC3E] hover:bg-[#A8CC3E] hover:text-[#04162E]"
              aria-label="Close preview"
            >
              <X className="h-5 w-5" />
            </button>
            <motion.img
              initial={{ scale: 0.94, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.96, opacity: 0 }}
              transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
              src="/assets/extension/listing-manager-preview.jpg"
              alt="Sekata Creative Listing Manager Chrome Extension workflow screenshot"
              onClick={(e) => e.stopPropagation()}
              className="max-h-[86vh] max-w-[92vw] rounded-[12px] object-contain shadow-[0_24px_80px_rgba(0,0,0,0.7)]"
            />
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
}
