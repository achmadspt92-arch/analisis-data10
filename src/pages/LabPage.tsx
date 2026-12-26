import { useState } from 'react';
import { ArrowRight, Box, Plus, RotateCcw, Trash2 } from 'lucide-react';
import { BoxPlotChart } from '../components/charts/BoxPlotChart';
import { DotPlotChart } from '../components/charts/DotPlotChart';
import { HistogramChart } from '../components/charts/HistogramChart';
import { StatsScene3D } from '../components/three/StatsScene3D';
import { LAB_PRESETS } from '../data/datasets';
import type { NavigateOptions } from '../types';
import { computeStats, formatIdNumber } from '../utils/stats';

interface LabPageProps {
  onNavigate: (options: NavigateOptions) => void;
}

export function LabPage({ onNavigate }: LabPageProps) {
  const [presetId, setPresetId] = useState(LAB_PRESETS[0].id);
  const [values, setValues] = useState<number[]>(LAB_PRESETS[0].values);
  const [binWidth, setBinWidth] = useState<number>(10);
  const [yMin, setYMin] = useState<number>(0);
  const [inputVal, setInputVal] = useState<string>('');
  const [inputError, setInputError] = useState<string>('');
  const [show3D, setShow3D] = useState<boolean>(true);

  const preset = LAB_PRESETS.find((p) => p.id === presetId) ?? LAB_PRESETS[0];
  const stats = computeStats(values);

  const selectPreset = (id: string) => {
    const next = LAB_PRESETS.find((p) => p.id === id) ?? LAB_PRESETS[0];
    setPresetId(id);
    setValues([...next.values]);
    setBinWidth(id === 'baterai' ? 2 : id === 'tunggu' ? 5 : 10);
    setYMin(0);
    setInputError('');
  };

  const addValue = (num: number) => {
    if (!Number.isFinite(num) || num < 0 || num > 150) {
      setInputError('Masukkan angka antara 0 sampai 150.');
      return;
    }
    setInputError('');
    setValues((prev) => [...prev, num]);
  };

  const handleManualAdd = (e: React.FormEvent) => {
    e.preventDefault();
    const parsed = Number(inputVal.replace(',', '.'));
    if (!inputVal.trim() || !Number.isFinite(parsed)) {
      setInputError('Mohon ketik angka yang valid.');
      return;
    }
    addValue(parsed);
    setInputVal('');
  };

  const removeAt = (idx: number) => {
    if (values.length <= 4) return;
    setValues((prev) => prev.filter((_, i) => i !== idx));
  };

  const lowOutlierVal = preset.id === 'baterai' ? 1 : preset.id === 'tunggu' ? 0 : 25;
  const highOutlierVal = preset.id === 'baterai' ? 22 : preset.id === 'tunggu' ? 44 : 115;

  return (
    <div className="space-y-8 pb-12 animate-panel-in">
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
        <div className="space-y-2 max-w-3xl">
          <p className="text-sm font-medium text-orange-800">
            Bagian 4 dari 5 · Eksperimen Data Langsung
          </p>
          <h1 className="text-3xl sm:text-4xl font-bold tracking-tight text-slate-900">
            4. Lab Interaktif Statistika
          </h1>
          <p className="text-sm sm:text-base text-slate-600">
            Ubah dataset, tambahkan pencilan, geser lebar kelas dan titik awal sumbu Y untuk
            mengamati dampaknya secara langsung pada Q1, Q2, Q3, IQR, dan kesan grafik.
          </p>
        </div>

        <button
          type="button"
          onClick={() => selectPreset(presetId)}
          className="inline-flex items-center gap-2 min-h-[44px] px-4 py-2 rounded-xl bg-white border border-slate-200 text-sm font-semibold text-slate-800 hover:bg-slate-50 cursor-pointer self-start"
        >
          <RotateCcw className="w-4 h-4" />
          <span>Reset Data</span>
        </button>
      </div>

      {/* Live Numeric Readout Strip */}
      <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-3">
        {[
          { label: 'Banyak Data (n)', val: `${stats.n}` },
          { label: 'Kuartil 1 (Q1)', val: formatIdNumber(stats.q1) },
          { label: 'Median (Q2)', val: formatIdNumber(stats.q2) },
          { label: 'Kuartil 3 (Q3)', val: formatIdNumber(stats.q3) },
          { label: 'IQR (Q3 − Q1)', val: formatIdNumber(stats.iqr), highlight: true },
          { label: 'Rata-rata', val: formatIdNumber(stats.mean) },
          {
            label: 'Pencilan',
            val: `${stats.outliers.length}`,
            danger: stats.outliers.length > 0,
          },
        ].map((stat) => (
          <div
            key={stat.label}
            className={`rounded-2xl border p-4 ${
              stat.danger
                ? 'bg-red-50 border-red-200'
                : stat.highlight
                  ? 'bg-[#FFF7ED] border-[#FDBA74]'
                  : 'bg-white border-slate-200'
            }`}
          >
            <p className="text-xs text-slate-600">{stat.label}</p>
            <p
              className={`font-mono text-2xl font-bold tabular-nums mt-1 ${
                stat.danger
                  ? 'text-red-700'
                  : stat.highlight
                    ? 'text-orange-800'
                    : 'text-slate-900'
              }`}
            >
              {stat.val}
            </p>
          </div>
        ))}
      </div>

      {/* Two-zone sandbox layout */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left Visual Stage (8 cols) */}
        <div className="lg:col-span-8 space-y-5">
          {/* Live Interactive 3D Histogram Sculpture */}
          <div className="rounded-3xl bg-white border-2 border-slate-200 p-5 space-y-3 card-3d">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h2 className="text-lg font-bold text-slate-900">
                  Visualisasi 3D Interaktif ({preset.name})
                </h2>
                <p className="text-xs text-slate-600">
                  Grafik 3D otomatis berubah setiap kali kamu menambah, menghapus, atau mengubah
                  lebar kelas data.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setShow3D((prev) => !prev)}
                className="inline-flex items-center gap-1.5 min-h-[38px] px-3.5 py-1.5 rounded-xl bg-[#1D4ED8] text-white text-xs font-bold border border-[#1E3A8A] cursor-pointer btn-3d"
              >
                <Box className="w-4 h-4" />
                <span>{show3D ? 'Sembunyikan 3D' : 'Tampilkan 3D'}</span>
              </button>
            </div>
            {show3D && (
              <StatsScene3D
                values={values}
                domainMin={preset.domainMin}
                domainMax={preset.domainMax}
                binWidth={binWidth}
                heightClassName="h-[300px] sm:h-[340px]"
                autoRotate={false}
                caption={`Lebar kelas ${binWidth} ${preset.unit} · Sentuh & geser untuk memutar`}
              />
            )}
          </div>

          <div className="rounded-3xl bg-white border-2 border-slate-200 p-6 space-y-3 card-3d">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="text-lg font-bold text-slate-900">Box Plot &amp; Pagar Pencilan</h2>
              <span className="font-mono text-xs text-slate-600 tabular-nums">
                Batas aman: {formatIdNumber(stats.lowerFence)} – {formatIdNumber(stats.upperFence)}{' '}
                {preset.unit}
              </span>
            </div>
            <BoxPlotChart
              values={values}
              domainMin={preset.domainMin}
              domainMax={preset.domainMax}
              unit={preset.unit}
              height={175}
            />
          </div>

          <div className="grid grid-cols-1 xl:grid-cols-2 gap-5">
            <div className="rounded-3xl bg-white border-2 border-slate-200 p-5 space-y-2 card-3d">
              <h3 className="text-base font-bold text-slate-900">Dot Plot (Data Individual)</h3>
              <DotPlotChart
                values={values}
                domainMin={preset.domainMin}
                domainMax={preset.domainMax}
                unit={preset.unit}
                height={220}
              />
            </div>

            <div className="rounded-3xl bg-white border-2 border-slate-200 p-5 space-y-2 card-3d">
              <h3 className="text-base font-bold text-slate-900">
                Histogram (Lebar {binWidth}, Y mulai {yMin})
              </h3>
              <HistogramChart
                values={values}
                domainMin={preset.domainMin}
                domainMax={preset.domainMax}
                binWidth={binWidth}
                yMin={yMin}
                unit={preset.unit}
                height={220}
                showTruncatedWarning={yMin > 0}
              />
            </div>
          </div>
        </div>

        {/* Right Control Deck (4 cols) */}
        <div className="lg:col-span-4 space-y-5">
          {/* Dataset preset switcher */}
          <div className="rounded-2xl bg-white border border-slate-200 p-5 space-y-3">
            <h2 className="text-base font-bold text-slate-900">Dataset Eksperimen</h2>
            <div className="space-y-2">
              {LAB_PRESETS.map((p) => (
                <button
                  key={p.id}
                  type="button"
                  onClick={() => selectPreset(p.id)}
                  className={`w-full text-left rounded-xl p-3 border text-sm font-semibold transition-colors cursor-pointer ${
                    presetId === p.id
                      ? 'bg-[#FFF7ED] border-[#EA580C] text-orange-950'
                      : 'bg-slate-50 border-slate-200 text-slate-700 hover:bg-slate-100'
                  }`}
                >
                  {p.name}
                </button>
              ))}
            </div>
          </div>

          {/* Sliders */}
          <div className="rounded-2xl bg-white border border-slate-200 p-5 space-y-5">
            <h2 className="text-base font-bold text-slate-900">Kontrol Skala Histogram</h2>

            <div className="space-y-2">
              <div className="flex items-center justify-between text-sm">
                <label htmlFor="slider-bin" className="font-medium text-slate-700">
                  Lebar Kelas
                </label>
                <span className="font-mono font-bold tabular-nums text-slate-900">
                  {binWidth} {preset.unit}
                </span>
              </div>
              <input
                id="slider-bin"
                type="range"
                min={preset.id === 'baterai' ? 1 : 2}
                max={preset.id === 'baterai' ? 4 : 20}
                step={1}
                value={binWidth}
                onChange={(e) => setBinWidth(Number(e.target.value))}
                className="w-full pid-slider"
              />
            </div>

            <div className="space-y-2">
              <div className="flex items-center justify-between text-sm">
                <label htmlFor="slider-ymin" className="font-medium text-slate-700">
                  Batas Bawah Sumbu Y
                </label>
                <span
                  className={`font-mono font-bold tabular-nums ${
                    yMin > 0 ? 'text-red-700' : 'text-slate-900'
                  }`}
                >
                  {yMin} {yMin > 0 ? '(terpotong)' : '(normal)'}
                </span>
              </div>
              <input
                id="slider-ymin"
                type="range"
                min={0}
                max={5}
                step={1}
                value={yMin}
                onChange={(e) => setYMin(Number(e.target.value))}
                className="w-full pid-slider"
              />
            </div>
          </div>

          {/* Add Data / Outliers */}
          <div className="rounded-2xl bg-[#FFF7ED] border border-[#FDBA74] p-5 space-y-4">
            <h2 className="text-base font-bold text-slate-900">Ubah Nilai &amp; Uji Pencilan</h2>

            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => addValue(lowOutlierVal)}
                className="min-h-[42px] px-3 py-2 rounded-xl bg-white border border-orange-300 text-xs font-semibold text-orange-950 hover:bg-orange-100 cursor-pointer"
              >
                + Pencilan Bawah ({lowOutlierVal})
              </button>
              <button
                type="button"
                onClick={() => addValue(highOutlierVal)}
                className="min-h-[42px] px-3 py-2 rounded-xl bg-white border border-orange-300 text-xs font-semibold text-orange-950 hover:bg-orange-100 cursor-pointer"
              >
                + Pencilan Atas ({highOutlierVal})
              </button>
            </div>

            <form onSubmit={handleManualAdd} className="flex gap-2">
              <input
                type="text"
                inputMode="decimal"
                value={inputVal}
                onChange={(e) => setInputVal(e.target.value)}
                placeholder={`Tambah (${preset.unit})`}
                aria-label="Tambah nilai data baru"
                className="flex-1 min-h-[42px] px-3 rounded-xl bg-white border border-orange-300 text-sm font-mono tabular-nums text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-orange-500"
              />
              <button
                type="submit"
                className="min-h-[42px] px-4 rounded-xl bg-[#C2410C] text-white text-sm font-semibold inline-flex items-center gap-1 hover:bg-[#9A3412] cursor-pointer"
              >
                <Plus className="w-4 h-4" />
                <span>Tambah</span>
              </button>
            </form>
            {inputError && <p className="text-xs text-red-700 font-medium">{inputError}</p>}

            <div className="space-y-1.5">
              <p className="text-xs text-orange-900/80">Klik nilai untuk menghapus (min. 4 data):</p>
              <div className="flex flex-wrap gap-1.5 max-h-36 overflow-y-auto pr-1">
                {values.map((v, idx) => {
                  const isOutlier = v < stats.lowerFence || v > stats.upperFence;
                  return (
                    <button
                      key={`${v}-${idx}`}
                      type="button"
                      onClick={() => removeAt(idx)}
                      disabled={values.length <= 4}
                      title="Hapus nilai ini"
                      className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-lg font-mono text-xs tabular-nums border cursor-pointer disabled:cursor-not-allowed ${
                        isOutlier
                          ? 'bg-red-100 border-red-300 text-red-800 font-semibold'
                          : 'bg-white border-orange-200 text-slate-800 hover:bg-red-50 hover:border-red-300'
                      }`}
                    >
                      <span>{formatIdNumber(v, 1)}</span>
                      <Trash2 className="w-3 h-3 opacity-60" />
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          <button
            type="button"
            onClick={() => onNavigate({ page: 'evaluasi', evaluasiTab: 'latihan' })}
            className="w-full inline-flex items-center justify-center gap-2 min-h-[48px] px-5 py-3 rounded-xl bg-[#7E22CE] text-white text-sm font-semibold hover:bg-[#6B21A8] cursor-pointer"
          >
            <span>Lanjut: Latihan Soal &amp; HOTS</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );
}
