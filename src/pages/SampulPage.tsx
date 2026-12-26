import { useState } from 'react';
import {
  ArrowRight,
  CheckCircle2,
  Lock,
  LogOut,
  User,
  Users,
} from 'lucide-react';
import { StatsScene3D } from '../components/three/StatsScene3D';
import { HOOK_DATASET } from '../data/datasets';
import type { ClassOption, NavigateOptions, UserProfile } from '../types';

interface SampulPageProps {
  userProfile: UserProfile | null;
  onStartSession: (profile: UserProfile) => void;
  onResetSession: () => void;
  onNavigate: (options: NavigateOptions) => void;
}

const CLASS_OPTIONS: {
  id: ClassOption;
  inactiveClass: string;
  activeClass: string;
}[] = [
  {
    id: 'X-1',
    inactiveClass: 'bg-[#1D4ED8] text-white border-[#1E3A8A] hover:bg-[#1E40AF]',
    activeClass: 'bg-[#1E3A8A] text-[#FACC15] border-[#0F172A] ring-2 ring-[#1D4ED8] ring-offset-2',
  },
  {
    id: 'X-2',
    inactiveClass: 'bg-[#0F766E] text-white border-[#115E59] hover:bg-[#115E59]',
    activeClass: 'bg-[#115E59] text-[#FACC15] border-[#042F2E] ring-2 ring-[#0F766E] ring-offset-2',
  },
  {
    id: 'X-3',
    inactiveClass: 'bg-[#C2410C] text-white border-[#9A3412] hover:bg-[#9A3412]',
    activeClass: 'bg-[#9A3412] text-[#FACC15] border-[#431407] ring-2 ring-[#EA580C] ring-offset-2',
  },
  {
    id: 'X-4',
    inactiveClass: 'bg-[#7E22CE] text-white border-[#581C87] hover:bg-[#6B21A8]',
    activeClass: 'bg-[#581C87] text-[#FACC15] border-[#3B0764] ring-2 ring-[#9333EA] ring-offset-2',
  },
];

const CHAPTERS: {
  num: string;
  title: string;
  desc: string;
  dest: NavigateOptions;
  cardClass: string;
  badgeClass: string;
  descClass: string;
}[] = [
  {
    num: '02',
    title: 'Pendahuluan',
    desc: 'Pemantik masalah visual, 4 tujuan pembelajaran, dan peta jalan belajar.',
    dest: { page: 'pendahuluan' },
    cardClass:
      'bg-[#1D4ED8] border-[#1E3A8A] text-white hover:bg-[#1E40AF]',
    badgeClass: 'bg-white text-[#1D4ED8]',
    descClass: 'text-blue-50',
  },
  {
    num: '03',
    title: 'Uraian Materi',
    desc: 'Legenda simbol, perbandingan dot plot/histogram/box plot, serta diagram pencar.',
    dest: { page: 'materi', materiTab: 'simbol' },
    cardClass:
      'bg-[#0F766E] border-[#115E59] text-white hover:bg-[#115E59]',
    badgeClass: 'bg-white text-[#0F766E]',
    descClass: 'text-teal-50',
  },
  {
    num: '04',
    title: 'Lab Interaktif 3D',
    desc: 'Ubah nilai data, geser lebar kelas & batas sumbu Y, putar grafik 3D langsung.',
    dest: { page: 'lab' },
    cardClass:
      'bg-[#C2410C] border-[#9A3412] text-white hover:bg-[#9A3412]',
    badgeClass: 'bg-white text-[#C2410C]',
    descClass: 'text-orange-50',
  },
  {
    num: '05',
    title: 'Evaluasi & Penutup',
    desc: 'Latihan soal, studi kasus HOTS, refleksi, dan profil pengembang.',
    dest: { page: 'evaluasi', evaluasiTab: 'latihan' },
    cardClass:
      'bg-[#7E22CE] border-[#581C87] text-white hover:bg-[#6B21A8]',
    badgeClass: 'bg-white text-[#7E22CE]',
    descClass: 'text-purple-50',
  },
];

export function SampulPage({
  userProfile,
  onStartSession,
  onResetSession,
  onNavigate,
}: SampulPageProps) {
  const [nameInput, setNameInput] = useState(userProfile?.name ?? '');
  const [selectedClass, setSelectedClass] = useState<ClassOption | null>(
    userProfile?.className ?? null
  );
  const [error, setError] = useState('');

  const isUnlocked = userProfile !== null;
  const canSubmit = nameInput.trim().length >= 2 && selectedClass !== null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = nameInput.trim();
    if (trimmed.length < 2) {
      setError('Mohon masukkan nama pengguna minimal 2 huruf.');
      return;
    }
    if (!selectedClass) {
      setError('Mohon pilih salah satu kelas (X-1 sampai X-4).');
      return;
    }
    setError('');
    const startedAt = new Date().toLocaleString('id-ID', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
    onStartSession({
      name: trimmed,
      className: selectedClass,
      startedAt,
    });
  };

  return (
    <div className="space-y-9 pb-12 animate-panel-in">
      {/* Main 3D Hero Stage + User Gate */}
      <section className="rounded-3xl bg-white border-2 border-slate-200 p-6 sm:p-8 lg:p-10 card-3d">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          {/* Left Column: Title + Gated User Profile Form */}
          <div className="lg:col-span-5 space-y-6">
            <div className="space-y-2.5">
              <p className="text-xs sm:text-sm font-bold text-[#1D4ED8]">
                Matematika Kelas X · Media Pembelajaran 3D Interaktif (PID)
              </p>
              <h1 className="text-3xl sm:text-4xl lg:text-[2.6rem] font-bold tracking-tight text-slate-900 leading-[1.1] text-balance">
                Membaca Data secara Kritis &amp; Visual 3D
              </h1>
              <p className="text-sm sm:text-base text-slate-600 leading-relaxed">
                Lengkapi <strong>Nama Pengguna</strong> dan pilih <strong>Kelas X (1–4)</strong>{' '}
                untuk membuka seluruh materi, Lab 3D, latihan, dan evaluasi.
              </p>
            </div>

            {!isUnlocked ? (
              <form
                onSubmit={handleSubmit}
                className="rounded-2xl bg-[#EEF2FF] border-2 border-[#4338CA] p-5 space-y-4 card-3d"
              >
                <div className="space-y-1.5">
                  <label
                    htmlFor="user-name"
                    className="flex items-center gap-2 text-sm font-bold text-[#1E1B4B]"
                  >
                    <User className="w-4 h-4 text-[#4338CA]" />
                    <span>Nama Pengguna / Siswa</span>
                  </label>
                  <input
                    id="user-name"
                    type="text"
                    value={nameInput}
                    onChange={(e) => {
                      setNameInput(e.target.value);
                      if (error) setError('');
                    }}
                    placeholder="Contoh: Nadia Pratama"
                    className="w-full min-h-[48px] px-4 rounded-xl bg-white border-2 border-[#A5B4FC] text-base font-semibold text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-[#4338CA] focus:ring-2 focus:ring-indigo-300"
                  />
                </div>

                <div className="space-y-2">
                  <p className="flex items-center gap-2 text-sm font-bold text-[#1E1B4B]">
                    <Users className="w-4 h-4 text-[#4338CA]" />
                    <span>Pilih Kelas X (1–4)</span>
                  </p>
                  <div className="grid grid-cols-4 gap-2.5">
                    {CLASS_OPTIONS.map((cls) => {
                      const active = selectedClass === cls.id;
                      return (
                        <button
                          key={cls.id}
                          type="button"
                          onClick={() => {
                            setSelectedClass(cls.id);
                            if (error) setError('');
                          }}
                          className={`min-h-[48px] rounded-xl border-2 font-mono text-sm sm:text-base font-bold cursor-pointer btn-3d ${
                            active ? cls.activeClass : cls.inactiveClass
                          }`}
                        >
                          {cls.id}
                        </button>
                      );
                    })}
                  </div>
                </div>

                {error && (
                  <p className="text-xs sm:text-sm font-semibold text-red-700 bg-red-50 border border-red-200 rounded-lg px-3 py-2">
                    {error}
                  </p>
                )}

                <button
                  type="submit"
                  className={`w-full min-h-[54px] px-6 py-3.5 rounded-xl border-2 text-base font-bold inline-flex items-center justify-center gap-2 cursor-pointer btn-3d ${
                    canSubmit
                      ? 'bg-[#1D4ED8] border-[#1E3A8A] text-white hover:bg-[#1E40AF]'
                      : 'bg-[#FACC15] border-[#CA8A04] text-[#0F172A] hover:bg-[#EAB308]'
                  }`}
                >
                  {canSubmit ? (
                    <>
                      <span>Mulai Aplikasi</span>
                      <ArrowRight className="w-5 h-5" />
                    </>
                  ) : (
                    <>
                      <Lock className="w-4 h-4" />
                      <span>Isi Nama &amp; Kelas Dahulu</span>
                    </>
                  )}
                </button>
              </form>
            ) : (
              <div className="rounded-2xl bg-[#0F766E] border-2 border-[#115E59] text-white p-5 space-y-4 card-3d-strong">
                <div className="flex items-start justify-between gap-3">
                  <div className="space-y-1">
                    <div className="flex items-center gap-1.5 text-xs font-bold text-teal-100">
                      <CheckCircle2 className="w-4 h-4 text-[#FACC15]" />
                      <span>Data Pengguna Aktif · Aplikasi Terbuka</span>
                    </div>
                    <h2 className="text-2xl font-bold leading-tight">{userProfile.name}</h2>
                    <p className="font-mono text-sm text-teal-50">
                      Kelas <strong className="text-[#FACC15]">{userProfile.className}</strong> ·
                      Mulai {userProfile.startedAt}
                    </p>
                  </div>
                </div>

                <div className="flex flex-wrap gap-3 pt-1">
                  <button
                    type="button"
                    onClick={() => onNavigate({ page: 'pendahuluan' })}
                    className="flex-1 min-h-[48px] px-5 py-3 rounded-xl bg-[#FACC15] border-2 border-[#CA8A04] text-[#0F172A] text-sm sm:text-base font-bold inline-flex items-center justify-center gap-2 hover:bg-[#EAB308] cursor-pointer btn-3d"
                  >
                    <span>Masuk 2. Pendahuluan</span>
                    <ArrowRight className="w-4 h-4" />
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      setNameInput(userProfile.name);
                      setSelectedClass(userProfile.className);
                      onResetSession();
                    }}
                    className="min-h-[48px] px-4 py-3 rounded-xl bg-[#042F2E] border-2 border-[#022C22] text-white text-sm font-bold inline-flex items-center justify-center gap-1.5 hover:bg-slate-900 cursor-pointer btn-3d"
                  >
                    <LogOut className="w-4 h-4" />
                    <span>Ganti</span>
                  </button>
                </div>
              </div>
            )}
          </div>

          {/* Right Column: Live Interactive 3D Three.js Statistics Sculpture */}
          <div className="lg:col-span-7">
            <StatsScene3D
              values={HOOK_DATASET.values}
              domainMin={HOOK_DATASET.domainMin}
              domainMax={HOOK_DATASET.domainMax}
              binWidth={10}
              heightClassName="h-[340px] sm:h-[420px] lg:h-[460px]"
              autoRotate={true}
              caption="Model 3D Sebaran Skor Ujian Kelas X · Sentuh & geser untuk memutar"
            />
          </div>
        </div>
      </section>

      {/* 4 Bold 3D Chapter Cards */}
      <section className="space-y-3">
        <div className="flex items-center justify-between gap-2">
          <h2 className="text-lg font-bold text-slate-900">Peta Bab Pembelajaran</h2>
          {!isUnlocked && (
            <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-600">
              <Lock className="w-3.5 h-3.5" />
              <span>Terkunci hingga data pengguna diisi</span>
            </span>
          )}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {CHAPTERS.map((ch) => (
            <button
              key={ch.num}
              type="button"
              onClick={() => {
                if (!isUnlocked) {
                  setError('Silakan lengkapi Nama Pengguna dan pilih Kelas X (1–4) terlebih dahulu.');
                  document.getElementById('user-name')?.focus();
                  return;
                }
                onNavigate(ch.dest);
              }}
              className={`text-left rounded-2xl border-2 p-6 space-y-3 cursor-pointer btn-3d ${ch.cardClass}`}
            >
              <div className="flex items-center justify-between">
                <span
                  className={`inline-flex items-center justify-center w-9 h-9 rounded-xl font-mono text-sm font-bold tabular-nums ${ch.badgeClass}`}
                >
                  {ch.num}
                </span>
                {!isUnlocked && <Lock className="w-4 h-4 text-white/90" />}
              </div>
              <h3 className="text-xl font-bold text-white">{ch.title}</h3>
              <p className={`text-sm leading-relaxed ${ch.descClass}`}>{ch.desc}</p>
            </button>
          ))}
        </div>
      </section>
    </div>
  );
}
