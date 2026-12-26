import { useState } from 'react';
import {
  ArrowRight,
  BarChart3,
  ChevronDown,
  ChevronUp,
  Eye,
  Lightbulb,
  ShieldCheck,
  SlidersHorizontal,
  TrendingUp,
} from 'lucide-react';
import { DotPlotChart } from '../components/charts/DotPlotChart';
import { HistogramChart } from '../components/charts/HistogramChart';
import { HOOK_DATASET } from '../data/datasets';
import type { NavigateOptions } from '../types';
import { computeStats, formatIdNumber } from '../utils/stats';

interface PendahuluanPageProps {
  onNavigate: (options: NavigateOptions) => void;
}

type HookScaleMode = 'normal' | 'narrow' | 'truncated';

const SCALE_MODES: {
  id: HookScaleMode;
  label: string;
  binWidth: number;
  yMin: number;
  note: string;
}[] = [
  {
    id: 'normal',
    label: 'Skala Normal',
    binWidth: 10,
    yMin: 0,
    note: 'Sumbu Y mulai dari 0 dengan lebar kelas 10 poin. Proporsi frekuensi tampil jujur.',
  },
  {
    id: 'narrow',
    label: 'Kelas Sempit (5)',
    binWidth: 5,
    yMin: 0,
    note: 'Lebar kelas diperkecil menjadi 5 poin sehingga grafik tampak bergerigi dan menunjukkan banyak celah.',
  },
  {
    id: 'truncated',
    label: 'Sumbu Terpotong',
    binWidth: 10,
    yMin: 2,
    note: 'Sumbu Y dimulai dari 2 (bukan 0): batang kecil tampak hilang dan selisih antar kelas tampak jauh lebih ekstrem.',
  },
];

const LEARNING_OBJECTIVES = [
  {
    number: '01',
    title: 'Merepresentasikan data',
    description:
      'Memilih dan menyajikan data dalam bentuk dot plot, histogram, atau box plot sesuai karakteristik dan kebutuhan data.',
    icon: BarChart3,
    surface: 'bg-[#1D4ED8] border-[#1E3A8A] text-white shadow-md shadow-blue-900/15',
    iconBox: 'bg-white text-[#1D4ED8]',
    numColor: 'text-blue-100',
    descColor: 'text-blue-50',
  },
  {
    number: '02',
    title: 'Mengukur sebaran data',
    description:
      'Menentukan serta menginterpretasi kuartil (Q1, Q2, Q3), jangkauan kuartil/interkuartil (IQR), dan mendeteksi adanya pencilan (outlier).',
    icon: SlidersHorizontal,
    surface: 'bg-[#0F766E] border-[#115E59] text-white shadow-md shadow-teal-900/15',
    iconBox: 'bg-white text-[#0F766E]',
    numColor: 'text-teal-100',
    descColor: 'text-teal-50',
  },
  {
    number: '03',
    title: 'Menganalisis hubungan dua variabel',
    description:
      'Menggunakan diagram pencar (scatter plot) untuk menelaah pola, arah, dan kekuatan hubungan dua variabel numerik, termasuk saat variabel bebas berupa waktu (x = t).',
    icon: TrendingUp,
    surface: 'bg-[#FACC15] border-[#CA8A04] text-[#0F172A] shadow-md shadow-yellow-700/15',
    iconBox: 'bg-[#0F172A] text-[#FACC15]',
    numColor: 'text-[#713F12]',
    descColor: 'text-[#1E293B]',
  },
  {
    number: '04',
    title: 'Mengevaluasi laporan statistika',
    description:
      'Mengkritisi validitas laporan atau infografis berbasis data (mengenali bias sampel, skala sumbu yang terpotong, dan kekeliruan menganggap korelasi sebagai sebab-akibat).',
    icon: ShieldCheck,
    surface: 'bg-[#7E22CE] border-[#581C87] text-white shadow-md shadow-purple-900/15',
    iconBox: 'bg-white text-[#7E22CE]',
    numColor: 'text-purple-100',
    descColor: 'text-purple-50',
  },
];

interface RoadmapStep {
  step: number;
  title: string;
  colorName: string;
  description: string;
  targetLabel: string;
  destination: NavigateOptions;
  cardClass: string;
  stepBgClass: string;
  arrowBgClass: string;
  labelClass: string;
  descClass: string;
}

const ROADMAP_STEPS: RoadmapStep[] = [
  {
    step: 1,
    title: 'Kenali Data & Simbol',
    colorName: 'Biru',
    description: 'Pahami arti x, y, Q1, Q2, Q3, dan IQR sebelum masuk ke grafik.',
    targetLabel: 'Legenda Simbol',
    destination: { page: 'materi', materiTab: 'simbol' },
    cardClass:
      'bg-[#1D4ED8] border-[#1E3A8A] text-white shadow-md shadow-blue-900/15 hover:bg-[#1E40AF]',
    stepBgClass: 'bg-white text-[#1D4ED8]',
    arrowBgClass: 'bg-[#172554] hover:bg-[#0F172A] text-white',
    labelClass: 'text-blue-100',
    descClass: 'text-blue-50',
  },
  {
    step: 2,
    title: 'Pilih & Baca Grafik',
    colorName: 'Toska',
    description:
      'Bandingkan kapan memakai dot plot, histogram, atau box plot untuk membaca sebaran data.',
    targetLabel: 'Representasi Data',
    destination: { page: 'materi', materiTab: 'representasi' },
    cardClass:
      'bg-[#0F766E] border-[#115E59] text-white shadow-md shadow-teal-900/15 hover:bg-[#115E59]',
    stepBgClass: 'bg-white text-[#0F766E]',
    arrowBgClass: 'bg-[#042F2E] hover:bg-[#022C22] text-white',
    labelClass: 'text-teal-100',
    descClass: 'text-teal-50',
  },
  {
    step: 3,
    title: 'Telusuri Hubungan & Tren',
    colorName: 'Kuning',
    description:
      'Plotkan dua variabel numerik (termasuk waktu) pada diagram pencar untuk membaca pola korelasi dan garis tren.',
    targetLabel: 'Diagram Pencar',
    destination: { page: 'materi', materiTab: 'pencar' },
    cardClass:
      'bg-[#FACC15] border-[#CA8A04] text-[#0F172A] shadow-md shadow-yellow-700/15 hover:bg-[#EAB308]',
    stepBgClass: 'bg-[#0F172A] text-[#FACC15]',
    arrowBgClass: 'bg-[#0F172A] hover:bg-[#1E293B] text-[#FACC15]',
    labelClass: 'text-[#713F12]',
    descClass: 'text-[#1E293B]',
  },
  {
    step: 4,
    title: 'Uji di Lab Interaktif',
    colorName: 'Oranye',
    description:
      'Coba ubah data, geser skala sumbu, dan amati bagaimana pencilan mengubah IQR serta kesan grafik.',
    targetLabel: 'Pendalaman Materi',
    destination: { page: 'lab' },
    cardClass:
      'bg-[#C2410C] border-[#9A3412] text-white shadow-md shadow-orange-900/15 hover:bg-[#9A3412]',
    stepBgClass: 'bg-white text-[#C2410C]',
    arrowBgClass: 'bg-[#431407] hover:bg-[#270A02] text-white',
    labelClass: 'text-orange-100',
    descClass: 'text-orange-50',
  },
  {
    step: 5,
    title: 'Kritis & Terapkan',
    colorName: 'Ungu',
    description:
      'Uji pemahaman melalui Latihan Soal, evaluasi klaim nyata di Studi Kasus HOTS, lalu tulis Refleksi belajar.',
    targetLabel: 'Latihan & Kasus HOTS',
    destination: { page: 'evaluasi', evaluasiTab: 'latihan' },
    cardClass:
      'bg-[#7E22CE] border-[#581C87] text-white shadow-md shadow-purple-900/15 hover:bg-[#6B21A8]',
    stepBgClass: 'bg-white text-[#7E22CE]',
    arrowBgClass: 'bg-[#3B0764] hover:bg-[#2E1065] text-white',
    labelClass: 'text-purple-100',
    descClass: 'text-purple-50',
  },
];

export function PendahuluanPage({ onNavigate }: PendahuluanPageProps) {
  const [scaleMode, setScaleMode] = useState<HookScaleMode>('truncated');
  const [showQuickFact, setShowQuickFact] = useState(false);
  const [highlightRange, setHighlightRange] = useState<[number, number] | null>(null);

  const activeScale = SCALE_MODES.find((m) => m.id === scaleMode) ?? SCALE_MODES[0];
  const hookStats = computeStats(HOOK_DATASET.values);

  const handleDotHover = (val: number | null) => {
    if (val === null) {
      setHighlightRange(null);
      return;
    }
    const start = Math.floor(val / activeScale.binWidth) * activeScale.binWidth;
    setHighlightRange([start, start + activeScale.binWidth]);
  };

  return (
    <div className="space-y-10 pb-12 animate-panel-in">
      {/* Page Heading */}
      <div className="space-y-2 max-w-3xl">
        <p className="text-sm font-medium text-slate-600">
          Bagian 2 dari 5 · Orientasi Pembelajaran
        </p>
        <h1 className="text-3xl sm:text-4xl lg:text-[2.65rem] font-bold tracking-tight text-slate-900 leading-[1.15] text-balance">
          2. Pendahuluan
        </h1>
        <p className="text-base sm:text-lg text-slate-600 leading-relaxed max-w-[68ch]">
          Mulai dari satu pertanyaan pemantik, pahami empat target belajar yang akan dikuasai,
          lalu ikuti peta jalan interaktif menuju pendalaman materi dan evaluasi.
        </p>
      </div>

      {/* =========================================================
          A. PEMANTIK MASALAH SINGKAT (HOOK)
          ========================================================= */}
      <section
        aria-labelledby="heading-hook"
        className="rounded-3xl bg-white border border-slate-200 p-6 sm:p-8 shadow-xs space-y-6"
      >
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
          <div className="space-y-2 max-w-3xl">
            <div className="flex items-center gap-2 text-sm font-semibold text-blue-700">
              <Lightbulb className="w-4 h-4 shrink-0" />
              <span>A. Pemantik Masalah Singkat</span>
            </div>
            <h2
              id="heading-hook"
              className="text-2xl sm:text-3xl font-bold text-slate-900 tracking-tight leading-snug text-balance"
            >
              “Apakah data yang sama selalu menceritakan kisah yang sama jika digambar dengan cara
              berbeda?”
            </h2>
            <p className="text-sm sm:text-base text-slate-600">
              {HOOK_DATASET.title} · <span className="font-mono tabular-nums">n = {hookStats.n}</span>{' '}
              · Median <span className="font-mono tabular-nums">Q2 = {formatIdNumber(hookStats.q2)}</span>{' '}
              · Pencilan terdeteksi:{' '}
              <span className="font-mono tabular-nums text-red-700 font-semibold">
                {hookStats.outliers.map((v) => formatIdNumber(v, 0)).join(' dan ')}
              </span>
            </p>
          </div>

          <button
            type="button"
            onClick={() => setShowQuickFact((prev) => !prev)}
            className="inline-flex items-center justify-center gap-2 min-h-[50px] px-6 py-3 rounded-xl bg-[#C2410C] border-2 border-[#9A3412] text-white text-sm sm:text-base font-bold hover:bg-[#9A3412] active:scale-[0.99] transition-all cursor-pointer whitespace-nowrap shrink-0 shadow-md shadow-orange-900/20 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C2410C] focus-visible:ring-offset-2"
          >
            <Eye className="w-5 h-5 shrink-0" />
            <span>{showQuickFact ? 'Tutup Fakta Singkat' : 'Lihat Fakta Singkat'}</span>
            {showQuickFact ? (
              <ChevronUp className="w-4 h-4 shrink-0" />
            ) : (
              <ChevronDown className="w-4 h-4 shrink-0" />
            )}
          </button>
        </div>

        {/* Two Synchronized Visuals from the Exact Same Dataset */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-stretch">
          {/* Left Chart: Dot Plot */}
          <div className="rounded-2xl bg-[#0F766E] border-2 border-[#115E59] p-5 flex flex-col justify-between gap-3 shadow-md shadow-teal-900/15">
            <div className="flex flex-wrap items-start justify-between gap-2 text-white">
              <div>
                <h3 className="text-lg font-bold">Grafik 1 · Dot Plot</h3>
                <p className="text-sm text-teal-50">
                  Setiap titik menunjukkan nilai asli seorang siswa
                </p>
              </div>
              <span className="text-xs font-mono bg-red-600 text-white px-2.5 py-1 rounded-lg font-semibold whitespace-nowrap">
                Merah = pencilan
              </span>
            </div>

            <div className="rounded-xl bg-white p-3">
              <DotPlotChart
                values={HOOK_DATASET.values}
                domainMin={HOOK_DATASET.domainMin}
                domainMax={HOOK_DATASET.domainMax}
                unit={HOOK_DATASET.unit}
                highlightRange={highlightRange}
                onHoverValue={handleDotHover}
              />
            </div>

            <p className="text-sm text-teal-50 leading-relaxed">
              Skor ekstrem <strong className="text-white">48</strong> dan{' '}
              <strong className="text-white">98</strong> langsung terlihat terpisah dari kelompok
              utama di rentang <strong className="text-white">70–90</strong>.
            </p>
          </div>

          {/* Right Chart: Histogram with Switchable Scale */}
          <div className="rounded-2xl bg-[#1D4ED8] border-2 border-[#1E3A8A] p-5 flex flex-col justify-between gap-3 shadow-md shadow-blue-900/15">
            <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3 text-white">
              <div>
                <h3 className="text-lg font-bold">Grafik 2 · Histogram</h3>
                <p className="text-sm text-blue-50">
                  Data persis sama, coba ubah skala &amp; lebar kelas
                </p>
              </div>

              {/* Segmented functional filter control */}
              <div
                className="inline-flex items-center gap-1 p-1 rounded-xl bg-[#172554] shrink-0 self-start"
                role="tablist"
                aria-label="Pilih skala histogram"
              >
                {SCALE_MODES.map((mode) => (
                  <button
                    key={mode.id}
                    type="button"
                    role="tab"
                    aria-selected={scaleMode === mode.id}
                    onClick={() => setScaleMode(mode.id)}
                    className={`min-h-[36px] px-3 py-1.5 rounded-lg text-xs font-bold whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                      scaleMode === mode.id
                        ? 'bg-[#FACC15] text-[#0F172A]'
                        : 'text-blue-100 hover:bg-blue-900'
                    }`}
                  >
                    {mode.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="rounded-xl bg-white p-3">
              <HistogramChart
                values={HOOK_DATASET.values}
                domainMin={HOOK_DATASET.domainMin}
                domainMax={HOOK_DATASET.domainMax}
                binWidth={activeScale.binWidth}
                yMin={activeScale.yMin}
                unit={HOOK_DATASET.unit}
                highlightRange={highlightRange}
                onHoverBin={setHighlightRange}
                showTruncatedWarning={scaleMode === 'truncated'}
              />
            </div>

            <p className="text-sm text-blue-50 leading-relaxed">{activeScale.note}</p>
          </div>
        </div>

        {/* Hint for synchronized hover on PID */}
        <p className="text-xs text-slate-600 font-medium">
          Sentuh atau arahkan kursor ke salah satu titik atau batang grafik untuk melihat posisi
          data yang sama di kedua grafik.
        </p>

        {/* Interactive Reveal Panel: Lihat Fakta Singkat */}
        {showQuickFact && (
          <div
            className="rounded-2xl bg-[#C2410C] border-2 border-[#9A3412] text-white p-6 animate-panel-in space-y-4 shadow-md shadow-orange-900/20"
            role="region"
            aria-label="Fakta Singkat Pemantik Masalah"
          >
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="text-xs font-bold text-orange-100">Fakta Singkat Statistika</p>
                <h3 className="text-xl sm:text-2xl font-bold text-white mt-0.5">
                  Tidak — pilihan grafik dan skala sangat memengaruhi kesimpulan pembaca!
                </h3>
              </div>
            </div>

            <p className="text-sm sm:text-base text-orange-50 leading-relaxed max-w-[78ch]">
              Meskipun ke-20 angka nilai siswa sama persis, tampilan visual dapat menonjolkan atau
              menyembunyikan informasi penting tergantung pada{' '}
              <strong className="text-white">jenis grafik</strong>,{' '}
              <strong className="text-white">lebar kelas</strong>, dan{' '}
              <strong className="text-white">titik awal sumbu Y</strong>.
            </p>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-1">
              <div className="rounded-xl bg-white p-4 space-y-1 text-slate-900">
                <p className="text-sm font-bold text-[#0F766E]">Pada Dot Plot</p>
                <p className="text-sm text-slate-700 leading-relaxed">
                  Nilai asli setiap siswa tetap terlihat utuh, sehingga celah skor dan pencilan{' '}
                  <span className="font-mono font-semibold">48</span> serta{' '}
                  <span className="font-mono font-semibold">98</span> tampak jelas.
                </p>
              </div>
              <div className="rounded-xl bg-white p-4 space-y-1 text-slate-900">
                <p className="text-sm font-bold text-[#1D4ED8]">Pada Histogram</p>
                <p className="text-sm text-slate-700 leading-relaxed">
                  Pengelompokan kelas memudahkan melihat pola frekuensi, tetapi sumbu Y yang
                  terpotong atau kelas terlalu sempit/lebar bisa menyesatkan kesan pembaca.
                </p>
              </div>
              <div className="rounded-xl bg-white p-4 space-y-1 text-slate-900">
                <p className="text-sm font-bold text-[#C2410C]">Sikap Kritis Pembaca</p>
                <p className="text-sm text-slate-700 leading-relaxed">
                  Sebelum mengambil kesimpulan, selalu periksa apakah sumbu Y dimulai dari{' '}
                  <span className="font-mono font-semibold">0</span>, seberapa lebar kelasnya, dan
                  ada tidaknya pencilan.
                </p>
              </div>
            </div>
          </div>
        )}
      </section>

      {/* =========================================================
          B. TUJUAN PEMBELAJARAN (TP)
          ========================================================= */}
      <section aria-labelledby="heading-tp" className="space-y-5">
        <div className="space-y-1">
          <p className="text-sm font-semibold text-teal-700">B. Tujuan Pembelajaran (TP)</p>
          <h2
            id="heading-tp"
            className="text-2xl sm:text-3xl font-bold text-slate-900 tracking-tight"
          >
            Empat Kompetensi Utama yang Akan Kamu Kuasai
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-5 items-stretch">
          {LEARNING_OBJECTIVES.map((item) => {
            const Icon = item.icon;
            return (
              <article
                key={item.number}
                className={`rounded-2xl border-2 p-6 flex items-start gap-5 transition-transform duration-150 ${item.surface}`}
              >
                <div className="flex flex-col items-center gap-2 shrink-0">
                  <div
                    className={`w-12 h-12 rounded-xl flex items-center justify-center shadow-sm ${item.iconBox}`}
                  >
                    <Icon className="w-6 h-6" strokeWidth={2.4} />
                  </div>
                  <span className={`font-mono text-sm font-bold tabular-nums ${item.numColor}`}>
                    {item.number}
                  </span>
                </div>

                <div className="space-y-2 min-w-0">
                  <h3 className="text-xl font-bold leading-snug">{item.title}</h3>
                  <p className={`text-sm sm:text-base leading-relaxed ${item.descColor}`}>
                    {item.description}
                  </p>
                </div>
              </article>
            );
          })}
        </div>
      </section>

      {/* =========================================================
          C. ALUR PEMAHAMAN KONSEP (PETA JALAN BELAJAR INTERAKTIF)
          ========================================================= */}
      <section
        aria-labelledby="heading-roadmap"
        className="rounded-3xl bg-white border border-slate-200 p-6 sm:p-8 shadow-xs space-y-6"
      >
        <div className="space-y-1 max-w-3xl">
          <p className="text-sm font-semibold text-purple-700">
            C. Alur Pemahaman Konsep (Peta Jalan Belajar Interaktif)
          </p>
          <h2
            id="heading-roadmap"
            className="text-2xl sm:text-3xl font-bold text-slate-900 tracking-tight"
          >
            Pilih Langkah untuk Langsung Melompat ke Bagian Materi
          </h2>
          <p className="text-sm sm:text-base text-slate-600">
            Klik kartu langkah atau tombol panah berwarna untuk menuju halaman terkait secara
            instan di layar PID.
          </p>
        </div>

        {/* Horizontal stepped flow on desktop/PID */}
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-5 gap-4 items-stretch">
          {ROADMAP_STEPS.map((step, index) => (
            <div key={step.step} className="relative flex flex-col">
              <div
                onClick={() => onNavigate(step.destination)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    onNavigate(step.destination);
                  }
                }}
                role="button"
                tabIndex={0}
                className={`group flex-1 rounded-2xl border-2 p-5 flex flex-col justify-between gap-4 cursor-pointer transition-all duration-150 hover:-translate-y-0.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-slate-900 focus-visible:ring-offset-2 ${step.cardClass}`}
              >
                <div className="space-y-3">
                  <div className="flex items-center justify-between gap-2">
                    <span
                      className={`inline-flex items-center justify-center w-9 h-9 rounded-lg font-mono text-sm font-bold tabular-nums shadow-xs ${step.stepBgClass}`}
                    >
                      {step.step}
                    </span>
                    <span className={`text-xs font-bold ${step.labelClass}`}>
                      Langkah {step.step} · {step.colorName}
                    </span>
                  </div>

                  <div className="space-y-1.5">
                    <h3 className="text-lg font-bold leading-snug">{step.title}</h3>
                    <p className={`text-sm leading-relaxed ${step.descClass}`}>
                      {step.description}
                    </p>
                  </div>
                </div>

                <div className="pt-2">
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      onNavigate(step.destination);
                    }}
                    className={`w-full min-h-[44px] px-3.5 py-2.5 rounded-xl text-sm font-bold inline-flex items-center justify-between gap-2 transition-colors cursor-pointer ${step.arrowBgClass}`}
                  >
                    <span className="truncate">{step.targetLabel}</span>
                    <ArrowRight className="w-4 h-4 shrink-0 transition-transform duration-150 group-hover:translate-x-0.5" />
                  </button>
                </div>
              </div>

              {/* Subtle connecting arrow on XL 5-column horizontal layout */}
              {index < ROADMAP_STEPS.length - 1 && (
                <div
                  aria-hidden="true"
                  className="hidden xl:flex items-center justify-center absolute -right-3 top-1/2 -translate-y-1/2 z-10 w-6 h-6 rounded-full bg-slate-900 text-white shadow-sm pointer-events-none"
                >
                  <ArrowRight className="w-3.5 h-3.5" />
                </div>
              )}
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
