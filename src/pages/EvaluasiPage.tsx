import { useEffect, useState } from 'react';
import {
  Award,
  Building2,
  Calendar,
  CheckCircle2,
  Edit3,
  Eye,
  GraduationCap,
  HelpCircle,
  LogOut,
  Mail,
  RotateCcw,
  Save,
  ShieldAlert,
  UserCheck,
  XCircle,
} from 'lucide-react';
import { HOTS_CASE_STUDIES, QUIZ_QUESTIONS } from '../data/datasets';
import type { DeveloperProfile, EvaluasiTab, UserProfile } from '../types';

interface EvaluasiPageProps {
  activeTab: EvaluasiTab;
  onTabChange: (tab: EvaluasiTab) => void;
  userProfile: UserProfile;
  onResetSession: () => void;
}

const STORAGE_KEY_QUIZ = 'statistika_pid_quiz_v1';
const STORAGE_KEY_REFLECTION = 'statistika_pid_reflection_v1';
const STORAGE_KEY_DEV = 'statistika_pid_developer_v1';

const DEFAULT_DEVELOPER: DeveloperProfile = {
  name: 'EPR Mujahid',
  role: 'Guru Pengampu & Pengembang Media Matematika',
  institution: 'SMA — Kelas X (X-1 s.d. X-4)',
  email: 'epr.mujahid71@gmail.com',
  academicYear: '2026 / 2027',
  notes:
    'Dikembangkan khusus untuk mendukung pembelajaran Statistika visual berbasis 3D yang interaktif, kritis, dan menyenangkan pada layar Papan Interaktif Digital (PID).',
};

interface ReflectionData {
  checks: Record<string, boolean>;
  understood: string;
  stillCurious: string;
}

const REFLECTION_ITEMS = [
  'Saya dapat memilih antara dot plot, histogram, dan box plot sesuai jenis data.',
  'Saya dapat menghitung Q1, Q2, Q3, IQR, dan mendeteksi pencilan.',
  'Saya dapat membaca arah dan kekuatan hubungan pada diagram pencar (termasuk x = t).',
  'Saya dapat mengenali skala sumbu terpotong, bias sampel, dan kekeliruan sebab-akibat.',
];

function TruncatedVsHonestSvg() {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
      <div className="rounded-xl bg-red-50 border border-red-200 p-4 space-y-2">
        <p className="text-xs font-bold text-red-800">Poster Awal · Sumbu Y dari 80%</p>
        <svg viewBox="0 0 220 130" className="w-full h-auto">
          <line x1="36" y1="15" x2="36" y2="105" stroke="#991B1B" strokeWidth="1.5" />
          <line x1="36" y1="105" x2="205" y2="105" stroke="#991B1B" strokeWidth="1.5" />
          {[80, 81, 82, 83, 84].map((v, i) => {
            const y = 105 - i * 20;
            return (
              <g key={v}>
                <line x1="32" y1={y} x2="205" y2={y} stroke="#FECACA" strokeDasharray="3 3" />
                <text x="28" y={y + 4} textAnchor="end" className="fill-red-900 text-[10px] font-mono">
                  {v}%
                </text>
              </g>
            );
          })}
          {/* 81% -> height 20px */}
          <rect x="64" y="85" width="44" height="20" fill="#DC2626" rx="3" />
          <text x="86" y="119" textAnchor="middle" className="fill-slate-800 text-[10px]">
            Sem 1
          </text>
          {/* 84% -> height 80px (4x taller visually!) */}
          <rect x="134" y="25" width="44" height="80" fill="#DC2626" rx="3" />
          <text x="156" y="119" textAnchor="middle" className="fill-slate-800 text-[10px]">
            Sem 2
          </text>
        </svg>
      </div>

      <div className="rounded-xl bg-emerald-50 border border-emerald-200 p-4 space-y-2">
        <p className="text-xs font-bold text-emerald-800">Versi Jujur · Sumbu Y dari 0%</p>
        <svg viewBox="0 0 220 130" className="w-full h-auto">
          <line x1="36" y1="15" x2="36" y2="105" stroke="#065F46" strokeWidth="1.5" />
          <line x1="36" y1="105" x2="205" y2="105" stroke="#065F46" strokeWidth="1.5" />
          {[0, 25, 50, 75, 100].map((v, i) => {
            const y = 105 - i * 20;
            return (
              <g key={v}>
                <line x1="32" y1={y} x2="205" y2={y} stroke="#A7F3D0" strokeDasharray="3 3" />
                <text x="28" y={y + 4} textAnchor="end" className="fill-emerald-900 text-[10px] font-mono">
                  {v}%
                </text>
              </g>
            );
          })}
          {/* 81% */}
          <rect x="64" y={105 - 0.81 * 80} width="44" height={0.81 * 80} fill="#059669" rx="3" />
          <text x="86" y="119" textAnchor="middle" className="fill-slate-800 text-[10px]">
            Sem 1
          </text>
          {/* 84% */}
          <rect x="134" y={105 - 0.84 * 80} width="44" height={0.84 * 80} fill="#059669" rx="3" />
          <text x="156" y="119" textAnchor="middle" className="fill-slate-800 text-[10px]">
            Sem 2
          </text>
        </svg>
      </div>
    </div>
  );
}

function SampleBiasSvg() {
  const early = 23;
  const total = 25;
  return (
    <div className="rounded-xl bg-amber-50 border border-amber-200 p-4 space-y-2">
      <p className="text-xs font-bold text-amber-900">
        Siapa yang Disurvei? (25 siswa pukul 06.15 di gerbang)
      </p>
      <div className="grid grid-cols-10 gap-1.5 pt-1">
        {Array.from({ length: total }).map((_, i) => (
          <div
            key={i}
            className={`h-7 rounded-md flex items-center justify-center font-mono text-[10px] font-bold ${
              i < early ? 'bg-amber-600 text-white' : 'bg-white border border-amber-300 text-amber-900'
            }`}
          >
            {i < early ? 'Setuju' : 'Tdk'}
          </div>
        ))}
      </div>
      <p className="text-xs text-amber-900/90 pt-1">
        23 dari 25 responden awal setuju (92%), tetapi ratusan siswa yang datang setelah pukul
        06.15 tidak terwakili sama sekali.
      </p>
    </div>
  );
}

export function EvaluasiPage({
  activeTab,
  onTabChange,
  userProfile,
  onResetSession,
}: EvaluasiPageProps) {
  const [answers, setAnswers] = useState<Record<string, number>>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY_QUIZ);
      return saved ? JSON.parse(saved) : {};
    } catch {
      return {};
    }
  });

  const [revealedCases, setRevealedCases] = useState<Record<string, boolean>>({});

  const [reflection, setReflection] = useState<ReflectionData>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY_REFLECTION);
      return saved
        ? JSON.parse(saved)
        : { checks: {}, understood: '', stillCurious: '' };
    } catch {
      return { checks: {}, understood: '', stillCurious: '' };
    }
  });

  const [developer, setDeveloper] = useState<DeveloperProfile>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY_DEV);
      return saved ? { ...DEFAULT_DEVELOPER, ...JSON.parse(saved) } : DEFAULT_DEVELOPER;
    } catch {
      return DEFAULT_DEVELOPER;
    }
  });
  const [editingDev, setEditingDev] = useState(false);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY_QUIZ, JSON.stringify(answers));
    } catch {
      // ignore storage quota errors
    }
  }, [answers]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY_REFLECTION, JSON.stringify(reflection));
    } catch {
      // ignore storage quota errors
    }
  }, [reflection]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY_DEV, JSON.stringify(developer));
    } catch {
      // ignore storage quota errors
    }
  }, [developer]);

  const answeredCount = Object.keys(answers).length;
  const correctCount = QUIZ_QUESTIONS.filter((q) => answers[q.id] === q.correctIndex).length;
  const checkedReflectionCount = REFLECTION_ITEMS.filter((i) => reflection.checks[i]).length;

  return (
    <div className="space-y-8 pb-12 animate-panel-in">
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
        <div className="space-y-2 max-w-3xl">
          <p className="text-sm font-medium text-purple-800">
            Bagian 5 dari 5 · Latihan, Literasi Kritis, Refleksi &amp; Penutup
          </p>
          <h1 className="text-3xl sm:text-4xl font-bold tracking-tight text-slate-900">
            5. Evaluasi &amp; Penutup
          </h1>
        </div>

        <div
          className="inline-flex flex-wrap items-center gap-1.5 p-1.5 rounded-2xl bg-white border-2 border-slate-200 self-start card-3d"
          role="tablist"
          aria-label="Bagian Evaluasi"
        >
          {[
            { id: 'latihan' as const, label: 'Latihan Soal' },
            { id: 'hots' as const, label: 'Studi Kasus HOTS' },
            { id: 'refleksi' as const, label: 'Refleksi' },
            { id: 'penutup' as const, label: 'Penutup & Pengembang' },
          ].map((tab) => (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={activeTab === tab.id}
              onClick={() => onTabChange(tab.id)}
              className={`min-h-[42px] px-4 py-2 rounded-xl text-sm font-bold whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                activeTab === tab.id
                  ? 'bg-[#7E22CE] text-white btn-3d'
                  : 'text-slate-700 hover:bg-purple-50'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {/* LATIHAN SOAL */}
      {activeTab === 'latihan' && (
        <section className="space-y-5 animate-panel-in">
          <div className="rounded-2xl bg-[#FAF5FF] border border-[#D8B4FE] p-5 flex flex-wrap items-center justify-between gap-4">
            <div className="text-sm text-purple-950">
              <strong>Progres Latihan:</strong>{' '}
              <span className="font-mono tabular-nums">
                {answeredCount}/{QUIZ_QUESTIONS.length}
              </span>{' '}
              dijawab ·{' '}
              <span className="font-mono tabular-nums font-bold">{correctCount} benar</span>
            </div>
            {answeredCount > 0 && (
              <button
                type="button"
                onClick={() => setAnswers({})}
                className="inline-flex items-center gap-1.5 min-h-[38px] px-3.5 py-1.5 rounded-lg bg-white border border-purple-200 text-xs font-semibold text-purple-900 hover:bg-purple-100 cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Ulangi Latihan</span>
              </button>
            )}
          </div>

          <div className="space-y-5">
            {QUIZ_QUESTIONS.map((q, qIdx) => {
              const chosen = answers[q.id];
              const isAnswered = chosen !== undefined;
              const isCorrect = chosen === q.correctIndex;

              return (
                <article
                  key={q.id}
                  className="rounded-2xl bg-white border border-slate-200 p-6 space-y-4"
                >
                  <div className="space-y-1">
                    <p className="text-xs font-semibold text-purple-700">
                      Soal {qIdx + 1} · {q.topic}
                    </p>
                    <h2 className="text-lg font-bold text-slate-900 leading-snug">{q.prompt}</h2>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                    {q.options.map((opt, optIdx) => {
                      const isPicked = chosen === optIdx;
                      const isRightOpt = q.correctIndex === optIdx;
                      let stateClass =
                        'bg-slate-50 border-slate-200 text-slate-800 hover:bg-slate-100';
                      if (isAnswered) {
                        if (isRightOpt) {
                          stateClass = 'bg-emerald-50 border-emerald-400 text-emerald-950 font-semibold';
                        } else if (isPicked && !isRightOpt) {
                          stateClass = 'bg-red-50 border-red-400 text-red-950';
                        } else {
                          stateClass = 'bg-slate-50 border-slate-200 text-slate-500';
                        }
                      }

                      return (
                        <button
                          key={opt}
                          type="button"
                          onClick={() => setAnswers((prev) => ({ ...prev, [q.id]: optIdx }))}
                          className={`text-left min-h-[50px] px-4 py-3 rounded-xl border text-sm transition-colors cursor-pointer flex items-center gap-3 ${stateClass}`}
                        >
                          <span className="font-mono text-xs font-bold shrink-0">
                            {String.fromCharCode(65 + optIdx)}.
                          </span>
                          <span>{opt}</span>
                        </button>
                      );
                    })}
                  </div>

                  {isAnswered && (
                    <div
                      className={`rounded-xl border p-4 flex items-start gap-3 text-sm leading-relaxed ${
                        isCorrect
                          ? 'bg-emerald-50 border-emerald-200 text-emerald-950'
                          : 'bg-amber-50 border-amber-200 text-amber-950'
                      }`}
                    >
                      {isCorrect ? (
                        <CheckCircle2 className="w-5 h-5 text-emerald-700 shrink-0 mt-0.5" />
                      ) : (
                        <XCircle className="w-5 h-5 text-red-600 shrink-0 mt-0.5" />
                      )}
                      <div>
                        <p className="font-bold">
                          {isCorrect ? 'Jawaban tepat!' : 'Belum tepat — perhatikan pembahasan:'}
                        </p>
                        <p className="mt-0.5">{q.explanation}</p>
                      </div>
                    </div>
                  )}
                </article>
              );
            })}
          </div>
        </section>
      )}

      {/* STUDI KASUS HOTS */}
      {activeTab === 'hots' && (
        <section className="space-y-6 animate-panel-in">
          {HOTS_CASE_STUDIES.map((cs, idx) => {
            const isOpen = !!revealedCases[cs.id];
            return (
              <article
                key={cs.id}
                className="rounded-3xl bg-white border border-slate-200 p-6 sm:p-8 space-y-5"
              >
                <div className="space-y-2">
                  <div className="inline-flex items-center gap-2 text-xs font-semibold text-purple-800">
                    <ShieldAlert className="w-4 h-4" />
                    <span>Studi Kasus HOTS {idx + 1}</span>
                  </div>
                  <h2 className="text-2xl font-bold text-slate-900">{cs.title}</h2>
                  <p className="text-sm sm:text-base text-slate-700 leading-relaxed max-w-[75ch]">
                    {cs.context}
                  </p>
                  <p className="text-sm sm:text-base font-semibold text-slate-900 pt-1">
                    Klaim poster: {cs.claim}
                  </p>
                </div>

                {cs.type === 'truncated-axis' ? <TruncatedVsHonestSvg /> : <SampleBiasSvg />}

                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pt-2 border-t border-slate-100">
                  <p className="text-sm font-semibold text-slate-800 flex items-start gap-2 max-w-2xl">
                    <HelpCircle className="w-4 h-4 text-purple-700 shrink-0 mt-0.5" />
                    <span>{cs.question}</span>
                  </p>

                  <button
                    type="button"
                    onClick={() =>
                      setRevealedCases((prev) => ({ ...prev, [cs.id]: !prev[cs.id] }))
                    }
                    className="inline-flex items-center justify-center gap-2 min-h-[44px] px-5 py-2.5 rounded-xl bg-[#7E22CE] text-white text-sm font-semibold hover:bg-[#6B21A8] whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    <Eye className="w-4 h-4" />
                    <span>{isOpen ? 'Tutup Analisis' : 'Tampilkan Analisis Kritis'}</span>
                  </button>
                </div>

                {isOpen && (
                  <div className="rounded-2xl bg-[#FAF5FF] border border-[#D8B4FE] p-5 space-y-3 animate-panel-in">
                    <ul className="space-y-2 text-sm text-slate-800 list-disc list-inside leading-relaxed">
                      {cs.criticalPoints.map((pt) => (
                        <li key={pt}>{pt}</li>
                      ))}
                    </ul>
                    <p className="text-sm font-semibold text-purple-900 pt-2 border-t border-purple-200">
                      Inti evaluasi: {cs.conclusion}
                    </p>
                  </div>
                )}
              </article>
            );
          })}
        </section>
      )}

      {/* REFLEKSI */}
      {activeTab === 'refleksi' && (
        <section className="rounded-3xl bg-white border border-slate-200 p-6 sm:p-8 space-y-6 animate-panel-in">
          <div className="space-y-1">
            <h2 className="text-2xl font-bold text-slate-900">Refleksi Belajar Pribadi</h2>
            <p className="text-sm text-slate-600">
              Catatan tersimpan otomatis di peramban ini sehingga tidak hilang saat halaman dimuat
              ulang.
            </p>
          </div>

          <div className="space-y-3">
            <p className="text-sm font-bold text-slate-900">Ceklis Pemahaman Mandiri</p>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {REFLECTION_ITEMS.map((item) => {
                const checked = !!reflection.checks[item];
                return (
                  <label
                    key={item}
                    className={`flex items-start gap-3 rounded-xl border p-4 cursor-pointer transition-colors ${
                      checked
                        ? 'bg-[#F0FDFA] border-[#14B8A6] text-teal-950'
                        : 'bg-slate-50 border-slate-200 text-slate-800 hover:bg-slate-100'
                    }`}
                  >
                    <input
                      type="checkbox"
                      checked={checked}
                      onChange={(e) =>
                        setReflection((prev) => ({
                          ...prev,
                          checks: { ...prev.checks, [item]: e.target.checked },
                        }))
                      }
                      className="w-5 h-5 mt-0.5 accent-[#0F766E] shrink-0"
                    />
                    <span className="text-sm leading-relaxed">{item}</span>
                  </label>
                );
              })}
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            <div className="space-y-2">
              <label htmlFor="ref-understood" className="text-sm font-bold text-slate-900">
                Hal paling penting yang saya pahami hari ini
              </label>
              <textarea
                id="ref-understood"
                rows={4}
                value={reflection.understood}
                onChange={(e) =>
                  setReflection((prev) => ({ ...prev, understood: e.target.value }))
                }
                placeholder="Contoh: Ternyata mengubah batas bawah sumbu Y membuat grafik batang tampak jauh lebih dramatis padahal angkanya sama."
                className="w-full rounded-xl border border-slate-300 bg-slate-50 p-3.5 text-sm text-slate-900 placeholder:text-slate-400 focus:bg-white focus:outline-none focus:ring-2 focus:ring-purple-600"
              />
            </div>

            <div className="space-y-2">
              <label htmlFor="ref-curious" className="text-sm font-bold text-slate-900">
                Pertanyaan yang masih ingin saya eksplorasi
              </label>
              <textarea
                id="ref-curious"
                rows={4}
                value={reflection.stillCurious}
                onChange={(e) =>
                  setReflection((prev) => ({ ...prev, stillCurious: e.target.value }))
                }
                placeholder="Contoh: Bagaimana cara menentukan apakah suatu pencilan sebaiknya dibuang atau tetap dipertahankan dalam laporan?"
                className="w-full rounded-xl border border-slate-300 bg-slate-50 p-3.5 text-sm text-slate-900 placeholder:text-slate-400 focus:bg-white focus:outline-none focus:ring-2 focus:ring-purple-600"
              />
            </div>
          </div>
        </section>
      )}

      {/* PENUTUP & DATA PENGEMBANG */}
      {activeTab === 'penutup' && (
        <section className="space-y-6 animate-panel-in">
          {/* Ringkasan Pengguna & Hasil Belajar */}
          <div className="rounded-3xl bg-[#1D4ED8] border-2 border-[#1E3A8A] text-white p-6 sm:p-8 card-3d-strong space-y-6">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
              <div className="space-y-1">
                <div className="inline-flex items-center gap-2 text-xs font-bold text-[#FACC15]">
                  <Award className="w-4 h-4" />
                  <span>Penutup Pembelajaran</span>
                </div>
                <h2 className="text-2xl sm:text-3xl font-bold leading-snug">
                  Terima Kasih, {userProfile.name}!
                </h2>
                <p className="text-sm sm:text-base text-blue-50">
                  Kamu telah menyelesaikan sesi belajar Statistika 3D untuk Kelas{' '}
                  <strong className="text-[#FACC15]">{userProfile.className}</strong>.
                </p>
              </div>

              <button
                type="button"
                onClick={onResetSession}
                className="inline-flex items-center justify-center gap-2 min-h-[48px] px-5 py-3 rounded-xl bg-[#FACC15] border-2 border-[#CA8A04] text-[#0F172A] text-sm font-bold hover:bg-[#EAB308] cursor-pointer btn-3d shrink-0"
              >
                <LogOut className="w-4 h-4" />
                <span>Akhiri Sesi / Ganti Pengguna</span>
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div className="rounded-2xl bg-white text-slate-900 p-4 border-2 border-blue-200">
                <p className="text-xs font-semibold text-slate-600 flex items-center gap-1.5">
                  <UserCheck className="w-4 h-4 text-[#1D4ED8]" />
                  <span>Data Pengguna</span>
                </p>
                <p className="text-lg font-bold mt-1">{userProfile.name}</p>
                <p className="font-mono text-xs text-[#1D4ED8] font-bold">
                  Kelas {userProfile.className} · {userProfile.startedAt}
                </p>
              </div>

              <div className="rounded-2xl bg-white text-slate-900 p-4 border-2 border-blue-200">
                <p className="text-xs font-semibold text-slate-600">Skor Latihan Soal</p>
                <p className="font-mono text-2xl font-bold tabular-nums text-[#7E22CE] mt-1">
                  {correctCount} / {QUIZ_QUESTIONS.length}
                </p>
                <p className="text-xs text-slate-600">{answeredCount} soal telah dijawab</p>
              </div>

              <div className="rounded-2xl bg-white text-slate-900 p-4 border-2 border-blue-200">
                <p className="text-xs font-semibold text-slate-600">Ceklis Refleksi</p>
                <p className="font-mono text-2xl font-bold tabular-nums text-[#0F766E] mt-1">
                  {checkedReflectionCount} / {REFLECTION_ITEMS.length}
                </p>
                <p className="text-xs text-slate-600">Kompetensi telah diceklis</p>
              </div>
            </div>
          </div>

          {/* Data Pengembang */}
          <div className="rounded-3xl bg-white border-2 border-[#7E22CE] p-6 sm:p-8 card-3d space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="space-y-1">
                <p className="text-xs font-bold text-[#7E22CE]">Bagian Akhir Penutup</p>
                <h2 className="text-2xl sm:text-3xl font-bold text-slate-900">
                  Data Pengembang Aplikasi
                </h2>
              </div>

              <button
                type="button"
                onClick={() => setEditingDev((prev) => !prev)}
                className="inline-flex items-center justify-center gap-2 min-h-[44px] px-4 py-2 rounded-xl bg-[#7E22CE] border-2 border-[#581C87] text-white text-sm font-bold hover:bg-[#6B21A8] cursor-pointer btn-3d shrink-0"
              >
                {editingDev ? <Save className="w-4 h-4" /> : <Edit3 className="w-4 h-4" />}
                <span>{editingDev ? 'Selesai Edit' : 'Edit Profil Pengembang'}</span>
              </button>
            </div>

            {!editingDev ? (
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
                <div className="lg:col-span-5 rounded-2xl bg-[#7E22CE] border-2 border-[#581C87] text-white p-6 space-y-4 card-3d">
                  <div className="w-16 h-16 rounded-2xl bg-[#FACC15] text-[#0F172A] flex items-center justify-center font-display text-2xl font-bold shadow-md">
                    {developer.name
                      .split(' ')
                      .filter(Boolean)
                      .slice(0, 2)
                      .map((p) => p[0]?.toUpperCase())
                      .join('') || 'DP'}
                  </div>
                  <div className="space-y-1">
                    <h3 className="text-2xl font-bold leading-snug">{developer.name}</h3>
                    <p className="text-sm text-purple-100 font-medium">{developer.role}</p>
                  </div>
                </div>

                <div className="lg:col-span-7 space-y-4">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div className="rounded-2xl bg-[#FAF5FF] border-2 border-[#E9D5FF] p-4 space-y-1">
                      <p className="text-xs font-bold text-[#6B21A8] flex items-center gap-1.5">
                        <Building2 className="w-4 h-4" />
                        <span>Instansi / Sekolah</span>
                      </p>
                      <p className="text-sm sm:text-base font-bold text-slate-900">
                        {developer.institution}
                      </p>
                    </div>

                    <div className="rounded-2xl bg-[#EFF6FF] border-2 border-[#BFDBFE] p-4 space-y-1">
                      <p className="text-xs font-bold text-[#1E40AF] flex items-center gap-1.5">
                        <Calendar className="w-4 h-4" />
                        <span>Tahun Pelajaran</span>
                      </p>
                      <p className="text-sm sm:text-base font-bold text-slate-900 font-mono">
                        {developer.academicYear}
                      </p>
                    </div>

                    <div className="rounded-2xl bg-[#F0FDFA] border-2 border-[#99F6E4] p-4 space-y-1 sm:col-span-2">
                      <p className="text-xs font-bold text-[#115E59] flex items-center gap-1.5">
                        <Mail className="w-4 h-4" />
                        <span>Email Kontak Pengembang</span>
                      </p>
                      <p className="text-sm sm:text-base font-bold text-slate-900 font-mono break-all">
                        {developer.email}
                      </p>
                    </div>
                  </div>

                  <div className="rounded-2xl bg-[#FEFCE8] border-2 border-[#FDE047] p-4 space-y-1">
                    <p className="text-xs font-bold text-[#854D0E] flex items-center gap-1.5">
                      <GraduationCap className="w-4 h-4" />
                      <span>Catatan Penutup</span>
                    </p>
                    <p className="text-sm text-slate-800 leading-relaxed">{developer.notes}</p>
                  </div>
                </div>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <label className="space-y-1.5">
                  <span className="text-xs font-bold text-slate-700">Nama Pengembang</span>
                  <input
                    type="text"
                    value={developer.name}
                    onChange={(e) => setDeveloper((p) => ({ ...p, name: e.target.value }))}
                    className="w-full min-h-[44px] px-3.5 rounded-xl border-2 border-slate-300 text-sm font-semibold focus:border-[#7E22CE] focus:outline-none"
                  />
                </label>
                <label className="space-y-1.5">
                  <span className="text-xs font-bold text-slate-700">Jabatan / Peran</span>
                  <input
                    type="text"
                    value={developer.role}
                    onChange={(e) => setDeveloper((p) => ({ ...p, role: e.target.value }))}
                    className="w-full min-h-[44px] px-3.5 rounded-xl border-2 border-slate-300 text-sm font-semibold focus:border-[#7E22CE] focus:outline-none"
                  />
                </label>
                <label className="space-y-1.5">
                  <span className="text-xs font-bold text-slate-700">Instansi / Sekolah</span>
                  <input
                    type="text"
                    value={developer.institution}
                    onChange={(e) => setDeveloper((p) => ({ ...p, institution: e.target.value }))}
                    className="w-full min-h-[44px] px-3.5 rounded-xl border-2 border-slate-300 text-sm font-semibold focus:border-[#7E22CE] focus:outline-none"
                  />
                </label>
                <label className="space-y-1.5">
                  <span className="text-xs font-bold text-slate-700">Tahun Pelajaran</span>
                  <input
                    type="text"
                    value={developer.academicYear}
                    onChange={(e) =>
                      setDeveloper((p) => ({ ...p, academicYear: e.target.value }))
                    }
                    className="w-full min-h-[44px] px-3.5 rounded-xl border-2 border-slate-300 text-sm font-mono focus:border-[#7E22CE] focus:outline-none"
                  />
                </label>
                <label className="space-y-1.5 md:col-span-2">
                  <span className="text-xs font-bold text-slate-700">Email Kontak</span>
                  <input
                    type="email"
                    value={developer.email}
                    onChange={(e) => setDeveloper((p) => ({ ...p, email: e.target.value }))}
                    className="w-full min-h-[44px] px-3.5 rounded-xl border-2 border-slate-300 text-sm font-mono focus:border-[#7E22CE] focus:outline-none"
                  />
                </label>
                <label className="space-y-1.5 md:col-span-2">
                  <span className="text-xs font-bold text-slate-700">Catatan Penutup</span>
                  <textarea
                    rows={3}
                    value={developer.notes}
                    onChange={(e) => setDeveloper((p) => ({ ...p, notes: e.target.value }))}
                    className="w-full px-3.5 py-2.5 rounded-xl border-2 border-slate-300 text-sm focus:border-[#7E22CE] focus:outline-none"
                  />
                </label>
              </div>
            )}
          </div>
        </section>
      )}
    </div>
  );
}
