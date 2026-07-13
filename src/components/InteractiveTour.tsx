import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  X, 
  ChevronLeft, 
  ChevronRight, 
  Sparkles, 
  HelpCircle, 
  CheckCircle2, 
  Navigation,
  ExternalLink,
  Zap,
  MousePointerClick
} from 'lucide-react';

export interface TourStep {
  target: string;
  title: string;
  description: string;
  position: 'top' | 'bottom' | 'left' | 'right' | 'center';
  actionHint?: string;
  highlightCategory?: string;
}

interface InteractiveTourProps {
  isOpen: boolean;
  onClose: () => void;
  onStepChange?: (stepIndex: number, currentStep: TourStep) => void;
  onTabNavigate?: (tabName: string) => void;
  isAdminMode?: boolean;
}

export default function InteractiveTour({ 
  isOpen, 
  onClose, 
  onStepChange, 
  onTabNavigate,
  isAdminMode = false
}: InteractiveTourProps) {
  const [currentStepIndex, setCurrentStepIndex] = useState(0);
  const [windowSize, setWindowSize] = useState({ width: window.innerWidth, height: window.innerHeight });
  const [spotlight, setSpotlight] = useState<{ x: number; y: number; w: number; h: number; active: boolean }>({
    x: 0,
    y: 0,
    w: 0,
    h: 0,
    active: false
  });
  
  const [cardPosition, setCardPosition] = useState<React.CSSProperties>({
    position: 'fixed',
    top: '50%',
    left: '50%',
    transform: 'translate(-50%, -50%)',
    zIndex: 99999
  });

  const [activeStepTab, setActiveStepTab] = useState<string>('home');

  // List of tour steps mapping to elements on the public SATRIA UI
  const steps: TourStep[] = [
    {
      target: '#tour-brand-logo',
      title: 'Selamat Datang di SATRIA',
      description: 'Sistem Administrasi Terpadu Regulasi & Informasi Adjudikasi Rutan Kelas I Surakarta. Ini adalah pintu gerbang layanan konsultasi & bantuan hukum gratis secara digital.',
      position: 'bottom',
      highlightCategory: 'Home',
      actionHint: 'Klik ikon logo kapan saja untuk kembali ke halaman utama.'
    },
    {
      target: '#tour-tab-layanan',
      title: 'Layanan Pengajuan (Bakulan Gratis)',
      description: 'Menu untuk mendaftarkan permohonan bantuan hukum gratis (pro bono). Pengguna dapat mengisi data dan mengunggah berkas kasus hukum (Pidana, Perdata, Anak, Narkotika, KDRT).',
      position: 'bottom',
      highlightCategory: 'Layanan',
      actionHint: 'Tab navigasi utama untuk Warga Binaan Pemasyarakatan & keluarga.'
    },
    {
      target: '#tour-tab-track',
      title: 'SATRIA Track — Pelacakan Cepat',
      description: 'Di sini Anda dapat mencari nomor register berkas permohonan secara mandiri untuk memantau status verifikasi, penunjukan pengacara LBH, hingga progres siding/mediasi.',
      position: 'bottom',
      highlightCategory: 'Pelacakan',
      actionHint: 'Gunakan nomor berkas Anda untuk memeriksa perkembangan perkara.'
    },
    {
      target: '#tour-tab-transparansi',
      title: 'Transparansi Real-time & IKM',
      description: 'Indeks Kepuasan Masyarakat (IKM) diringkas secara visual di bagian ini. Ini adalah bukti komitmen akuntabilitas pelayanan hukum berintegritas di Rutan Surakarta.',
      position: 'bottom',
      highlightCategory: 'Transparansi',
      actionHint: 'Akses statistik kepuasan dan rekapitulasi perkara LBH.'
    },
    {
      target: '#tour-tab-info',
      title: 'Informasi & SOP Layanan',
      description: 'Dropdown menu berisi Buku Panduan SOP legalitas, daftar Lembaga Bantuan Hukum mitra, serta regulasi hukum yang disajikan transparan dan mudah dipahami.',
      position: 'bottom',
      highlightCategory: 'Informasi',
      actionHint: 'Arahkan kursor Anda ke sini untuk melihat SOP & Dasar Hukum.'
    },
    {
      target: '#tour-clock',
      title: 'Sistem Sinkron Waktu UTC-SLA',
      description: 'Indikator jam digital tersinkronisasi untuk memantau Service Level Agreement (SLA) demi menjamin permohonan bantuan hukum diverifikasi tepat waktu tanpa penundaan.',
      position: 'bottom',
      highlightCategory: 'Penjamin Mutu',
      actionHint: 'Dilengkapi alarm visual jika verifikasi berkas mendekati batas waktu.'
    },
    {
      target: '#tour-theme-toggle',
      title: 'Pengaturan Kenyamanan Visual',
      description: 'Ubah tema tampilan SATRIA antara Mode Gelap (Dark Mode) untuk melindungi mata di lingkungan redup, dan Mode Terang (Light Mode) kapan saja dengan satu klik.',
      position: 'bottom',
      highlightCategory: 'Visual',
      actionHint: 'Mendukung mode eye-comfort bawaan rutan.'
    },
    {
      target: '#tour-admin-btn',
      title: 'Verifikasi Hak Akses Staf / Petugas',
      description: 'Gerbang masuk otorisasi bagi Petugas Rutan & Advokat LBH untuk menelaah dokumen, menerbitkan tanda terima, mengunggah disposisi, dan memperbarui jadwal perkara.',
      position: 'bottom',
      highlightCategory: 'Otorisasi',
      actionHint: 'Memerlukan PIN Kemanan Otorisasi admin.'
    }
  ];

  const currentStep = steps[currentStepIndex];

  // Monitor window resize
  useEffect(() => {
    const handleResize = () => {
      setWindowSize({ width: window.innerWidth, height: window.innerHeight });
    };
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  // Sync tab navigation as the tour step progresses to keep targets visible on screen!
  useEffect(() => {
    if (!isOpen) return;

    // Detect which tab we should display depending on the active step
    let targetTab = 'home';
    if (currentStepIndex === 1) {
      targetTab = 'layanan';
    } else if (currentStepIndex === 2) {
      targetTab = 'track';
    } else if (currentStepIndex === 3) {
      targetTab = 'transparansi';
    } else if (currentStepIndex === 4) {
      targetTab = 'sop'; // Info dropdown
    }

    if (onTabNavigate && targetTab !== activeStepTab) {
      onTabNavigate(targetTab);
      setActiveStepTab(targetTab);
    }
  }, [currentStepIndex, isOpen, onTabNavigate]);

  // Recalculate target spotlight coordinates when step, screen size, or active tab changes
  useEffect(() => {
    if (!isOpen) return;

    // Delay computation slightly to allow DOM to finish rendering subsequent view switches
    const timer = setTimeout(() => {
      const el = document.querySelector(currentStep.target);
      if (el) {
        // Scroll the element into view nicely
        el.scrollIntoView({ behavior: 'smooth', block: 'center' });
        
        const rect = el.getBoundingClientRect();
        
        setSpotlight({
          x: rect.left,
          y: rect.top,
          w: rect.width,
          h: rect.height,
          active: true
        });

        // Determine where to place the description card
        const cardWidth = 380;
        const cardHeight = 250;
        let top = rect.bottom + 16;
        let left = rect.left + rect.width / 2 - cardWidth / 2;

        // Correct for bounds overflow
        if (left < 16) left = 16;
        if (left + cardWidth > window.innerWidth - 16) {
          left = window.innerWidth - cardWidth - 16;
        }

        if (top + cardHeight > window.innerHeight - 16) {
          // If overflow below, push it to top of element
          top = rect.top - cardHeight - 16;
        }

        if (top < 16) {
          // Fallback if elements span too much, float in center right
          top = window.innerHeight / 2 - cardHeight / 2;
          left = window.innerWidth / 2 - cardWidth / 2;
        }

        setCardPosition({
          position: 'fixed',
          top: `${top}px`,
          left: `${left}px`,
          width: `${cardWidth}px`,
          zIndex: 99999
        });
      } else {
        // Element not visible/rendered, center card in viewport
        setSpotlight(prev => ({ ...prev, active: false }));
        setCardPosition({
          position: 'fixed',
          top: '50%',
          left: '50%',
          transform: 'translate(-50%, -50%)',
          width: '380px',
          zIndex: 99999
        });
      }

      if (onStepChange) {
        onStepChange(currentStepIndex, currentStep);
      }
    }, 450);

    return () => clearTimeout(timer);
  }, [currentStepIndex, isOpen, windowSize, activeStepTab]);

  const handleNext = () => {
    if (currentStepIndex < steps.length - 1) {
      setCurrentStepIndex(prev => prev + 1);
    } else {
      handleComplete();
    }
  };

  const handlePrev = () => {
    if (currentStepIndex > 0) {
      setCurrentStepIndex(prev => prev - 1);
    }
  };

  const handleComplete = () => {
    localStorage.setItem('satria_tour_completed', 'true');
    onClose();
    setCurrentStepIndex(0);
  };

  if (!isOpen) return null;

  // Render SVG Cutout Spotlight
  const { x, y, w, h, active } = spotlight;
  const padding = 6;
  const pathData = active 
    ? `M 0,0 H ${windowSize.width} V ${windowSize.height} H 0 Z M ${x - padding},${y - padding} H ${x + w + padding} V ${y + h + padding} H ${x - padding} Z`
    : `M 0,0 H ${windowSize.width} V ${windowSize.height} H 0 Z`;

  return (
    <>
      {/* Background Dim / Spotlight Mask */}
      <div 
        className="fixed inset-0 bg-transparent z-[9998] transition-all overflow-hidden pointer-events-auto"
        id="tour-overlay-backdrop"
      >
        <svg className="absolute inset-0 w-full h-full pointer-events-none">
          <path
            d={pathData}
            fill="rgba(8, 17, 36, 0.78)"
            fillRule="evenodd"
            className="transition-all duration-300 ease-out fill-current text-navy-primary/80"
          />
        </svg>
      </div>

      {/* Floating Tour Popover card */}
      <AnimatePresence mode="wait">
        <motion.div
          key={`tour-card-${currentStepIndex}`}
          initial={{ opacity: 0, scale: 0.95, y: 10 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.95, y: 10 }}
          transition={{ duration: 0.2 }}
          style={cardPosition}
          className="bg-white dark:bg-[#121c2e] border-2 border-[#C9A14A] rounded-2xl shadow-2xl p-6 select-none flex flex-col text-left"
          id="tour-step-dialog"
        >
          {/* Header Row */}
          <div className="flex justify-between items-center mb-3">
            <span className="text-[10px] bg-amber-50 dark:bg-amber-950/40 text-amber-800 dark:text-[#C9A14A] border border-amber-250/30 dark:border-[#C9A14A]/30 px-2.5 py-1 rounded-full font-black tracking-widest font-mono uppercase flex items-center gap-1">
              <Sparkles size={10} className="text-[#C9A14A] animate-pulse" />
              <span>{currentStep.highlightCategory || 'FITUR UTAMA'}</span>
            </span>
            <div className="flex items-center gap-2">
              <span className="text-[11px] font-bold text-slate-400 font-mono">
                {currentStepIndex + 1} / {steps.length}
              </span>
              <button 
                onClick={handleComplete}
                className="text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 transition-colors p-1 rounded-full hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
                title="Lewati Tur"
              >
                <X size={16} />
              </button>
            </div>
          </div>

          {/* Title */}
          <h3 className="text-base font-black text-navy-primary dark:text-white leading-snug flex items-center gap-2">
            <span>{currentStep.title}</span>
          </h3>

          {/* Body Content */}
          <p className="text-xs text-slate-600 dark:text-slate-300 mt-2.5 leading-relaxed font-sans">
            {currentStep.description}
          </p>

          {/* Action hint block */}
          {currentStep.actionHint && (
            <div className="mt-3.5 p-2.5 bg-slate-50 dark:bg-[#19273c] border-l-4 border-[#C9A14A] rounded-r-lg text-[11px] font-semibold text-slate-500 dark:text-slate-300 flex items-center gap-1.5 leading-tight">
              <MousePointerClick size={12} className="text-[#C9A14A] shrink-0" />
              <span>{currentStep.actionHint}</span>
            </div>
          )}

          {/* Custom dot indicator progress */}
          <div className="flex items-center justify-between mt-5 pt-4 border-t border-slate-100 dark:border-slate-800/80">
            <div className="flex gap-1">
              {steps.map((_, idx) => (
                <div 
                  key={`dot-${idx}`}
                  onClick={() => setCurrentStepIndex(idx)}
                  className={`h-1.5 rounded-full transition-all cursor-pointer ${
                    idx === currentStepIndex 
                      ? 'w-5 bg-[#C9A14A]' 
                      : 'w-1.5 bg-slate-200 dark:bg-slate-700 hover:bg-[#C9A14A]/50'
                  }`}
                  title={`Ke langkah ${idx + 1}`}
                />
              ))}
            </div>

            {/* Navigation Buttons for tour steps */}
            <div className="flex items-center gap-1.5">
              {currentStepIndex > 0 && (
                <button
                  onClick={handlePrev}
                  className="p-2 text-slate-500 dark:text-slate-400 hover:text-navy-primary dark:hover:text-white hover:bg-slate-50 dark:hover:bg-slate-800 rounded-xl transition-all cursor-pointer border border-transparent flex items-center gap-1 text-[11px] font-bold"
                >
                  <ChevronLeft size={14} className="stroke-[2.5]" />
                  <span>Kembali</span>
                </button>
              )}

              <button
                onClick={handleNext}
                className="px-3.5 py-2 bg-gradient-to-r from-[#142B52] to-[#1d355d] hover:brightness-110 dark:from-[#C9A14A] dark:to-[#dcb45e] text-white dark:text-navy-primary rounded-xl transition-all flex items-center gap-1.5 cursor-pointer font-black text-[11px] shadow-sm select-none border-none"
              >
                <span>{currentStepIndex === steps.length - 1 ? 'Selesai' : 'Lanjut'}</span>
                <ChevronRight size={14} className="stroke-[2.5]" />
              </button>
            </div>
          </div>
        </motion.div>
      </AnimatePresence>
    </>
  );
}
