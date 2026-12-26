import { useState } from 'react';
import { Lock, Maximize2, Menu, Minimize2, UserCheck, X } from 'lucide-react';
import { EvaluasiPage } from './pages/EvaluasiPage';
import { LabPage } from './pages/LabPage';
import { MateriPage } from './pages/MateriPage';
import { PendahuluanPage } from './pages/PendahuluanPage';
import { SampulPage } from './pages/SampulPage';
import type {
  EvaluasiTab,
  MateriTab,
  NavigateOptions,
  PageId,
  UserProfile,
} from './types';

const STORAGE_KEY_USER = 'statistika_pid_user_v1';

const NAV_ITEMS: {
  id: PageId;
  label: string;
  inactiveClass: string;
  activeClass: string;
}[] = [
  {
    id: 'sampul',
    label: '1. Sampul',
    inactiveClass:
      'bg-[#4338CA] text-white border-[#312E81] hover:bg-[#3730A3]',
    activeClass:
      'bg-[#312E81] text-white border-[#1E1B4B] ring-2 ring-[#4338CA] ring-offset-2',
  },
  {
    id: 'pendahuluan',
    label: '2. Pendahuluan',
    inactiveClass:
      'bg-[#1D4ED8] text-white border-[#1E3A8A] hover:bg-[#1E40AF]',
    activeClass:
      'bg-[#1E3A8A] text-white border-[#172554] ring-2 ring-[#1D4ED8] ring-offset-2',
  },
  {
    id: 'materi',
    label: '3. Materi',
    inactiveClass:
      'bg-[#0F766E] text-white border-[#115E59] hover:bg-[#115E59]',
    activeClass:
      'bg-[#115E59] text-white border-[#042F2E] ring-2 ring-[#0F766E] ring-offset-2',
  },
  {
    id: 'lab',
    label: '4. Lab Data',
    inactiveClass:
      'bg-[#C2410C] text-white border-[#9A3412] hover:bg-[#9A3412]',
    activeClass:
      'bg-[#9A3412] text-white border-[#431407] ring-2 ring-[#EA580C] ring-offset-2',
  },
  {
    id: 'evaluasi',
    label: '5. Evaluasi',
    inactiveClass:
      'bg-[#7E22CE] text-white border-[#6B21A8] hover:bg-[#6B21A8]',
    activeClass:
      'bg-[#581C87] text-white border-[#3B0764] ring-2 ring-[#9333EA] ring-offset-2',
  },
];

function loadStoredUser(): UserProfile | null {
  try {
    const raw = localStorage.getItem(STORAGE_KEY_USER);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<UserProfile>;
    if (
      parsed &&
      typeof parsed.name === 'string' &&
      parsed.name.trim().length >= 2 &&
      ['X-1', 'X-2', 'X-3', 'X-4'].includes(String(parsed.className))
    ) {
      return parsed as UserProfile;
    }
    return null;
  } catch {
    return null;
  }
}

export default function App() {
  const [userProfile, setUserProfile] = useState<UserProfile | null>(() => loadStoredUser());
  const [activePage, setActivePage] = useState<PageId>('sampul');
  const [materiTab, setMateriTab] = useState<MateriTab>('simbol');
  const [evaluasiTab, setEvaluasiTab] = useState<EvaluasiTab>('latihan');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);

  const isUnlocked = userProfile !== null;

  const handleStartSession = (profile: UserProfile) => {
    setUserProfile(profile);
    try {
      localStorage.setItem(STORAGE_KEY_USER, JSON.stringify(profile));
    } catch {
      // ignore storage errors
    }
    setActivePage('pendahuluan');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleResetSession = () => {
    setUserProfile(null);
    try {
      localStorage.removeItem(STORAGE_KEY_USER);
    } catch {
      // ignore storage errors
    }
    setActivePage('sampul');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleNavigate = (options: NavigateOptions) => {
    if (!isUnlocked && options.page !== 'sampul') {
      setActivePage('sampul');
      setMobileMenuOpen(false);
      window.scrollTo({ top: 0, behavior: 'smooth' });
      window.setTimeout(() => document.getElementById('user-name')?.focus(), 120);
      return;
    }
    setActivePage(options.page);
    if (options.materiTab) {
      setMateriTab(options.materiTab);
    }
    if (options.evaluasiTab) {
      setEvaluasiTab(options.evaluasiTab);
    }
    setMobileMenuOpen(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleToggleFullscreen = async () => {
    try {
      if (!document.fullscreenElement) {
        await document.documentElement.requestFullscreen();
        setIsFullscreen(true);
      } else {
        await document.exitFullscreen();
        setIsFullscreen(false);
      }
    } catch {
      setIsFullscreen((prev) => !prev);
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#F1F5F9] text-[#0F172A]">
      {/* Clean 3-Zone Top Bar */}
      <header className="sticky top-0 z-30 bg-white border-b-2 border-slate-200 shadow-xs">
        <div
          className={`mx-auto px-4 sm:px-6 lg:px-8 h-18 flex items-center justify-between gap-4 lg:gap-8 ${
            isFullscreen ? 'max-w-[1600px]' : 'max-w-[1320px]'
          }`}
        >
          {/* Zone 1: Single text element wordmark */}
          <button
            type="button"
            onClick={() => handleNavigate({ page: 'sampul' })}
            className="text-lg sm:text-xl font-bold tracking-tight text-slate-900 whitespace-nowrap shrink-0 cursor-pointer font-display"
          >
            Statistika 3D
          </button>

          {/* Zone 2: 5 bold 3D color-block navigation buttons (always vivid!) */}
          <nav
            className="hidden md:flex items-center gap-2 lg:gap-2.5"
            aria-label="Navigasi Modul"
          >
            {NAV_ITEMS.map((item) => {
              const isActive = activePage === item.id;
              const locked = !isUnlocked && item.id !== 'sampul';
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleNavigate({ page: item.id })}
                  title={
                    locked
                      ? 'Isi nama dan kelas X (1–4) di Sampul terlebih dahulu'
                      : item.label
                  }
                  className={`min-h-[42px] px-3.5 lg:px-4 py-2 rounded-xl border-2 text-xs lg:text-sm font-bold whitespace-nowrap shrink-0 inline-flex items-center gap-1.5 cursor-pointer btn-3d ${
                    isActive ? item.activeClass : item.inactiveClass
                  }`}
                >
                  {locked && <Lock className="w-3.5 h-3.5 shrink-0 opacity-90" />}
                  <span>{item.label}</span>
                </button>
              );
            })}
          </nav>

          {/* Zone 3: 1 primary action */}
          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={handleToggleFullscreen}
              className="hidden sm:inline-flex items-center gap-2 min-h-[42px] px-4 py-2 rounded-xl bg-slate-900 border-2 border-slate-950 text-white text-xs sm:text-sm font-bold hover:bg-slate-800 whitespace-nowrap shrink-0 cursor-pointer btn-3d"
            >
              {isFullscreen ? (
                <Minimize2 className="w-4 h-4 shrink-0" />
              ) : (
                <Maximize2 className="w-4 h-4 shrink-0" />
              )}
              <span>{isFullscreen ? 'Keluar Fokus' : 'Mode PID'}</span>
            </button>

            <button
              type="button"
              onClick={() => setMobileMenuOpen((prev) => !prev)}
              aria-label="Buka menu navigasi"
              className="md:hidden inline-flex items-center justify-center w-10 h-10 rounded-lg border-2 border-slate-300 text-slate-700 hover:bg-slate-100 cursor-pointer"
            >
              {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>

        {/* Mobile navigation drawer */}
        {mobileMenuOpen && (
          <nav
            className="md:hidden border-t border-slate-200 bg-white px-4 py-3 grid grid-cols-1 gap-2"
            aria-label="Navigasi Mobile"
          >
            {NAV_ITEMS.map((item) => {
              const isActive = activePage === item.id;
              const locked = !isUnlocked && item.id !== 'sampul';
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleNavigate({ page: item.id })}
                  className={`w-full text-left min-h-[46px] px-4 py-3 rounded-xl border-2 text-sm font-bold inline-flex items-center gap-2 cursor-pointer btn-3d ${
                    isActive ? item.activeClass : item.inactiveClass
                  }`}
                >
                  {locked && <Lock className="w-4 h-4 shrink-0 opacity-90" />}
                  <span>{item.label}</span>
                </button>
              );
            })}
          </nav>
        )}
      </header>

      {/* Active User Info Strip (shown once logged in on pages 2–5) */}
      {isUnlocked && activePage !== 'sampul' && (
        <div className="bg-[#0F172A] text-white border-b border-slate-800">
          <div
            className={`mx-auto px-4 sm:px-6 lg:px-8 py-2 flex flex-wrap items-center justify-between gap-3 text-xs sm:text-sm ${
              isFullscreen ? 'max-w-[1600px]' : 'max-w-[1320px]'
            }`}
          >
            <div className="flex flex-wrap items-center gap-2.5">
              <UserCheck className="w-4 h-4 text-[#FACC15] shrink-0" />
              <span className="font-bold text-white">{userProfile.name}</span>
              <span aria-hidden="true" className="text-slate-500">
                ·
              </span>
              <span className="font-mono text-[#FACC15] font-semibold">
                Kelas {userProfile.className}
              </span>
              <span aria-hidden="true" className="text-slate-500 hidden sm:inline">
                ·
              </span>
              <span className="text-slate-300 hidden sm:inline">{userProfile.startedAt}</span>
            </div>

            <button
              type="button"
              onClick={() => handleNavigate({ page: 'sampul' })}
              className="text-xs font-semibold text-blue-300 hover:text-white underline underline-offset-2 cursor-pointer"
            >
              Ganti Pengguna
            </button>
          </div>
        </div>
      )}

      {/* Main Content Container */}
      <main
        className={`flex-1 w-full mx-auto px-4 sm:px-6 lg:px-8 pt-7 sm:pt-9 ${
          isFullscreen ? 'max-w-[1600px]' : 'max-w-[1320px]'
        }`}
      >
        {activePage === 'sampul' && (
          <SampulPage
            userProfile={userProfile}
            onStartSession={handleStartSession}
            onResetSession={handleResetSession}
            onNavigate={handleNavigate}
          />
        )}
        {activePage === 'pendahuluan' && isUnlocked && (
          <PendahuluanPage onNavigate={handleNavigate} />
        )}
        {activePage === 'materi' && isUnlocked && (
          <MateriPage
            activeTab={materiTab}
            onTabChange={setMateriTab}
            onNavigate={handleNavigate}
          />
        )}
        {activePage === 'lab' && isUnlocked && <LabPage onNavigate={handleNavigate} />}
        {activePage === 'evaluasi' && isUnlocked && (
          <EvaluasiPage
            activeTab={evaluasiTab}
            onTabChange={setEvaluasiTab}
            userProfile={userProfile}
            onResetSession={handleResetSession}
          />
        )}
      </main>

      {/* Quiet Footer with link to Developer Info */}
      <footer className="border-t-2 border-slate-200 bg-white mt-auto">
        <div
          className={`mx-auto px-4 sm:px-6 lg:px-8 py-5 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-slate-600 ${
            isFullscreen ? 'max-w-[1600px]' : 'max-w-[1320px]'
          }`}
        >
          <span>Statistika 3D · Matematika Kelas X (X-1 s.d. X-4)</span>
          <div className="flex items-center gap-4">
            <span>Media Pembelajaran Papan Interaktif Digital (PID)</span>
            {isUnlocked && (
              <button
                type="button"
                onClick={() => handleNavigate({ page: 'evaluasi', evaluasiTab: 'penutup' })}
                className="font-bold text-[#7E22CE] hover:underline underline-offset-2 cursor-pointer"
              >
                Penutup &amp; Pengembang
              </button>
            )}
          </div>
        </div>
      </footer>
    </div>
  );
}
