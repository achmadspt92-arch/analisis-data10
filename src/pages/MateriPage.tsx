import { useState } from 'react';
import { ArrowRight, BarChart3, BookOpen, TrendingUp } from 'lucide-react';
import { BoxPlotChart } from '../components/charts/BoxPlotChart';
import { DotPlotChart } from '../components/charts/DotPlotChart';
import { HistogramChart } from '../components/charts/HistogramChart';
import { ScatterPlotChart } from '../components/charts/ScatterPlotChart';
import { LAB_PRESETS, SCATTER_PRESETS, SYMBOL_ENTRIES } from '../data/datasets';
import type { MateriTab, NavigateOptions } from '../types';
import { computeRegression, describeCorrelation, formatIdNumber } from '../utils/stats';

interface MateriPageProps {
  activeTab: MateriTab;
  onTabChange: (tab: MateriTab) => void;
  onNavigate: (options: NavigateOptions) => void;
}

const ACCENT_MAP = {
  blue: {
    card: 'bg-[#EFF6FF] border-[#BFDBFE]',
    badge: 'bg-[#1D4ED8] text-white',
    label: 'text-blue-800',
  },
  teal: {
    card: 'bg-[#F0FDFA] border-[#99F6E4]',
    badge: 'bg-[#0F766E] text-white',
    label: 'text-teal-800',
  },
  amber: {
    card: 'bg-[#FEFCE8] border-[#FDE047]',
    badge: 'bg-[#CA8A04] text-white',
    label: 'text-amber-900',
  },
  orange: {
    card: 'bg-[#FFF7ED] border-[#FDBA74]',
    badge: 'bg-[#C2410C] text-white',
    label: 'text-orange-800',
  },
  purple: {
    card: 'bg-[#FAF5FF] border-[#D8B4FE]',
    badge: 'bg-[#7E22CE] text-white',
    label: 'text-purple-800',
  },
};

export function MateriPage({ activeTab, onTabChange, onNavigate }: MateriPageProps) {
  const [selectedPresetId, setSelectedPresetId] = useState(LAB_PRESETS[0].id);
  const [selectedScatterId, setSelectedScatterId] = useState(SCATTER_PRESETS[0].id);
  const [showTrendLine, setShowTrendLine] = useState(true);

  const selectedData =
    LAB_PRESETS.find((p) => p.id === selectedPresetId) ?? LAB_PRESETS[0];
  const selectedScatter =
    SCATTER_PRESETS.find((p) => p.id === selectedScatterId) ?? SCATTER_PRESETS[0];
  const reg = computeRegression(selectedScatter.points);
  const corrDesc = describeCorrelation(reg.r);

  return (
    <div className="space-y-8 pb-12 animate-panel-in">
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
        <div className="space-y-2 max-w-3xl">
          <p className="text-sm font-medium text-slate-600">
            Bagian 3 dari 5 · Konsep &amp; Visualisasi Inti
          </p>
          <h1 className="text-3xl sm:text-4xl font-bold tracking-tight text-slate-900">
            3. Uraian Materi
          </h1>
        </div>

        {/* Interactive segmented tabs matching roadmap steps 1, 2, and 3 */}
        <div
          className="inline-flex flex-wrap items-center gap-1 p-1.5 rounded-xl bg-white border border-slate-200 self-start"
          role="tablist"
          aria-label="Bagian Uraian Materi"
        >
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'simbol'}
            onClick={() => onTabChange('simbol')}
            className={`inline-flex items-center gap-2 min-h-[42px] px-4 py-2 rounded-lg text-sm font-semibold whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
              activeTab === 'simbol'
                ? 'bg-[#1D4ED8] text-white'
                : 'text-slate-700 hover:bg-slate-100'
            }`}
          >
            <BookOpen className="w-4 h-4" />
            <span>Legenda Simbol</span>
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'representasi'}
            onClick={() => onTabChange('representasi')}
            className={`inline-flex items-center gap-2 min-h-[42px] px-4 py-2 rounded-lg text-sm font-semibold whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
              activeTab === 'representasi'
                ? 'bg-[#0F766E] text-white'
                : 'text-slate-700 hover:bg-slate-100'
            }`}
          >
            <BarChart3 className="w-4 h-4" />
            <span>Representasi Data</span>
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'pencar'}
            onClick={() => onTabChange('pencar')}
            className={`inline-flex items-center gap-2 min-h-[42px] px-4 py-2 rounded-lg text-sm font-semibold whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
              activeTab === 'pencar'
                ? 'bg-[#CA8A04] text-white'
                : 'text-slate-700 hover:bg-slate-100'
            }`}
          >
            <TrendingUp className="w-4 h-4" />
            <span>Diagram Pencar</span>
          </button>
        </div>
      </div>

      {/* TAB 1: LEGENDA SIMBOL */}
      {activeTab === 'simbol' && (
        <section className="space-y-6 animate-panel-in">
          <div className="rounded-2xl bg-white border border-slate-200 p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="space-y-1 max-w-2xl">
              <h2 className="text-xl font-bold text-slate-900">
                Langkah 1 · Kenali Simbol Sebelum Membaca Grafik
              </h2>
              <p className="text-sm sm:text-base text-slate-600">
                Gunakan legenda ini sebagai acuan cepat saat membahas kuartil, IQR, pencilan, dan
                variabel pada diagram pencar di kelas.
              </p>
            </div>
            <button
              type="button"
              onClick={() => onTabChange('representasi')}
              className="inline-flex items-center gap-2 min-h-[44px] px-5 py-2.5 rounded-xl bg-[#0F766E] text-white text-sm font-semibold hover:bg-[#115E59] whitespace-nowrap shrink-0 cursor-pointer"
            >
              <span>Lanjut: Representasi Data</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {SYMBOL_ENTRIES.map((entry) => {
              const style = ACCENT_MAP[entry.accent];
              return (
                <article
                  key={entry.symbol}
                  className={`rounded-2xl border p-5 flex flex-col justify-between gap-4 ${style.card}`}
                >
                  <div className="space-y-3">
                    <div className="flex items-start justify-between gap-3">
                      <span
                        className={`inline-flex items-center justify-center min-w-[52px] px-3 h-11 rounded-xl font-mono text-base font-bold ${style.badge}`}
                      >
                        {entry.symbol}
                      </span>
                      <span className={`text-xs font-semibold ${style.label}`}>{entry.group}</span>
                    </div>
                    <div className="space-y-1">
                      <h3 className="text-lg font-bold text-slate-900">{entry.name}</h3>
                      <p className="font-mono text-xs font-medium text-slate-700 bg-white/80 rounded-lg px-2.5 py-1.5 border border-black/5 inline-block">
                        {entry.formula}
                      </p>
                    </div>
                    <p className="text-sm text-slate-700 leading-relaxed">{entry.meaning}</p>
                  </div>
                  <p className="text-xs text-slate-600 pt-2 border-t border-black/5 leading-relaxed">
                    <strong className="text-slate-800">Contoh:</strong> {entry.example}
                  </p>
                </article>
              );
            })}
          </div>
        </section>
      )}

      {/* TAB 2: REPRESENTASI DATA */}
      {activeTab === 'representasi' && (
        <section className="space-y-6 animate-panel-in">
          <div className="rounded-2xl bg-white border border-slate-200 p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="space-y-1">
              <h2 className="text-xl font-bold text-slate-900">
                Langkah 2 · Bandingkan Tiga Grafik dari Data yang Sama
              </h2>
              <p className="text-sm text-slate-600">{selectedData.description}</p>
            </div>

            <div className="inline-flex flex-wrap items-center gap-1 p-1 rounded-xl bg-slate-100 shrink-0">
              {LAB_PRESETS.map((preset) => (
                <button
                  key={preset.id}
                  type="button"
                  onClick={() => setSelectedPresetId(preset.id)}
                  className={`min-h-[38px] px-3 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap cursor-pointer ${
                    selectedPresetId === preset.id
                      ? 'bg-white text-slate-900 shadow-xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {preset.name}
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-5 items-stretch">
            {/* Dot Plot Card */}
            <div className="rounded-2xl bg-[#F0FDFA] border border-[#99F6E4] p-5 flex flex-col justify-between gap-4">
              <div className="space-y-1">
                <h3 className="text-lg font-bold text-slate-900">1. Dot Plot</h3>
                <p className="text-xs text-teal-900">Terbaik untuk data kecil (n ≤ 40)</p>
              </div>
              <div className="rounded-xl bg-white border border-teal-100 p-2.5">
                <DotPlotChart
                  values={selectedData.values}
                  domainMin={selectedData.domainMin}
                  domainMax={selectedData.domainMax}
                  unit={selectedData.unit}
                  height={200}
                />
              </div>
              <ul className="space-y-1.5 text-sm text-slate-700 leading-relaxed">
                <li>
                  <strong>Kelebihan:</strong> Nilai individu, gugus, dan celah terlihat persis.
                </li>
                <li>
                  <strong>Batasan:</strong> Kurang rapi bila jumlah data sangat besar.
                </li>
              </ul>
            </div>

            {/* Histogram Card */}
            <div className="rounded-2xl bg-[#EFF6FF] border border-[#BFDBFE] p-5 flex flex-col justify-between gap-4">
              <div className="space-y-1">
                <h3 className="text-lg font-bold text-slate-900">2. Histogram</h3>
                <p className="text-xs text-blue-900">Terbaik untuk melihat bentuk distribusi</p>
              </div>
              <div className="rounded-xl bg-white border border-blue-100 p-2.5">
                <HistogramChart
                  values={selectedData.values}
                  domainMin={selectedData.domainMin}
                  domainMax={selectedData.domainMax}
                  binWidth={selectedData.id === 'baterai' ? 1 : selectedData.id === 'tunggu' ? 5 : 10}
                  unit={selectedData.unit}
                  height={200}
                />
              </div>
              <ul className="space-y-1.5 text-sm text-slate-700 leading-relaxed">
                <li>
                  <strong>Kelebihan:</strong> Mudah membaca puncak frekuensi dan kemiringan data.
                </li>
                <li>
                  <strong>Batasan:</strong> Nilai asli di dalam tiap interval tidak tampak satu per satu.
                </li>
              </ul>
            </div>

            {/* Box Plot Card */}
            <div className="rounded-2xl bg-[#FFF7ED] border border-[#FDBA74] p-5 flex flex-col justify-between gap-4">
              <div className="space-y-1">
                <h3 className="text-lg font-bold text-slate-900">3. Box Plot</h3>
                <p className="text-xs text-orange-900">Terbaik untuk Q1, Q2, Q3, IQR &amp; pencilan</p>
              </div>
              <div className="rounded-xl bg-white border border-orange-100 p-2.5">
                <BoxPlotChart
                  values={selectedData.values}
                  domainMin={selectedData.domainMin}
                  domainMax={selectedData.domainMax}
                  unit={selectedData.unit}
                  height={200}
                />
              </div>
              <ul className="space-y-1.5 text-sm text-slate-700 leading-relaxed">
                <li>
                  <strong>Kelebihan:</strong> Ringkas untuk membandingkan dua kelompok &amp; mendeteksi pencilan.
                </li>
                <li>
                  <strong>Batasan:</strong> Tidak memperlihatkan apakah data memiliki dua puncak (bimodal).
                </li>
              </ul>
            </div>
          </div>

          <div className="flex justify-end">
            <button
              type="button"
              onClick={() => onTabChange('pencar')}
              className="inline-flex items-center gap-2 min-h-[46px] px-6 py-3 rounded-xl bg-[#CA8A04] text-white text-sm font-semibold hover:bg-[#A16207] cursor-pointer"
            >
              <span>Lanjut: Diagram Pencar</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </section>
      )}

      {/* TAB 3: DIAGRAM PENCAR */}
      {activeTab === 'pencar' && (
        <section className="space-y-6 animate-panel-in">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            {/* Left stage */}
            <div className="lg:col-span-8 rounded-3xl bg-white border border-slate-200 p-6 space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div>
                  <h2 className="text-xl font-bold text-slate-900">{selectedScatter.title}</h2>
                  <p className="text-sm text-slate-600">{selectedScatter.subtitle}</p>
                </div>

                <label className="inline-flex items-center gap-2.5 text-sm font-medium text-slate-800 cursor-pointer select-none min-h-[40px] px-3 rounded-xl bg-amber-50 border border-amber-200">
                  <input
                    type="checkbox"
                    checked={showTrendLine}
                    onChange={(e) => setShowTrendLine(e.target.checked)}
                    className="w-4 h-4 accent-[#CA8A04]"
                  />
                  <span>Tampilkan Garis Tren</span>
                </label>
              </div>

              <ScatterPlotChart
                points={selectedScatter.points}
                xLabel={selectedScatter.xLabel}
                yLabel={selectedScatter.yLabel}
                xUnit={selectedScatter.xUnit}
                yUnit={selectedScatter.yUnit}
                showTrendLine={showTrendLine}
                isTimeSeries={selectedScatter.isTimeSeries}
                height={340}
              />

              <p className="text-sm text-slate-700 leading-relaxed pt-2 border-t border-slate-100">
                {selectedScatter.interpretation}
              </p>
            </div>

            {/* Right controls */}
            <div className="lg:col-span-4 space-y-5">
              <div className="rounded-2xl bg-[#FEFCE8] border border-[#FDE047] p-5 space-y-3">
                <p className="text-sm font-bold text-amber-950">Pilih Pola Data</p>
                <div className="space-y-2">
                  {SCATTER_PRESETS.map((preset) => (
                    <button
                      key={preset.id}
                      type="button"
                      onClick={() => setSelectedScatterId(preset.id)}
                      className={`w-full text-left rounded-xl p-3.5 border transition-colors cursor-pointer ${
                        selectedScatterId === preset.id
                          ? 'bg-white border-[#CA8A04] text-slate-900 shadow-xs'
                          : 'bg-white/60 border-amber-200 text-slate-700 hover:bg-white'
                      }`}
                    >
                      <p className="text-sm font-bold">{preset.title}</p>
                      <p className="text-xs text-slate-600 mt-0.5">{preset.subtitle}</p>
                    </button>
                  ))}
                </div>
              </div>

              <div className="rounded-2xl bg-white border border-slate-200 p-5 space-y-3">
                <p className="text-sm font-bold text-slate-900">Ringkasan Analisis</p>
                <div className="space-y-2 text-sm">
                  <div className="flex items-center justify-between gap-2 py-1.5 border-b border-slate-100">
                    <span className="text-slate-600">Korelasi (r)</span>
                    <span className="font-mono font-bold tabular-nums text-blue-700">
                      {reg.r >= 0 ? '+' : ''}
                      {formatIdNumber(reg.r, 2)}
                    </span>
                  </div>
                  <div className="flex items-center justify-between gap-2 py-1.5 border-b border-slate-100">
                    <span className="text-slate-600">Determinasi (r²)</span>
                    <span className="font-mono font-semibold tabular-nums text-slate-900">
                      {formatIdNumber(reg.rSquared * 100, 1)}%
                    </span>
                  </div>
                  <div className="py-1.5">
                    <span className="text-xs text-slate-500">Persamaan Garis Tren</span>
                    <p className="font-mono text-sm font-semibold tabular-nums text-slate-900 mt-0.5">
                      ŷ = {formatIdNumber(reg.slope, 2)}x{' '}
                      {reg.intercept >= 0 ? '+' : '−'}{' '}
                      {formatIdNumber(Math.abs(reg.intercept), 2)}
                    </p>
                  </div>
                  <p className="text-xs text-slate-600 pt-1">{corrDesc.label}.</p>
                </div>

                <button
                  type="button"
                  onClick={() => onNavigate({ page: 'lab' })}
                  className="w-full inline-flex items-center justify-center gap-2 min-h-[44px] px-4 py-2.5 rounded-xl bg-[#C2410C] text-white text-sm font-semibold hover:bg-[#9A3412] cursor-pointer mt-2"
                >
                  <span>Lanjut: Uji di Lab Interaktif</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>
        </section>
      )}
    </div>
  );
}
