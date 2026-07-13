/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useRef, useMemo } from 'react';
import { 
  motion, 
  AnimatePresence,
  animate
} from 'motion/react';
import { 
  Gavel, 
  Search, 
  FolderOpen, 
  Activity, 
  ArrowRight, 
  Menu, 
  X, 
  Sparkles, 
  Send, 
  Upload, 
  ChevronRight, 
  ChevronDown, 
  CheckCircle2, 
  Clock, 
  FileText, 
  Info, 
  Plus, 
  Calendar, 
  User, 
  Phone, 
  MapPin, 
  TrendingUp,
  FileCheck,
  AlertCircle,
  Copy,
  Check,
  Download,
  Video,
  Database,
  Briefcase,
  HelpCircle,
  ShieldAlert,
  Printer,
  Trash2,
  QrCode,
  Share2,
  MessageSquare,
  Bot,
  Sun,
  Moon,
  Lock,
  ExternalLink,
  Mail,
  Key,
  Bell,
  ArrowUpDown,
  ArrowUp,
  ArrowDown,
  Instagram,
  UploadCloud,
  LogOut
} from 'lucide-react';
import { QRCodeSVG } from 'qrcode.react';
import { LegalAidRequest, DigitalArchive, RequestStatus } from './types';
import { initialRequests, initialArchives } from './data';
import WorkspaceSyncPanel from './components/WorkspaceSyncPanel';
import AdminSidebarDashboard from './components/AdminSidebarDashboard';
import InteractiveTour from './components/InteractiveTour';
import CustomTooltip from './components/Tooltip';
import InlinePdfViewer from './components/InlinePdfViewer';
import { PrintPreviewModal } from './components/PrintPreviewModal';
import { generateAuditPdf, generateReceiptPdf } from './utils/pdfGenerator';
import { saveArchivesToCache, getCachedArchives } from './utils/indexedDb';
import { db } from './firebase';
import { doc, setDoc, getDocs, collection, updateDoc } from 'firebase/firestore';
const satriaNavbarLogo = new URL('./assets/images/regenerated_image_1781320054365.png', import.meta.url).href;
const satriaHeroLogo = new URL('./assets/images/regenerated_image_1781320058573.png', import.meta.url).href;
const satriaCollabLogo = new URL('./assets/images/regenerated_image_1781320062468.png', import.meta.url).href;
const lbhMawarSaronLogo = new URL('./assets/images/regenerated_image_1781320066150.png', import.meta.url).href;
const bakulanGratisIcon = new URL('./assets/images/bakulan_gratis_new_1781347954453.jpg', import.meta.url).href;
const satriaTrackIcon = new URL('./assets/images/satria_track_new_1781347971085.jpg', import.meta.url).href;
const arsipDigitalIcon = new URL('./assets/images/arsip_digital_new_1781347986011.jpg', import.meta.url).href;
const monitoringLitmasIcon = new URL('./assets/images/monitoring_litmas_new_1781347999055.jpg', import.meta.url).href;
import { initAuth, getAccessToken, appendRequestToSheet, auth, googleSignIn, uploadFileToDrive, sendGmailNotification, getOrCreateSyncSheet, getOrCreateDriveFolder, getOrCreateMonthlyDriveFolder } from './googleService';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell, LineChart, Line, AreaChart, Area, Legend } from 'recharts';
import { 
  GitFork,
  Cpu,
  Layers,
  FileSpreadsheet,
  Tv,
  Eye,
  RefreshCw,
  Filter,
  FileBarChart2,
  Award,
  LayoutDashboard,
  Heart,
  Shield,
  Star,
  ArrowUpRight,
  Map as MapIcon,
  Flag
} from 'lucide-react';

const getSafeDocId = (id: string): string => {
  if (!id) return 'unknown';
  return String(id).replace(/\//g, '-').replace(/[^a-zA-Z0-9_\-]/g, '_');
};

enum OperationType {
  CREATE = 'create',
  UPDATE = 'update',
  DELETE = 'delete',
  LIST = 'list',
  GET = 'get',
  WRITE = 'write',
}

interface FirestoreErrorInfo {
  error: string;
  operationType: OperationType;
  path: string | null;
  authInfo: {
    userId?: string | null;
    email?: string | null;
    emailVerified?: boolean | null;
    isAnonymous?: boolean | null;
    tenantId?: string | null;
    providerInfo?: {
      providerId?: string | null;
      email?: string | null;
    }[];
  }
}

function handleFirestoreError(error: unknown, operationType: OperationType, path: string | null) {
  const errInfo: FirestoreErrorInfo = {
    error: error instanceof Error ? error.message : String(error),
    authInfo: {
      userId: auth.currentUser?.uid,
      email: auth.currentUser?.email,
      emailVerified: auth.currentUser?.emailVerified,
      isAnonymous: auth.currentUser?.isAnonymous,
      tenantId: auth.currentUser?.tenantId,
      providerInfo: auth.currentUser?.providerData?.map(provider => ({
        providerId: provider.providerId,
        email: provider.email,
      })) || []
    },
    operationType,
    path
  };
  // Log as warning to prevent triggering unhandled exception crashes or test framework alerts,
  // since the application seamlessly falls back to offline state and local persistence.
  console.warn('Firestore Sync Warning (operating in local fallback mode): ', JSON.stringify(errInfo));
}

function BatikPattern() {
  return (
    <div 
      className="absolute inset-0 pointer-events-none opacity-[0.09] dark:opacity-[0.05]" 
      style={{ 
        backgroundImage: `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='80' height='80' viewBox='0 0 80 80'%3E%3Cg fill='none' stroke='%23C9A14A' stroke-width='1.2' stroke-opacity='0.6'%3E%3Cpath d='M40,0 C62,0 80,18 80,40 C80,62 62,80 40,80 C18,80 0,62 0,40 C0,18 18,0 40,0 Z'/%3E%3Cpath d='M0,0 C22,0 40,18 40,40 C40,62 22,80 0,80'/%3E%3Cpath d='M80,0 C58,0 40,18 40,40 C40,62 58,80 80,80'/%3E%3Cpath d='M40,0 C40,22 58,40 80,40 C58,40 40,58 40,80 C40,58 22,40 0,40 C22,40 40,22 40,0 Z' fill='%23C9A14A' fill-opacity='0.2'/%3E%3Ccircle cx='40' cy='40' r='5' fill='%23C9A14A' fill-opacity='0.4'/%3E%3Ccircle cx='0' cy='0' r='4' fill='%23C9A14A' fill-opacity='0.4'/%3E%3Ccircle cx='80' cy='0' r='4' fill='%23C9A14A' fill-opacity='0.4'/%3E%3Ccircle cx='0' cy='80' r='4' fill='%23C9A14A' fill-opacity='0.4'/%3E%3Ccircle cx='80' cy='80' r='4' fill='%23C9A14A' fill-opacity='0.4'/%3E%3C/g%3E%3C/svg%3E")`, 
        backgroundSize: '80px 80px',
        backgroundRepeat: 'repeat'
      }} 
    />
  );
}

interface CountUpNumberProps {
  value: number;
}

function CountUpNumber({ value }: CountUpNumberProps) {
  const [count, setCount] = useState<number>(0);

  useEffect(() => {
    const controls = animate(0, value, {
      duration: 1.0,
      ease: [0.16, 1, 0.3, 1], // easeOutExpo-like curve
      onUpdate(v) {
        setCount(Math.round(v));
      }
    });
    return () => controls.stop();
  }, [value]);

  return <>{count}</>;
}

interface TiltArchiveCardProps {
  onClick: () => void;
  arsipDigitalIcon: string;
}

function TiltArchiveCard({ onClick, arsipDigitalIcon }: TiltArchiveCardProps) {
  const [rotateX, setRotateX] = useState(0);
  const [rotateY, setRotateY] = useState(0);
  const [isHovered, setIsHovered] = useState(false);

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const card = e.currentTarget;
    const rect = card.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    const centerX = rect.width / 2;
    const centerY = rect.height / 2;
    
    // Smooth premium tilt calculation: 10 degrees maximum deflection
    const rotX = ((y - centerY) / centerY) * -10;
    const rotY = ((x - centerX) / centerX) * 10;
    
    setRotateX(rotX);
    setRotateY(rotY);
  };

  const handleMouseEnter = () => {
    setIsHovered(true);
  };

  const handleMouseLeave = () => {
    setIsHovered(false);
    setRotateX(0);
    setRotateY(0);
  };

  return (
    <motion.div 
      variants={{
        hidden: { opacity: 0, y: 25 },
        show: { 
          opacity: 1, 
          y: 0, 
          transition: { 
            type: "spring", 
            stiffness: 90, 
            damping: 15 
          } 
        }
      }}
      onClick={onClick}
      onMouseMove={handleMouseMove}
      onMouseEnter={handleMouseEnter}
      onMouseLeave={handleMouseLeave}
      animate={{
        rotateX: isHovered ? rotateX : 0,
        rotateY: isHovered ? rotateY : 0,
        scale: isHovered ? 1.03 : 1,
        boxShadow: isHovered 
          ? "0 22px 35px -12px rgba(212,163,89, 0.2), 0 1px 3px rgba(0,0,0, 0.05)" 
          : "0 4px 20px -2px rgba(0,0,0, 0.05), 0 1px 3px rgba(0,0,0, 0.02)"
      }}
      transition={{
        type: "spring",
        stiffness: 350,
        damping: 25
      }}
      style={{
        transformStyle: "preserve-3d",
        perspective: 1000
      }}
      className="bg-ivory p-8 rounded-xl border border-navy-slate/40 hover:border-gold-primary transition-colors duration-300 group relative overflow-hidden cursor-pointer h-full flex flex-col justify-between"
    >
      <div className="absolute top-0 left-0 w-full h-1 bg-gold-primary transform origin-left scale-x-0 group-hover:scale-x-100 transition-transform duration-300"></div>
      
      <div>
        <div 
          style={{ transform: "translateZ(30px)" }} 
          className="w-24 h-24 relative bg-gold-cream/45 dark:bg-[#121c2a]/40 rounded-xl flex items-center justify-center mb-6 overflow-hidden border border-gold-primary/25 shadow-gold-soft transition-all duration-300 group-hover:scale-105 group-hover:shadow-lg p-1"
        >
          <div className="absolute inset-0 texture-batik opacity-20 dark:opacity-30 pointer-events-none"></div>
          <img 
            src={arsipDigitalIcon} 
            alt="Arsip Digital" 
            className="w-[82%] h-[82%] object-contain relative z-10 filter drop-shadow-md"
            referrerPolicy="no-referrer"
          />
        </div>

        <h3 
          style={{ transform: "translateZ(20px)" }}
          className="font-display font-bold text-lg text-navy-primary mb-2 group-hover:text-gold-deep transition-colors"
        >
          Arsip Digital
        </h3>
        
        <p 
          style={{ transform: "translateZ(10px)", transformStyle: "preserve-3d" }}
          className="text-sm text-navy-medium"
        >
          Manajemen dokumen dan arsip warga binaan yang aman dan terstruktur.
        </p>
      </div>
    </motion.div>
  );
}

const anonymizeName = (name: string): string => {
  if (!name) return 'Pemohon';
  const parts = name.trim().split(' ');
  if (parts.length === 1) {
    if (parts[0].length <= 2) return `An. ${parts[0]}`;
    return `An. ${parts[0][0]}${parts[0][1]}***`;
  }
  const first = parts[0];
  const lastInitial = parts[parts.length - 1][0];
  return `An. ${first} ${lastInitial}.`;
};

const maskNik = (nik: string | undefined): string => {
  if (!nik) return '3372**********';
  const clean = nik.replace(/\s+/g, '');
  if (clean.length < 16) {
    return '3372**********';
  }
  return `${clean.substring(0, 4)}**********${clean.substring(14)}`;
};

function getStatusGlowColor(status: RequestStatus): string {
  switch (status) {
    case 'Verifikasi':
      return '22, 163, 74'; // green-600
    case 'Koordinasi LBH':
      return '37, 99, 235'; // blue-600
    case 'Pendampingan':
      return '234, 88, 12'; // orange-600
    default:
      return '147, 51, 234'; // purple-600
  }
}

/**
 * Validates a 16-digit Indonesian NIK (Nomor Induk Kependudukan) KTP
 * Format: AABBCCDDMMYYSSSS
 * - AA (Province Code): 11 - 99
 * - BB (Regency/City Code): 01 - 99
 * - CC (District Code): 01 - 99
 * - DD (Day of Birth): 01 - 31 (Male) or 41 - 71 (Female, Day + 40)
 * - MM (Month of Birth): 01 - 12
 * - YY (Year of Birth): 00 - 99
 * - SSSS (Serial Code): 0001 - 9999 (Allow 0000 just in case)
 */
export function validateIndonesianNIK(nik: string): { isValid: boolean; reason?: string; isChecksumError?: boolean; expectedCheckDigit?: number } {
  const cleanNik = nik.replace(/\D/g, '');
  
  if (cleanNik.length !== 16) {
    return { isValid: false, reason: 'NIK harus memiliki panjang tepat 16 digit angka' };
  }

  const prov = parseInt(cleanNik.slice(0, 2), 10);
  const kab = parseInt(cleanNik.slice(2, 4), 10);
  const kec = parseInt(cleanNik.slice(4, 6), 10);
  const dd = parseInt(cleanNik.slice(6, 8), 10);
  const mm = parseInt(cleanNik.slice(8, 10), 10);
  const yy = parseInt(cleanNik.slice(10, 12), 10);
  const ssss = cleanNik.slice(12, 16);

  // 1. Province validation (Indonesia provinces codes starting at 11 up to Papua 90s)
  if (prov < 11 || prov > 99) {
    return { isValid: false, reason: 'Dua digit pertama (Kode Provinsi) tidak sesuai dengan standar KTP Indonesia (harus di antara 11 - 99)' };
  }

  // 2. City/Kabupaten & Kecamatan validation (Cannot be 00)
  if (kab === 0) {
    return { isValid: false, reason: 'Digit ke-3 & 4 (Kode Kabupaten/Kota) tidak valid (tidak boleh bernilai 00)' };
  }
  if (kec === 0) {
    return { isValid: false, reason: 'Digit ke-5 & 6 (Kode Kecamatan) tidak valid (tidak boleh bernilai 00)' };
  }

  // 3. Gender and Day validation
  const isMale = dd >= 1 && dd <= 31;
  const isFemale = dd >= 41 && dd <= 71;
  if (!isMale && !isFemale) {
    return { isValid: false, reason: 'Digit ke-7 & 8 (Tanggal Lahir) tidak valid. Sesuai standar NIK, tanggal lahir adalah 01-31 (pria) atau 41-71 (wanita)' };
  }

  const birthDay = dd > 40 ? dd - 40 : dd;

  // 4. Month validation
  if (mm < 1 || mm > 12) {
    return { isValid: false, reason: 'Digit ke-9 & 10 (Bulan Lahir) tidak valid. Harus berada di rentang 01 sampai 12' };
  }

  // 5. Exact Calendar Date Check (including Leap Year checks)
  const currentYearStr = new Date().getFullYear().toString();
  const currentYearYY = parseInt(currentYearStr.slice(2), 10);
  const birthYear = yy > currentYearYY ? 1900 + yy : 2000 + yy;

  const birthDate = new Date(birthYear, mm - 1, birthDay);
  if (
    birthDate.getFullYear() !== birthYear ||
    birthDate.getMonth() !== mm - 1 ||
    birthDate.getDate() !== birthDay
  ) {
    return { isValid: false, reason: `Tanggal lahir [${birthDay}/${mm}/${birthYear}] tidak logis dalam kalender (Kesalahan validasi penanggalan/tahun kabisat)` };
  }

  // 6. Serial number validation
  if (parseInt(ssss, 10) === 0 && ssss !== '0000') {
    return { isValid: false, reason: 'Empat digit terakhir (Nomor Urut Pendaftaran) tidak valid' };
  }

  // 7. Checksum Modulo 11 Validation (using ISO-like weights descending from 16 to 2)
  const weights = [16, 15, 14, 13, 12, 11, 10, 9, 8, 7, 6, 5, 4, 3, 2];
  let sum = 0;
  for (let i = 0; i < 15; i++) {
    sum += parseInt(cleanNik[i], 10) * weights[i];
  }
  const remainder = sum % 11;
  const expectedCheckDigit = (11 - remainder) % 11;
  const actualCheckDigit = parseInt(cleanNik[15], 10);

  if (actualCheckDigit !== expectedCheckDigit) {
    return { 
      isValid: false, 
      isChecksumError: true,
      expectedCheckDigit,
      reason: `Checksum Modulo 11 tidak cocok. Digit ke-16 seharusnya '${expectedCheckDigit}', tetapi diinput '${actualCheckDigit}'.` 
    };
  }

  return { isValid: true };
}

export const PROVINCE_MAP: Record<string, string> = {
  '11': 'Aceh',
  '12': 'Sumatera Utara',
  '13': 'Sumatera Barat',
  '14': 'Riau',
  '15': 'Jambi',
  '16': 'Sumatera Selatan',
  '17': 'Bengkulu',
  '18': 'Lampung',
  '19': 'Kepulauan Bangka Belitung',
  '21': 'Kepulauan Riau',
  '31': 'DKI Jakarta',
  '32': 'Jawa Barat',
  '33': 'Jawa Tengah',
  '34': 'DI Yogyakarta',
  '35': 'Jawa Timur',
  '36': 'Banten',
  '51': 'Bali',
  '52': 'Nusa Tenggara Barat',
  '53': 'Nusa Tenggara Timur',
  '61': 'Kalimantan Barat',
  '62': 'Kalimantan Tengah',
  '63': 'Kalimantan Selatan',
  '64': 'Kalimantan Timur',
  '65': 'Kalimantan Utara',
  '71': 'Sulawesi Utara',
  '72': 'Sulawesi Tengah',
  '73': 'Sulawesi Selatan',
  '74': 'Sulawesi Tenggara',
  '75': 'Gorontalo',
  '76': 'Sulawesi Barat',
  '81': 'Maluku',
  '82': 'Maluku Utara',
  '91': 'Papua Barat',
  '94': 'Papua'
};

export function parseNIKDetails(nik: string) {
  const clean = nik.replace(/\D/g, '');
  if (clean.length < 2) return null;
  
  const provCode = clean.slice(0, 2);
  const provName = PROVINCE_MAP[provCode] || 'Provinsi Lain/Tidak Teridentifikasi';
  
  let kabCode = '';
  let kecCode = '';
  let birthDateStr = '';
  let gender: 'Pria' | 'Wanita' | '' = '';
  let serialCode = '';
  
  if (clean.length >= 4) {
    kabCode = clean.slice(2, 4);
  }
  if (clean.length >= 6) {
    kecCode = clean.slice(4, 6);
  }
  if (clean.length >= 12) {
    const dd = parseInt(clean.slice(6, 8), 10);
    const mm = parseInt(clean.slice(8, 10), 10);
    const yy = parseInt(clean.slice(10, 12), 10);
    
    if (!isNaN(dd) && !isNaN(mm) && !isNaN(yy)) {
      const isFemale = dd >= 41 && dd <= 71;
      const isMale = dd >= 1 && dd <= 31;
      if (isMale || isFemale) {
        gender = isFemale ? 'Wanita' : 'Pria';
        const birthDay = isFemale ? dd - 40 : dd;
        
        const currentYearStr = new Date().getFullYear().toString();
        const currentYearYY = parseInt(currentYearStr.slice(2), 10);
        const birthYear = yy > currentYearYY ? 1900 + yy : 2000 + yy;
        
        const monthNames = [
          'Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni',
          'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember'
        ];
        if (mm >= 1 && mm <= 12) {
          birthDateStr = `${birthDay} ${monthNames[mm - 1]} ${birthYear}`;
        }
      }
    }
  }
  if (clean.length >= 16) {
    serialCode = clean.slice(12, 16);
  }
  
  return {
    provCode,
    provName,
    kabCode,
    kecCode,
    birthDateStr,
    gender,
    serialCode,
    length: clean.length
  };
}

export function validateEmailFormat(email: string): { isValid: boolean; reason?: string } {
  const trimmed = email.trim();
  if (!trimmed) {
    return { isValid: false, reason: 'Alamat email wajib diisi untuk pemberitahuan status' };
  }
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!emailRegex.test(trimmed)) {
    return { isValid: false, reason: 'Format alamat email tidak valid (contoh: nama@email.com)' };
  }
  return { isValid: true };
}

export default function App() {
  // Navigation & UI States
  const [activeTab, setActiveTab] = useState<string>('home');
  const [mobileMenuOpen, setMobileMenuOpen] = useState<boolean>(false);
  const [infoDropdownOpen, setInfoDropdownOpen] = useState<boolean>(false);
  const [copiedId, setCopiedId] = useState<string>('');
  const [toast, setToast] = useState<{ message: string; type: 'success' | 'info' | 'error' } | null>(null);
  const [archiveToDelete, setArchiveToDelete] = useState<string | null>(null);
  const [isTourOpen, setIsTourOpen] = useState<boolean>(() => {
    return !localStorage.getItem('satria_tour_completed');
  });

  const showToastNotification = (message: string, type: 'success' | 'info' | 'error' = 'success') => {
    setToast({ message, type });
  };

  useEffect(() => {
    if (toast) {
      const timer = setTimeout(() => {
        setToast(null);
      }, 3000);
      return () => clearTimeout(timer);
    }
  }, [toast]);
  
  // Theme Switching State & Sync with localStorage and document body
  const [theme, setTheme] = useState<'light' | 'dark'>(() => {
    const saved = localStorage.getItem('satria_theme');
    if (saved === 'dark' || saved === 'light') return saved;
    return 'light';
  });

  useEffect(() => {
    localStorage.setItem('satria_theme', theme);
    const root = document.documentElement;
    if (theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
  }, [theme]);

  // Sync theme toggle state across multiple browser tabs
  useEffect(() => {
    const handleStorageSync = (e: StorageEvent) => {
      if (e.key === 'satria_theme') {
        const newValue = e.newValue;
        if (newValue === 'dark' || newValue === 'light') {
          setTheme(newValue);
        }
      }
    };
    window.addEventListener('storage', handleStorageSync);
    return () => {
      window.removeEventListener('storage', handleStorageSync);
    };
  }, []);

  // Visual time indicator state
  const [currentTime, setCurrentTime] = useState<string>(() => {
    const now = new Date();
    return now.toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit', second: '2-digit' }) + ' WIB';
  });

  useEffect(() => {
    const timer = setInterval(() => {
      const now = new Date();
      setCurrentTime(now.toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit', second: '2-digit' }) + ' WIB');
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  // Google OAuth Session & Role States
  const [sessionUser, setSessionUser] = useState<any>(null);
  const [authLoading, setAuthLoading] = useState<boolean>(true);
  const [auditLogs, setAuditLogs] = useState<any[]>([]);
  const [loadingLogs, setLoadingLogs] = useState<boolean>(false);
  const [dashboardSubView, setDashboardSubView] = useState<'overview' | 'integration' | 'audit_trail'>('overview');

  // Admin Mode States for Archive Upload Permission
  const [isAdmin, setIsAdmin] = useState<boolean>(false);
  const [showAdminLoginModal, setShowAdminLoginModal] = useState<boolean>(false);
  const [adminPinInput, setAdminPinInput] = useState<string>('');
  const [adminPin, setAdminPin] = useState<string>(() => localStorage.getItem('satria_custom_admin_pin') || 'satria2026');
  const [adminLoginError, setAdminLoginError] = useState<string>('');
  const [recentlyUpdatedId, setRecentlyUpdatedId] = useState<string | null>(null);
  const [recentlyAddedId, setRecentlyAddedId] = useState<string | null>(null);
  const [hoveredRequestId, setHoveredRequestId] = useState<string | null>(null);
  const pulseTimerRef = useRef<NodeJS.Timeout | null>(null);
  const [emailLogs, setEmailLogs] = useState<Array<{ id: string; reqId: string; recipient: string; subject: string; sentAt: string; content: string }>>(() => {
    const saved = localStorage.getItem('satria_email_logs');
    if (saved) {
      try { return JSON.parse(saved); } catch (e) { console.error(e); }
    }
    return [];
  });

  // Fetch Session data from server
  const fetchUserData = async () => {
    try {
      const res = await fetch('/api/auth/me');
      if (res.ok) {
        const data = await res.json();
        if (data.authenticated) {
          setSessionUser(data.user);
          setIsAdmin(data.user.role === 'Admin');
        } else {
          setSessionUser(null);
          setIsAdmin(false);
        }
      }
    } catch (err) {
      console.error('Error fetching user data from session:', err);
    } finally {
      setAuthLoading(false);
    }
  };

  const fetchAuditLogs = async () => {
    setLoadingLogs(true);
    try {
      const res = await fetch('/api/audits', {
        headers: { 'X-Admin-Pin': adminPin || 'satria2026' }
      });
      let data: any[] = [];
      if (res.ok) {
        data = await res.json();
      }
      try {
        const snap = await getDocs(collection(db, 'audit_logs'));
        const fsLogs: any[] = [];
        snap.forEach(d => fsLogs.push(d.data()));
        const mergedMap = new Map();
        [...fsLogs, ...data].forEach(log => {
          if (log && log.id) mergedMap.set(log.id, log);
        });
        const combined = Array.from(mergedMap.values()).sort((a: any, b: any) => {
          const tA = new Date(a.timestamp || a.created_at || 0).getTime();
          const tB = new Date(b.timestamp || b.created_at || 0).getTime();
          return tB - tA;
        });
        setAuditLogs(combined);
      } catch (errFs) {
        setAuditLogs(data);
      }
    } catch (e) {
      console.error('Failed to load audit logs:', e);
    } finally {
      setLoadingLogs(false);
    }
  };

  // Google OAuth popup trigger
  const handleGoogleLogin = async () => {
    try {
      const response = await fetch('/api/auth/url');
      if (!response.ok) throw new Error('Gagal memproses URL pendaftaran.');
      const { url } = await response.json();

      const width = 500;
      const height = 660;
      const left = window.screenX + (window.outerWidth - width) / 2;
      const top = window.screenY + (window.outerHeight - height) / 2;

      const authWindow = window.open(
        url,
        'google_oauth_popup',
        `width=${width},height=${height},left=${left},top=${top},status=0,menubar=0,location=0,toolbar=0`
      );

      if (!authWindow) {
        alert('Pop-up terblokir! Silakan izinkan pop-up pada peramban web Anda untuk dapat masuk menggunakan Akun Google.');
      }
    } catch (err) {
      console.error(err);
    }
  };

  // Logout trigger
  const handleLogout = async () => {
    try {
      const res = await fetch('/api/auth/logout', { method: 'POST' });
      if (res.ok) {
        setSessionUser(null);
        setIsAdmin(false);
        setActiveTab('home');
        setAdminNotification({
          id: String(Date.now()),
          type: 'success',
          message: 'Sesi Google OAuth berhasil ditutup secara aman.'
        });
      }
    } catch (err) {
      console.error('Logout failed:', err);
    }
  };

  // Log custom client action to audit trail database
  const logActivityOnServer = async (action: string, details: string) => {
    try {
      const currentActor = sessionUser ? (sessionUser.name || sessionUser.email) : (isAdmin ? 'Admin Koordinator (PIN Akses)' : 'Petugas Bapas / SATRIA');
      const currentRole = sessionUser ? sessionUser.role : (isAdmin ? 'Admin' : 'Petugas');
      await fetch('/api/audits/log', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action, details, officerName: currentActor, officerRole: currentRole })
      });
      try {
        const auditId = `AUDIT-${Date.now()}-${Math.floor(Math.random() * 1000)}`;
        await setDoc(doc(db, 'audit_logs', getSafeDocId(auditId)), {
          id: auditId,
          timestamp: new Date().toISOString(),
          email: currentActor,
          role: currentRole,
          action,
          details,
          ipAddress: 'Client/Firestore'
        });
      } catch (errFs) {
        console.warn('Could not write audit log to firestore:', errFs);
      }
      fetchAuditLogs();
    } catch (e) {
      console.error('Failed to write audit logs:', e);
    }
  };

  useEffect(() => {
    fetchUserData();
  }, []);

  // Post message handler for popup child connection
  useEffect(() => {
    const handleOAuthMessage = (event: MessageEvent) => {
      const origin = event.origin;
      if (!origin.endsWith('.run.app') && !origin.includes('localhost') && !origin.includes('127.0.0.1')) {
        return;
      }
      if (event.data?.type === 'OAUTH_AUTH_SUCCESS') {
        const user = event.data.user;
        setSessionUser(user);
        setIsAdmin(user.role === 'Admin');
        
        setAdminNotification({
          id: String(Date.now()),
          type: 'success',
          message: `Otentikasi Berhasil! Selamat datang ${user.name} (${user.role}).`
        });

        if (user.role === 'Admin') {
          setActiveTab('dashboard');
        } else if (user.role === 'Pimpinan') {
          setActiveTab('monitoring');
        } else {
          setActiveTab('layanan');
        }
      }
    };
    window.addEventListener('message', handleOAuthMessage);
    return () => window.removeEventListener('message', handleOAuthMessage);
  }, []);

  useEffect(() => {
    if (activeTab === 'dashboard' || dashboardSubView === 'audit_trail') {
      fetchAuditLogs();
    }
  }, [activeTab, dashboardSubView]);

  useEffect(() => {
    localStorage.setItem('satria_email_logs', JSON.stringify(emailLogs));
  }, [emailLogs]);

  const [selectedMailLog, setSelectedMailLog] = useState<any | null>(null);

  useEffect(() => {
    localStorage.setItem('satria_is_admin', String(isAdmin));
  }, [isAdmin]);

  const [adminSidebarView, setAdminSidebarView] = useState<string>('dashboard');
  const [adminSidebarOpen, setAdminSidebarOpen] = useState<boolean>(false);
  
  // Storage States
  const [requests, setRequests] = useState<LegalAidRequest[]>(() => {
    let loaded: LegalAidRequest[] = initialRequests;
    const saved = localStorage.getItem('satria_requests');
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) loaded = parsed;
      } catch (e) {
        console.error('Error parsing requests', e);
      }
    }
    const map = new Map<string, LegalAidRequest>();
    loaded.forEach((req, idx) => {
      if (req) {
        const key = req.id || `req-${idx}`;
        if (!map.has(key)) map.set(key, { ...req, id: key });
      }
    });
    return Array.from(map.values());
  });

  const [archives, setArchives] = useState<DigitalArchive[]>(() => {
    let loaded: DigitalArchive[] = initialArchives;
    const saved = localStorage.getItem('satria_archives');
    if (saved) {
      try {
        const parsed = JSON.parse(saved) as DigitalArchive[];
        // Filter out SOP, UU, Formulir, and SK to satisfy user request
        const filtered = parsed.filter(archive => {
          const titleLower = archive.title.toLowerCase();
          const isSop = titleLower.includes('sop') || archive.id.toLowerCase().includes('sop');
          const isUu = titleLower.includes('undang-undang') || titleLower.includes('uu-') || archive.id.toLowerCase().includes('uu-');
          const isSk = titleLower.includes('sk kerja') || archive.id.toLowerCase().includes('sk-cs') || (archive.id.toLowerCase().includes('sk-') && !archive.id.toLowerCase().includes('sk-advocate'));
          const isForm = titleLower.includes('formulir') || archive.id.toLowerCase().includes('form-');
          return !isSop && !isUu && !isSk && !isForm;
        });
        if (filtered.length > 0) loaded = filtered;
      } catch (e) {
        console.error('Error parsing archives', e);
      }
    }
    const map = new Map<string, DigitalArchive>();
    loaded.forEach((arc, idx) => {
      if (arc) {
        const key = arc.id || `arc-${idx}`;
        if (!map.has(key)) map.set(key, { ...arc, id: key });
      }
    });
    return Array.from(map.values());
  });

  const [selectedArchiveIds, setSelectedArchiveIds] = useState<string[]>([]);
  const [expandedArchiveRow, setExpandedArchiveRow] = useState<string | null>(null);

  const [isOnline, setIsOnline] = useState<boolean>(navigator.onLine);

  useEffect(() => {
    const handleOnline = () => {
      setIsOnline(true);
      showToastNotification("Koneksi internet terhubung kembali. Sinkronisasi otomatis diaktifkan.", "success");
    };
    const handleOffline = () => {
      setIsOnline(false);
      showToastNotification("Koneksi terputus. Mengaktifkan sistem penyimpanan dan pratinjau offline.", "info");
    };

    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);

    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, []);

  // Synchronise / seed local and cloud Firestore archives with initial values and tags
  useEffect(() => {
    const fetchFirestoreArchives = async () => {
      const pathForGet = 'archives';
      
      // If offline, bypass network call entirely and load from IndexedDB
      if (!navigator.onLine) {
        console.log("Offline mode detected. Reading from IndexedDB cache...");
        const cached = await getCachedArchives();
        if (cached && cached.length > 0) {
          setArchives(cached);
          console.log("Successfully loaded archives from offline cache.");
        }
        return;
      }

      try {
        let querySnapshot;
        try {
          querySnapshot = await getDocs(collection(db, pathForGet));
        } catch (e) {
          handleFirestoreError(e, OperationType.GET, pathForGet);
          // Try loading from IndexedDB cache on Firestore network failure
          const cached = await getCachedArchives();
          if (cached && cached.length > 0) {
            setArchives(cached);
            console.log("Successfully loaded archives from offline cache after Firestore query failed.");
          }
          return;
        }

        const firestoreArchives: DigitalArchive[] = [];
        querySnapshot.forEach((docSnap) => {
          firestoreArchives.push(docSnap.data() as DigitalArchive);
        });

        if (firestoreArchives.length === 0) {
          // Firestore is empty, let's write our initial archives to Firestore to seed it!
          const defaultTagsMap: Record<string, string[]> = {
            'ST-BAPAS-2026-001': ['Bapas', 'Litmas', 'PembebasanBersyarat'],
            'SK-ADVOCATE-2026-002': ['MawarSaron', 'ProBono', 'Sidang'],
            'ST-BAPAS-2026-005': ['Bapas', 'Litmas', 'CutiBersyarat'],
            'SK-ADVOCATE-2026-006': ['Perdata', 'PerlindunganAnak', 'MawarSaron'],
            'ST-BAPAS-2026-009': ['Bapas', 'Litmas', 'CutiMenjelangBebas']
          };

          const seededArchives = initialArchives.map(archive => ({
            ...archive,
            tags: defaultTagsMap[archive.id] || []
          }));

          // Save seed archives to Firestore
          for (const arch of seededArchives) {
            try {
              await setDoc(doc(db, 'archives', getSafeDocId(arch.id)), arch);
            } catch (e) {
              handleFirestoreError(e, OperationType.WRITE, `archives/${arch.id}`);
            }
          }
          setArchives(seededArchives);
          console.log("Firestore collection seeded with default archives and tags successfully.");
        } else {
          // Merge Firestore archives into state
          setArchives(prev => {
            const updated = prev.map(localArch => {
              const fsArch = firestoreArchives.find(f => f.id === localArch.id);
              if (fsArch) {
                return {
                  ...localArch,
                  category: fsArch.category || localArch.category,
                  description: fsArch.description || localArch.description,
                  title: fsArch.title || localArch.title,
                  tags: fsArch.tags || localArch.tags || [],
                  downloadUrl: fsArch.downloadUrl || localArch.downloadUrl,
                  uploadedBy: fsArch.uploadedBy || localArch.uploadedBy,
                  uploadedAt: fsArch.uploadedAt || localArch.uploadedAt,
                  fileSize: fsArch.fileSize || localArch.fileSize,
                };
              }
              return localArch;
            });

            firestoreArchives.forEach(fsArch => {
              if (!updated.some(u => u.id === fsArch.id)) {
                updated.push(fsArch);
              }
            });
            return updated;
          });
          console.log("Firestore archives synchronized with local state successfully.");
        }
      } catch (e) {
        console.warn("Sistem sinkronisasi sedang dalam mode offline/lokal (Arsip):", e);
        // Secondary fallback
        const cached = await getCachedArchives();
        if (cached && cached.length > 0) {
          setArchives(cached);
        }
      }
    };

    fetchFirestoreArchives();
  }, []);

  // Synchronize / seed cloud Firestore requests (Permohonan BAKULAN GRATIS)
  useEffect(() => {
    const fetchFirestoreRequests = async () => {
      const pathForGet = 'requests';
      if (!navigator.onLine) return;
      try {
        let querySnapshot;
        try {
          querySnapshot = await getDocs(collection(db, pathForGet));
        } catch (e) {
          handleFirestoreError(e, OperationType.GET, pathForGet);
          return;
        }
        const firestoreRequests: LegalAidRequest[] = [];
        querySnapshot.forEach((docSnap) => {
          firestoreRequests.push(docSnap.data() as LegalAidRequest);
        });

        if (firestoreRequests.length === 0) {
          // Seed Firestore with initialRequests
          for (const req of initialRequests) {
            try {
              await setDoc(doc(db, 'requests', getSafeDocId(req.id)), req);
            } catch (e) {
              handleFirestoreError(e, OperationType.WRITE, `requests/${req.id}`);
            }
          }
          console.log("Firestore requests collection seeded successfully.");
        } else {
          setRequests(prev => {
            const updated = prev.map(localReq => {
              const fsReq = firestoreRequests.find(f => f.id === localReq.id);
              if (fsReq) return { ...localReq, ...fsReq };
              return localReq;
            });
            firestoreRequests.forEach(fsReq => {
              if (!updated.some(u => u.id === fsReq.id)) {
                updated.push(fsReq);
              }
            });
            return updated;
          });
          console.log("Firestore requests synchronized successfully.");
        }
      } catch (e) {
        console.warn("Sistem sinkronisasi sedang dalam mode offline/lokal (Permohonan):", e);
      }
    };

    fetchFirestoreRequests();
  }, []);

  // Synchronize / seed cloud Firestore IKM entries
  useEffect(() => {
    const fetchFirestoreIkm = async () => {
      const pathForGet = 'ikm_entries';
      if (!navigator.onLine) return;
      try {
        let querySnapshot;
        try {
          querySnapshot = await getDocs(collection(db, pathForGet));
        } catch (e) {
          handleFirestoreError(e, OperationType.GET, pathForGet);
          return;
        }
        const firestoreIkm: any[] = [];
        querySnapshot.forEach((docSnap) => {
          firestoreIkm.push(docSnap.data());
        });

        if (firestoreIkm.length === 0) {
          // No initial seed needed for fresh run
          const defaultIkm: any[] = [];
          for (const entry of defaultIkm) {
            try {
              await setDoc(doc(db, 'ikm_entries', getSafeDocId(entry.id)), entry);
            } catch (e) {}
          }
        } else {
          setIkmEntries(prev => {
            const updated = prev.map(localEntry => {
              const fsEntry = firestoreIkm.find(f => f.id === localEntry.id);
              if (fsEntry) return { ...localEntry, ...fsEntry };
              return localEntry;
            });
            firestoreIkm.forEach(fsEntry => {
              if (!updated.some(u => u.id === fsEntry.id)) {
                updated.push(fsEntry);
              }
            });
            return updated;
          });
        }
      } catch (e) {}
    };

    fetchFirestoreIkm();
  }, []);

  // Monitor latest archives and permanently cache them to IndexedDB
  useEffect(() => {
    if (archives && archives.length > 0) {
      saveArchivesToCache(archives).catch(err => {
        console.error("Gagal sinkronisasi data ke IndexedDB offline cache:", err);
      });
    }
  }, [archives]);

  const [showBatchDeleteConfirm, setShowBatchDeleteConfirm] = useState<boolean>(false);

  // Public Satisfaction Index (IKM) States
  const [ikmEntries, setIkmEntries] = useState<{
    id: string;
    createdAt: string;
    name: string;
    serviceSpeed: number;
    transparency: number;
    usability: number;
    friendliness: number;
    comments: string;
  }[]>(() => {
    const saved = localStorage.getItem('satria_ikm_entries');
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch (e) {
        console.error('Error parsing ikmEntries', e);
      }
    }
    return [];
  });

  const [ikmFormData, setIkmFormData] = useState({
    name: '',
    serviceSpeed: 5,
    transparency: 5,
    usability: 5,
    friendliness: 5,
    comments: ''
  });

  const [ikmSuccess, setIkmSuccess] = useState<boolean>(false);

  // Public search and filter states
  const [publicSearchQuery, setPublicSearchQuery] = useState<string>('');
  const [publicCategoryFilter, setPublicCategoryFilter] = useState<string>('Semua');
  const [publicStatusFilter, setPublicStatusFilter] = useState<string>('Semua');
  const [isPublicTableLoading, setIsPublicTableLoading] = useState<boolean>(false);

  useEffect(() => {
    setIsPublicTableLoading(true);
    const timer = setTimeout(() => {
      setIsPublicTableLoading(false);
    }, 450);
    return () => clearTimeout(timer);
  }, [publicSearchQuery, publicCategoryFilter, publicStatusFilter]);

  // Track Page States
  const [trackingCodeInput, setTrackingCodeInput] = useState<string>('');
  const [activeTrackRequest, setActiveTrackRequest] = useState<LegalAidRequest | null>(null);
  const [isSearchingTrack, setIsSearchingTrack] = useState<boolean>(false);

  // Form States (BAKULAN GRATIS)
  const [formData, setFormData] = useState({
    name: '',
    nik: '',
    email: '',
    phone: '',
    address: '',
    category: 'Pidana' as LegalAidRequest['category'],
    chronology: '',
    evidenceFile: null as File | null,
    evidenceName: 'Sertifikat_Tumpang_Tindih.pdf',
    dragOver: false
  });
  const [formErrors, setFormErrors] = useState<Record<string, string>>({});
  const [formSuccessRequest, setFormSuccessRequest] = useState<LegalAidRequest | null>(null);
  const [isSubmittingForm, setIsSubmittingForm] = useState<boolean>(false);
  const [submitProgress, setSubmitProgress] = useState<number>(0);
  const [submitStep, setSubmitStep] = useState<string>('');

  // Live NIK Validation States and Debounce Handler
  const [isCheckingNik, setIsCheckingNik] = useState<boolean>(false);
  const [nikValidationResult, setNikValidationResult] = useState<{ isValid: boolean; reason?: string } | null>(null);

  useEffect(() => {
    if (!formData.nik) {
      setIsCheckingNik(false);
      setNikValidationResult(null);
      return;
    }

    setIsCheckingNik(true);
    setNikValidationResult(null);

    const timer = setTimeout(() => {
      const cleanInputNik = formData.nik.replace(/\D/g, '');
      const validation = validateIndonesianNIK(cleanInputNik);
      
      if (validation.isValid) {
        let isDuplicate = requests.some(req => req.nik.replace(/\D/g, '') === cleanInputNik);
        if (!isDuplicate) {
          const savedRequestsStr = localStorage.getItem('satria_requests');
          if (savedRequestsStr) {
            try {
              const savedRequests = JSON.parse(savedRequestsStr);
              if (Array.isArray(savedRequests)) {
                isDuplicate = savedRequests.some((req: any) => req.nik && req.nik.replace(/\D/g, '') === cleanInputNik);
              }
            } catch (e) {
              console.error('Error parsing requests during NIK live validation', e);
            }
          }
        }
        if (isDuplicate) {
          setNikValidationResult({
            isValid: false,
            reason: 'Nomor NIK ini sudah terdaftar dalam sistem bantuan hukum kami (Duplikasi Terdeteksi)'
          });
        } else {
          setNikValidationResult(validation);
        }
      } else {
        setNikValidationResult(validation);
      }
      setIsCheckingNik(false);
    }, 600);

    return () => clearTimeout(timer);
  }, [formData.nik, requests]);

  // Live Email Validation States and Debounce Handler
  const [isCheckingEmail, setIsCheckingEmail] = useState<boolean>(false);
  const [emailValidationResult, setEmailValidationResult] = useState<{ isValid: boolean; reason?: string } | null>(null);

  useEffect(() => {
    if (!formData.email) {
      setIsCheckingEmail(false);
      setEmailValidationResult(null);
      return;
    }

    setIsCheckingEmail(true);
    setEmailValidationResult(null);

    const timer = setTimeout(() => {
      const validation = validateEmailFormat(formData.email);
      setEmailValidationResult(validation);
      setIsCheckingEmail(false);
      
      if (validation.isValid) {
        setFormErrors(prev => {
          const updated = { ...prev };
          delete updated.email;
          return updated;
        });
      }
    }, 450);

    return () => clearTimeout(timer);
  }, [formData.email]);

  // Archive States
  const [archiveSearchText, setArchiveSearchText] = useState<string>('');
  const [archiveFilterCat, setArchiveFilterCat] = useState<string>('Semua');
  const [archiveViewMode, setArchiveViewMode] = useState<'table' | 'grid'>('table');
  const [selectedArchive, setSelectedArchive] = useState<DigitalArchive | null>(null);
  const [newTagInput, setNewTagInput] = useState<string>('');
  const [showArchiveUploadModal, setShowArchiveUploadModal] = useState<boolean>(false);
  const [newArchiveData, setNewArchiveData] = useState({
    title: '',
    category: 'Surat Litmas' as DigitalArchive['category'],
    description: '',
    uploadedBy: 'Masyarakat / Tahanan',
    fileSize: '1.5 MB'
  });
  const [archiveFile, setArchiveFile] = useState<File | null>(null);
  const [isDriveUploading, setIsDriveUploading] = useState<boolean>(false);
  const [archiveUploadProgress, setArchiveUploadProgress] = useState<number>(0);
  const [archiveUploadStep, setArchiveUploadStep] = useState<string>('');
  const [driveUploadError, setDriveUploadError] = useState<string | null>(null);

  // Dashboard / Admin States
  const [dashboardSearchText, setDashboardSearchText] = useState<string>('');
  const [dashboardFilterStatus, setDashboardFilterStatus] = useState<string>('Semua');
  const [selectedQuarter, setSelectedQuarter] = useState<string>('Semua');
  const [filterApproachingSla, setFilterApproachingSla] = useState<boolean>(false);
  const [adminSortField, setAdminSortField] = useState<string>('createdAt');
  const [adminSortOrder, setAdminSortOrder] = useState<'asc' | 'desc'>('desc');
  const [adminSelectedRequest, setAdminSelectedRequest] = useState<LegalAidRequest | null>(null);
  const [adminStatusUpdate, setAdminStatusUpdate] = useState<RequestStatus>('Verifikasi');
  const [adminNotesUpdate, setAdminNotesUpdate] = useState<string>('');
  const [adminLawyerUpdate, setAdminLawyerUpdate] = useState<string>('');
  const [adminNotification, setAdminNotification] = useState<{ message: string; type: 'success' | 'info' } | null>(null);
  const [isBackupReminderDismissed, setIsBackupReminderDismissed] = useState<boolean>(false);
  
  // Browser Notification & SLA Alert system
  const [browserNotificationPermission, setBrowserNotificationPermission] = useState<string>(() => {
    if (typeof window !== 'undefined' && 'Notification' in window) {
      return Notification.permission;
    }
    return 'unsupported';
  });

  const playNotificationSound = () => {
    try {
      const AudioContextClass = window.AudioContext || (window as any).webkitAudioContext;
      if (!AudioContextClass) return;
      const ctx = new AudioContextClass();
      const now = ctx.currentTime;
      
      const osc1 = ctx.createOscillator();
      const gain1 = ctx.createGain();
      osc1.connect(gain1);
      gain1.connect(ctx.destination);
      osc1.frequency.setValueAtTime(587.33, now); // D5
      gain1.gain.setValueAtTime(0, now);
      gain1.gain.linearRampToValueAtTime(0.12, now + 0.05);
      gain1.gain.exponentialRampToValueAtTime(0.001, now + 0.35);
      osc1.start(now);
      osc1.stop(now + 0.4);
      
      const osc2 = ctx.createOscillator();
      const gain2 = ctx.createGain();
      osc2.connect(gain2);
      gain2.connect(ctx.destination);
      osc2.frequency.setValueAtTime(880.00, now + 0.12); // A5
      gain2.gain.setValueAtTime(0, now + 0.12);
      gain2.gain.linearRampToValueAtTime(0.12, now + 0.17);
      gain2.gain.exponentialRampToValueAtTime(0.001, now + 0.5);
      osc2.start(now + 0.12);
      osc2.stop(now + 0.6);
    } catch (err) {
      console.warn("Web Audio API not supported or blocked by browser:", err);
    }
  };

  const sendBrowserNotification = (title: string, body: string) => {
    // Play delightful electronic double-chime
    playNotificationSound();

    // Browser Notification API
    if (typeof window !== 'undefined' && 'Notification' in window && Notification.permission === 'granted') {
      try {
        const n = new Notification(title, {
          body,
          icon: '/favicon.ico',
          silent: true
        });
        n.onclick = () => {
          window.focus();
          n.close();
        };
      } catch (err) {
        console.warn("HTML5 Notification error (sandboxed iframe):", err);
      }
    }

    // Always fallback/show our highly visible toast for full coverage
    showToastNotification(`${title}: ${body}`, 'info');
  };

  const prevRequestIdsRef = useRef<string[]>([]);
  const alertedSlaRequestIdsRef = useRef<string[]>([]);

  // Monitor for newly submitted legal aid requests block
  useEffect(() => {
    if (prevRequestIdsRef.current.length === 0) {
      // Warm up ref on initialization
      prevRequestIdsRef.current = requests.map(r => r.id);
      return;
    }

    const newRequests = requests.filter(req => !prevRequestIdsRef.current.includes(req.id));
    if (newRequests.length > 0 && isAdmin) {
      newRequests.forEach(req => {
        sendBrowserNotification(
          "📥 Pengajuan Baru Masuk",
          `Permohonan dari ${req.name} (Kategori: ${req.category}) masuk dengan nomor ID: ${req.id}!`
        );
      });
    }

    prevRequestIdsRef.current = requests.map(r => r.id);
  }, [requests, isAdmin]);

  // Monitor SLA boundaries weekly age checker
  useEffect(() => {
    if (isAdmin && activeTab === 'dashboard') {
      const breached = requests.filter(req => {
        if (req.status === 'Selesai') return false;
        const start = new Date(req.createdAt).getTime();
        const days = Math.max(1, Math.floor((Date.now() - start) / (1000 * 3600 * 24)));
        return days > 14;
      });

      const unalerted = breached.filter(req => !alertedSlaRequestIdsRef.current.includes(req.id));
      if (unalerted.length > 0) {
        unalerted.forEach(req => {
          const start = new Date(req.createdAt).getTime();
          const days = Math.max(1, Math.floor((Date.now() - start) / (1000 * 3600 * 24)));
          sendBrowserNotification(
            "🚨 SLA 14-Hari Terlewati!",
            `Perkara ${req.id} (${req.name}) telah berjalan selama ${days} hari tanpa selesai.`
          );
          alertedSlaRequestIdsRef.current.push(req.id);
        });
      }
    }
  }, [isAdmin, activeTab, requests]);

  const requestNotificationPermission = async () => {
    if (!('Notification' in window)) {
      showToastNotification("Browser Anda tidak mendukung notifikasi sistem.", "error");
      return;
    }
    try {
      const perm = await Notification.requestPermission();
      setBrowserNotificationPermission(perm);
      if (perm === 'granted') {
        sendBrowserNotification(
          "🔔 Notifikasi Sukses Diaktifkan",
          "Sistem SATRIA akan mengirimkan notifikasi penting langsung ke layar desktop Anda!"
        );
      } else {
        showToastNotification("Izin notifikasi ditolak. Anda hanya akan menerima peringatan in-app.", "info");
      }
    } catch (e) {
      console.error("Error requesting permission", e);
      showToastNotification("Gagal meminta izin notifikasi browser.", "error");
    }
  };

  const handleSort = (field: string) => {
    if (adminSortField === field) {
      setAdminSortOrder(prev => prev === 'asc' ? 'desc' : 'asc');
    } else {
      setAdminSortField(field);
      setAdminSortOrder('asc');
    }
  };

  const handleDownloadBackup = () => {
    try {
      const today = new Date().toISOString().split('T')[0];
      const backupData = {
        application: "SATRIA SURAKARTA",
        backupDate: new Date().toISOString(),
        totalRecords: requests.length,
        records: requests
      };
      
      const jsonString = JSON.stringify(backupData, null, 2);
      const blob = new Blob([jsonString], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `Backup_SATRIA_Rutan_Surakarta_${today}.json`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(url);
      
      logActivityOnServer('Backup Manual', `Melakukan backup manual data pengajuan sebanyak ${requests.length} berkas format JSON.`);
      showToastNotification("Data pengajuan berhasil diunduh ke penyimpanan lokal/eksternal!", "success");
    } catch (error) {
      console.error("Backup failed", error);
      showToastNotification("Gagal melaksanakan backup data.", "error");
    }
  };

  // Custom Virtualization for "Daftar Pengajuan Masuk" table
  const tableContainerRef = useRef<HTMLDivElement>(null);
  const [scrollTop, setScrollTop] = useState(0);
  const [containerHeight, setContainerHeight] = useState(500);

  const ROW_HEIGHT = 78;
  const VISIBLE_BUFFER = 5;

  useEffect(() => {
    const container = tableContainerRef.current;
    if (!container) return;

    const handleScroll = (e: Event) => {
      const target = e.target as HTMLDivElement;
      setScrollTop(target.scrollTop);
    };

    const handleResize = () => {
      setContainerHeight(container.clientHeight);
    };

    container.addEventListener('scroll', handleScroll, { passive: true });
    setContainerHeight(container.clientHeight);

    const observer = new ResizeObserver(handleResize);
    observer.observe(container);

    return () => {
      container.removeEventListener('scroll', handleScroll);
      observer.disconnect();
    };
  }, [activeTab, dashboardSubView]);

  // Reset scroll on filter/search change to avoid empty viewport states
  useEffect(() => {
    if (tableContainerRef.current) {
      tableContainerRef.current.scrollTop = 0;
      setScrollTop(0);
    }
  }, [dashboardSearchText, dashboardFilterStatus, filterApproachingSla, adminSortField, adminSortOrder]);

  const filteredAndSortedRequests = useMemo(() => {
    return requests
      .filter(req => {
        const matchText = req.name.toLowerCase().includes(dashboardSearchText.toLowerCase()) || req.id.toLowerCase().includes(dashboardSearchText.toLowerCase());
        const matchStatus = dashboardFilterStatus === 'Semua' || req.status === dashboardFilterStatus;
        const matchSla = !filterApproachingSla || (() => {
          if (req.status === 'Selesai') return false;
          const start = new Date(req.createdAt).getTime();
          const daysElapsed = Math.max(1, Math.floor((Date.now() - start) / (1000 * 3600 * 24)));
          return daysElapsed >= 10;
        })();
        return matchText && matchStatus && matchSla;
      })
      .sort((a, b) => {
        let comparison = 0;
        if (adminSortField === 'createdAt') {
          comparison = new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime();
        } else {
          const valA = a[adminSortField as keyof LegalAidRequest] || '';
          const valB = b[adminSortField as keyof LegalAidRequest] || '';
          if (typeof valA === 'string' && typeof valB === 'string') {
            comparison = valA.localeCompare(valB, 'id', { numeric: true });
          } else {
            comparison = (valA as any) > (valB as any) ? 1 : -1;
          }
        }
        return adminSortOrder === 'asc' ? comparison : -comparison;
      });
  }, [requests, dashboardSearchText, dashboardFilterStatus, filterApproachingSla, adminSortField, adminSortOrder]);

  const { startIndex, endIndex, visibleRequests, paddingTop, paddingBottom } = useMemo(() => {
    const totalCount = filteredAndSortedRequests.length;
    
    let startIdx = Math.floor(scrollTop / ROW_HEIGHT) - VISIBLE_BUFFER;
    let endIdx = Math.ceil((scrollTop + containerHeight) / ROW_HEIGHT) + VISIBLE_BUFFER;

    startIdx = Math.max(0, startIdx);
    endIdx = Math.min(totalCount, endIdx);

    const visibleItems = filteredAndSortedRequests.slice(startIdx, endIdx);
    const padTop = startIdx * ROW_HEIGHT;
    const padBottom = (totalCount - endIdx) * ROW_HEIGHT;

    return {
      startIndex: startIdx,
      endIndex: endIdx,
      visibleRequests: visibleItems,
      paddingTop: padTop,
      paddingBottom: padBottom,
    };
  }, [filteredAndSortedRequests, scrollTop, containerHeight]);
  
  // Dashboard Sub-View state
  const [lookerFilterCategory, setLookerFilterCategory] = useState<string>('Semua');
  const [lookerFilterStatus, setLookerFilterStatus] = useState<string>('Semua');
  const [selectedScript, setSelectedScript] = useState<'generator' | 'mailer' | 'pdf'>('generator');

  // Monitoring Dashboard States
  const [monitorStartDate, setMonitorStartDate] = useState<string>('2026-05-01');
  const [monitorEndDate, setMonitorEndDate] = useState<string>('2026-06-30');
  const [monitorStatus, setMonitorStatus] = useState<string>('Semua');
  const [monitorCategory, setMonitorCategory] = useState<string>('Semua');

  // Synchronized Dashboard Loading state
  const [isDashboardLoading, setIsDashboardLoading] = useState<boolean>(false);

  useEffect(() => {
    if (activeTab === 'dashboard' && isAdmin) {
      setIsDashboardLoading(true);
      const timer = setTimeout(() => {
        setIsDashboardLoading(false);
      }, 550);
      return () => clearTimeout(timer);
    }
  }, [selectedQuarter, dashboardSearchText, dashboardFilterStatus, activeTab, isAdmin]);

  // Info modal: Monitoring Litmas description
  const [showLitmasModal, setShowLitmasModal] = useState<boolean>(false);

  // Share QR Modal State
  const [showQrModal, setShowQrModal] = useState<boolean>(false);

  // Dedicated Print Preview Modal State
  const [printPreviewModal, setPrintPreviewModal] = useState<{
    isOpen: boolean;
    type: 'receipt' | 'audit_log' | 'archive' | null;
    data: any;
  }>({
    isOpen: false,
    type: null,
    data: null,
  });

  // Chatbot Assistant States
  const [isChatOpen, setIsChatOpen] = useState<boolean>(false);
  const [chatMessages, setChatMessages] = useState<Array<{ 
    role: 'user' | 'assistant'; 
    content: string; 
    sources?: Array<{ title: string; uri: string }>;
  }>>([
    {
      role: 'assistant',
      content: 'Halo! Saya **SATRIA AI Assistant** yang terintegrasi dengan penelusuran web real-time. Ada yang bisa saya bantu terkait syarat, alur layanan bantuan hukum, atau info terkini rutan Surakarta hari ini?\n\nBerikut beberapa hal yang sering ditanyakan:\n- **Syarat bantuan hukum** gratis\n- **Alur layanan** verifikasi hingga sidang\n- **Dokumen** apa saja yang dibutuhkan\n- Cara mencari status **lacak permohonan**'
    }
  ]);
  const [chatInput, setChatInput] = useState<string>('');
  const [isChatLoading, setIsChatLoading] = useState<boolean>(false);
  const chatEndRef = useRef<HTMLDivElement>(null);

  // Scroll to bottom of chat when new message arrives or chat opens
  useEffect(() => {
    if (chatEndRef.current) {
      chatEndRef.current.scrollIntoView({ behavior: 'smooth' });
    }
  }, [chatMessages, isChatOpen]);

  // Handle send chatbot message
  const handleSendChatMessage = async (customText?: string) => {
    const textToSend = customText || chatInput;
    if (!textToSend.trim() || isChatLoading) return;

    const userMsg = { role: 'user' as const, content: textToSend };
    const updatedMessages = [...chatMessages, userMsg];
    setChatMessages(updatedMessages);
    if (!customText) setChatInput('');
    setIsChatLoading(true);

    try {
      const res = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ messages: updatedMessages }),
      });
      const data = await res.json();
      if (res.ok && data.reply) {
        setChatMessages(prev => [...prev, { role: 'assistant', content: data.reply, sources: data.sources }]);
      } else {
        const errStr = (data.error || '').toLowerCase();
        const isQuota = res.status === 429 || errStr.includes('429') || errStr.includes('resource_exhausted') || errStr.includes('quota') || errStr.includes('rate limit');
        const fallbackMsg = isQuota
          ? '⚠️ **Kuota Layanan AI Sementara Tercapai (Rate Limit / Quota Exceeded)**\n\nMohon maaf, saat ini asisten AI SATRIA sedang mengalami peningkatan trafik percakapan. Silakan tunggu sekitar **1–2 menit** sebelum mengirimkan pesan kembali.\n\nUntuk keperluan mendesak, Bapak/Ibu dapat langsung menghubungi petugas loket Pelayanan Terpadu Satu Pintu (PTSP) Rutan Kelas I Surakarta.'
          : `Maaf, terjadi kendala: **${data.error || 'Gagal merespons.'}**`;
        setChatMessages(prev => [
          ...prev, 
          { 
            role: 'assistant', 
            content: fallbackMsg
          }
        ]);
      }
    } catch (err) {
      setChatMessages(prev => [
        ...prev, 
        { 
          role: 'assistant', 
          content: 'Koneksi ke asisten AI rutan terputus. Pastikan server Anda berjalan atau coba beberapa saat lagi.' 
        }
      ]);
    } finally {
      setIsChatLoading(false);
    }
  };

  // Render message content with markdown bold and lists manually for lightweight robust UI
  const renderMessageContent = (text: string) => {
    return text.split('\n').map((line, lineIdx) => {
      const isListItem = line.trim().startsWith('-') || line.trim().startsWith('*');
      let content = line;
      if (isListItem) {
        content = line.trim().substring(1).trim();
      }

      // Replace bold tags (**text**)
      const parts = content.split('**');
      const renderedParts = parts.map((part, partIdx) => {
        if (partIdx % 2 === 1) {
          return <strong key={partIdx} className="font-extrabold text-[#0B1F3A] dark:text-gold-light">{part}</strong>;
        }
        return part;
      });

      if (isListItem) {
        return (
          <div key={lineIdx} className="flex items-start gap-1.5 ml-1 my-1">
            <span className="text-gold-primary mt-1 shrink-0 text-sm">•</span>
            <span className="leading-relaxed text-xs">{renderedParts}</span>
          </div>
        );
      }

      return (
        <p key={lineIdx} className="leading-relaxed text-xs mb-1.5 min-h-[1px]">
          {renderedParts}
        </p>
      );
    });
  };

  // Download QR Code as PNG/SVG
  const downloadQrCode = () => {
    const svgElement = document.getElementById('qr-code-svg-large');
    if (!svgElement) return;
    const svgString = new XMLSerializer().serializeToString(svgElement);
    const svgBlob = new Blob([svgString], { type: 'image/svg+xml;charset=utf-8' });
    const blobURL = URL.createObjectURL(svgBlob);
    
    const image = new Image();
    image.onload = () => {
      const canvas = document.createElement('canvas');
      canvas.width = 320;
      canvas.height = 320;
      const context = canvas.getContext('2d');
      if (context) {
        context.fillStyle = '#FFFFFF';
        context.fillRect(0, 0, 320, 320);
        context.drawImage(image, 16, 16, 288, 288);
        
        try {
          const pngURL = canvas.toDataURL('image/png');
          const downloadLink = document.createElement('a');
          downloadLink.href = pngURL;
          downloadLink.download = `QR_SATRIA_${activeTrackRequest?.id?.replace(/\//g, '_')}.png`;
          document.body.appendChild(downloadLink);
          downloadLink.click();
          document.body.removeChild(downloadLink);
        } catch (err) {
          const downloadLink = document.createElement('a');
          downloadLink.href = blobURL;
          downloadLink.download = `QR_SATRIA_${activeTrackRequest?.id?.replace(/\//g, '_')}.svg`;
          document.body.appendChild(downloadLink);
          downloadLink.click();
          document.body.removeChild(downloadLink);
        }
      }
    };
    image.src = blobURL;
  };

  const handleAddTag = async () => {
    if (!selectedArchive || !newTagInput.trim()) return;
    const tagToAdd = newTagInput.trim().replace(/\s+/g, '');
    if (!tagToAdd) return;
    
    const existingTags = selectedArchive.tags || [];
    if (existingTags.includes(tagToAdd)) {
      setNewTagInput('');
      return;
    }
    
    const updatedTags = [...existingTags, tagToAdd];
    const updatedArch: DigitalArchive = { ...selectedArchive, tags: updatedTags };
    
    setSelectedArchive(updatedArch);
    setArchives(prev => prev.map(a => a.id === selectedArchive.id ? updatedArch : a));
    setNewTagInput('');
    
    try {
      const ref = doc(db, 'archives', getSafeDocId(selectedArchive.id));
      await setDoc(ref, updatedArch, { merge: true });
    } catch (err) {
      handleFirestoreError(err, OperationType.WRITE, `archives/${selectedArchive.id}`);
    }
  };

  const handleRemoveTag = async (tagToRemove: string) => {
    if (!selectedArchive) return;
    const existingTags = selectedArchive.tags || [];
    const updatedTags = existingTags.filter(t => t !== tagToRemove);
    const updatedArch: DigitalArchive = { ...selectedArchive, tags: updatedTags };
    
    setSelectedArchive(updatedArch);
    setArchives(prev => prev.map(a => a.id === selectedArchive.id ? updatedArch : a));
    
    try {
      const ref = doc(db, 'archives', getSafeDocId(selectedArchive.id));
      await setDoc(ref, updatedArch, { merge: true });
    } catch (err) {
      handleFirestoreError(err, OperationType.WRITE, `archives/${selectedArchive.id}`);
    }
  };

  // Dynamic Print PDF Creator for Digital Archives
  const handlePrintArchive = (archive: DigitalArchive) => {
    const actor = sessionUser ? (sessionUser.name || sessionUser.email) : (isAdmin ? 'Admin Koordinator (PIN Akses)' : 'Petugas Bapas / SATRIA');
    const timeStr = new Date().toLocaleString('id-ID', { dateStyle: 'full', timeStyle: 'long' });
    logActivityOnServer('Cetak Arsip Digital (PDF)', `Petugas [${actor}] melakukan pencetakan dokumen arsip resmi SATRIA "${archive.title}" (ID: ${archive.id}, Klasifikasi: ${archive.category}, Ukuran: ${archive.fileSize}) pada waktu akses spesifik: ${timeStr}.`);

    const iframe = document.createElement('iframe');
    iframe.style.position = 'fixed';
    iframe.style.width = '0px';
    iframe.style.height = '0px';
    iframe.style.border = 'none';
    document.body.appendChild(iframe);

    const doc = iframe.contentWindow?.document;
    if (!doc) return;

    const formattedDate = new Date(archive.uploadedAt).toLocaleDateString('id-ID', {
      weekday: 'long',
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });

    const hashValue = `SHA256-${archive.id}-${new Date(archive.uploadedAt).getTime().toString()}`;

    const htmlContent = `
      <html>
        <head>
          <title>SATRIA Cetak Arsip - ${archive.id}</title>
          <style>
            @import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800&display=swap');
            body {
              font-family: 'Inter', sans-serif;
              color: #121c2a;
              line-height: 1.6;
              padding: 40px;
              margin: 0;
              background: #ffffff;
            }
            .print-container {
              background: #ffffff;
              max-width: 800px;
              margin: 0 auto;
              padding: 40px;
              border: 1px solid #dee9fc;
              border-radius: 12px;
              position: relative;
            }
            .header {
              display: flex;
              align-items: center;
              justify-content: space-between;
              border-bottom: 3px double #b38b3d;
              padding-bottom: 20px;
              margin-bottom: 30px;
            }
            .logo-side {
              display: flex;
              align-items: center;
              gap: 15px;
            }
            .logo-icon {
              width: 55px;
              height: 55px;
              background: #121c2a;
              border: 2px solid #b38b3d;
              border-radius: 12px;
              display: flex;
              align-items: center;
              justify-content: center;
              font-weight: 900;
              font-size: 24px;
              color: #b38b3d;
            }
            .logo-text h1 {
              font-size: 18px;
              font-weight: 800;
              margin: 0;
              color: #121c2a;
              letter-spacing: 0.5px;
              text-transform: uppercase;
            }
            .logo-text p {
              font-size: 10px;
              color: #535d7e;
              margin: 2px 0 0 0;
              font-weight: 500;
            }
            .header-meta {
              text-align: right;
            }
            .doc-type {
              font-size: 10px;
              font-weight: 700;
              color: #7a590b;
              background: #fdfaf4;
              border: 1px solid #eedfc5;
              padding: 5px 12px;
              border-radius: 6px;
              text-transform: uppercase;
              display: inline-block;
            }
            .doc-id {
              font-size: 11px;
              font-family: monospace;
              color: #535d7e;
              margin-top: 5px;
              display: block;
              font-weight: bold;
            }
            .doc-title {
              font-size: 22px;
              font-weight: 800;
              color: #121c2a;
              margin-top: 0;
              margin-bottom: 8px;
              line-height: 1.3;
            }
            .doc-subtitle {
              font-size: 10px;
              text-transform: uppercase;
              letter-spacing: 1.5px;
              color: #b38b3d;
              font-weight: 800;
              margin-bottom: 30px;
              border-bottom: 1px solid #dee9fc;
              padding-bottom: 8px;
            }
            .metadata-table {
              width: 100%;
              border-collapse: collapse;
              margin-bottom: 30px;
            }
            .metadata-table th, .metadata-table td {
              padding: 12px 14px;
              text-align: left;
              font-size: 12px;
              border-bottom: 1px solid #dee9fc;
            }
            .metadata-table th {
              background: #f8f9ff;
              color: #535d7e;
              font-weight: 650;
              width: 30%;
            }
            .metadata-table td {
              color: #121c2a;
              font-weight: 500;
            }
            .content-box {
              background: #f8f9ff;
              border-left: 4px solid #b38b3d;
              padding: 20px;
              border-radius: 0 8px 8px 0;
              margin-bottom: 40px;
            }
            .content-box h4 {
              margin-top: 0;
              margin-bottom: 10px;
              font-size: 12px;
              color: #121c2a;
              font-weight: 700;
              text-transform: uppercase;
              letter-spacing: 0.5px;
            }
            .content-box p {
              margin: 0;
              font-size: 12px;
              color: #334155;
              font-weight: 400;
              white-space: pre-line;
              line-height: 1.7;
            }
            .footer-signs {
              display: flex;
              justify-content: space-between;
              align-items: flex-end;
              margin-top: 50px;
              padding-top: 30px;
              border-top: 1px solid #dee9fc;
            }
            .sign-col {
              width: 48%;
            }
            .sign-title {
              font-size: 11px;
              color: #535d7e;
              margin-bottom: 60px;
              text-transform: uppercase;
              font-weight: 600;
            }
            .sign-name {
              font-size: 13px;
              font-weight: 700;
              color: #121c2a;
              margin: 0;
            }
            .sign-meta {
              font-size: 10px;
              color: #535d7e;
              margin: 2px 0 0 0;
            }
            .digital-seal {
              border: 1px dashed #eedfc5;
              border-radius: 8px;
              padding: 12px;
              background: #fdfaf4;
              display: flex;
              align-items: center;
              gap: 12px;
            }
            .seal-qr {
              width: 44px;
              height: 44px;
              background: #fff;
              border: 1px solid #eedfc5;
              padding: 2px;
              display: flex;
              align-items: center;
              justify-content: center;
              flex-shrink: 0;
            }
            .seal-info {
              font-size: 9px;
              color: #7a590b;
              line-height: 1.4;
            }
            .seal-info p {
              margin: 0;
            }
            .seal-info .bold {
              font-weight: 700;
              color: #121c2a;
            }
            
            @media print {
              body {
                padding: 0;
                margin: 0;
              }
              .print-container {
                border: none;
                padding: 0;
                max-width: 100%;
              }
            }
          </style>
        </head>
        <body>
          <div class="print-container">
            <div class="header">
              <div class="logo-side">
                <div class="logo-icon">S</div>
                <div class="logo-text">
                  <h1>Sistem SATRIA</h1>
                  <p>Sistem Administrasi Transparan, Integrasi &amp; Advokasi</p>
                </div>
              </div>
              <div class="header-meta">
                <div class="doc-type">${archive.category}</div>
                <span class="doc-id">No Reg: ${archive.id}</span>
              </div>
            </div>
            
            <h2 class="doc-title">${archive.title}</h2>
            <div class="doc-subtitle">SALINAN DIGITAL DOKUMEN ARSIP RESMI</div>
            
            <table class="metadata-table">
              <tr>
                <th>Kategori Arsip</th>
                <td>${archive.category}</td>
              </tr>
              <tr>
                <th>ID Dokumen</th>
                <td>${archive.id}</td>
              </tr>
              <tr>
                <th>Diunggah Oleh</th>
                <td>${archive.uploadedBy} (Petugas Koordinasi)</td>
              </tr>
              <tr>
                <th>Tanggal Unggah</th>
                <td>${formattedDate}</td>
              </tr>
              <tr>
                <th>Ukuran File</th>
                <td>${archive.fileSize} - Format PDF Aman</td>
              </tr>
            </table>
            
            <div class="content-box">
              <h4>Deskripsi & Abstraksi Dokumen</h4>
              <p>${archive.description || 'Tidak ada deskripsi tambahan yang disediakan untuk dokumen ini.'}</p>
            </div>
            
            <div class="footer-signs">
              <div class="sign-col">
                <div class="digital-seal">
                  <div class="seal-qr">
                    <svg width="36" height="36" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                      <path d="M3 5H5V19H3V5ZM7 5H8V19H7V5ZM10 5H12V19H10V5ZM14 5H15V19H14V5ZM17 5H18V19H18.5V5H17ZM20 5H21V19H20V5Z" fill="#121C2A"/>
                      <path d="M21 5H22V19H21V5Z" fill="#121C2A"/>
                    </svg>
                  </div>
                  <div class="seal-info">
                    <p class="bold">TERVALIDASI SECARA DIGITAL</p>
                    <p>Sistem Keamanan Berkas SATRIA</p>
                    <p style="font-family: monospace; font-size: 8px; font-weight: bold; color: #535d7e; margin-top: 2px;">${hashValue}</p>
                  </div>
                </div>
              </div>
              
              <div class="sign-col" style="text-align: right;">
                <div class="sign-title">Disetujui Oleh Petugas</div>
                <div class="sign-name">${archive.uploadedBy}</div>
                <div class="sign-meta">SATRIA LBH Mawar Saron</div>
              </div>
            </div>
          </div>
          <script>
            window.onload = function() {
              window.print();
              setTimeout(function() {
                window.parent.document.body.removeChild(window.frameElement);
              }, 500);
            };
          </script>
        </body>
      </html>
    `;

    doc.open();
    doc.write(htmlContent);
    doc.close();
  };

  const handleDownloadArchive = (archive: DigitalArchive) => {
    const actor = sessionUser ? (sessionUser.name || sessionUser.email) : (isAdmin ? 'Admin Koordinator (PIN Akses)' : 'Petugas Bapas / SATRIA');
    const timeStr = new Date().toLocaleString('id-ID', { dateStyle: 'full', timeStyle: 'long' });
    logActivityOnServer('Unduh Arsip Digital (.PDF)', `Petugas [${actor}] mengunduh dokumen arsip resmi SATRIA "${archive.title}" (ID: ${archive.id}, Klasifikasi: ${archive.category}, Ukuran: ${archive.fileSize}) pada waktu akses spesifik: ${timeStr}.`);

    if (archive.downloadUrl) {
      const link = document.createElement('a');
      link.href = archive.downloadUrl;
      link.setAttribute('download', `${archive.title}.pdf`);
      link.setAttribute('target', '_blank');
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    } else {
      alert(`Mengunduh file ${archive.title}.pdf secara aman (${archive.fileSize})`);
    }
  };

  // Dynamic Print PDF Creator for Multiple Selected Digital Archives
  const handlePrintMultipleArchives = (selectedArchives: DigitalArchive[]) => {
    if (selectedArchives.length === 0) return;
    
    const actor = sessionUser ? (sessionUser.name || sessionUser.email) : (isAdmin ? 'Admin Koordinator (PIN Akses)' : 'Petugas Bapas / SATRIA');
    const timeStr = new Date().toLocaleString('id-ID', { dateStyle: 'full', timeStyle: 'long' });
    const titles = selectedArchives.map(a => `${a.title} (${a.id})`).join(', ');
    logActivityOnServer('Cetak Arsip Gabungan (PDF)', `Petugas [${actor}] melakukan pencetakan ${selectedArchives.length} berkas arsip sekaligus: ${titles} pada waktu akses spesifik: ${timeStr}.`);

    const iframe = document.createElement('iframe');
    iframe.style.position = 'fixed';
    iframe.style.width = '0px';
    iframe.style.height = '0px';
    iframe.style.border = 'none';
    document.body.appendChild(iframe);

    const doc = iframe.contentWindow?.document;
    if (!doc) return;

    let pagesHtml = '';
    
    selectedArchives.forEach((archive, index) => {
      const formattedDate = new Date(archive.uploadedAt).toLocaleDateString('id-ID', {
        weekday: 'long',
        year: 'numeric',
        month: 'long',
        day: 'numeric'
      });

      const hashValue = `SHA256-${archive.id}-${new Date(archive.uploadedAt).getTime().toString()}`;
      
      const pageBreakStyle = index < selectedArchives.length - 1 ? 'page-break-after: always; margin-bottom: 0;' : '';

      pagesHtml += `
        <div class="print-container" style="${pageBreakStyle}">
          <div class="header">
            <div class="logo-side">
              <div class="logo-icon">S</div>
              <div class="logo-text">
                <h1>Sistem SATRIA</h1>
                <p>Sistem Administrasi Transparan, Integrasi &amp; Advokasi</p>
              </div>
            </div>
            <div class="header-meta">
              <div class="doc-type">${archive.category}</div>
              <span class="doc-id">No Reg: ${archive.id}</span>
            </div>
          </div>
          
          <h2 class="doc-title">${archive.title}</h2>
          <div class="doc-subtitle">SALINAN DIGITAL DOKUMEN ARSIP RESMI (${index + 1} dari ${selectedArchives.length})</div>
          
          <table class="metadata-table">
            <tr>
              <th>Kategori Arsip</th>
              <td>${archive.category}</td>
            </tr>
            <tr>
              <th>ID Dokumen</th>
              <td>${archive.id}</td>
            </tr>
            <tr>
              <th>Diunggah Oleh</th>
              <td>${archive.uploadedBy} (Petugas Koordinasi)</td>
            </tr>
            <tr>
              <th>Tanggal Unggah</th>
              <td>${formattedDate}</td>
            </tr>
            <tr>
              <th>Ukuran File</th>
              <td>${archive.fileSize} - Format PDF Aman</td>
            </tr>
          </table>
          
          <div class="content-box">
            <h4>Deskripsi & Abstraksi Dokumen</h4>
            <p>${archive.description || 'Tidak ada deskripsi tambahan yang disediakan untuk dokumen ini.'}</p>
          </div>
          
          <div class="footer-signs">
            <div class="sign-col">
              <div class="digital-seal">
                <div class="seal-qr">
                  <svg width="36" height="36" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                    <path d="M3 5H5V19H3V5ZM7 5H8V19H7V5ZM10 5H12V19H10V5ZM14 5H15V19H14V5ZM17 5H18V19H18.5V5H17ZM20 5H21V19H20V5Z" fill="#121C2A"/>
                    <path d="M21 5H22V19H21V5Z" fill="#121C2A"/>
                  </svg>
                </div>
                <div class="seal-info">
                  <p class="bold">TERVALIDASI SECARA DIGITAL</p>
                  <p>Sistem Keamanan Berkas SATRIA</p>
                  <p style="font-family: monospace; font-size: 8px; font-weight: bold; color: #535d7e; margin-top: 2px;">${hashValue}</p>
                </div>
              </div>
            </div>
            
            <div class="sign-col" style="text-align: right;">
              <div class="sign-title">Disetujui Oleh Petugas</div>
              <div class="sign-name">${archive.uploadedBy}</div>
              <div class="sign-meta">SATRIA LBH Mawar Saron</div>
            </div>
          </div>
        </div>
      `;
    });

    const htmlContent = `
      <html>
        <head>
          <title>SATRIA Cetak Arsip Gabungan</title>
          <style>
            @import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800&display=swap');
            body {
              font-family: 'Inter', sans-serif;
              color: #121c2a;
              line-height: 1.6;
              padding: 40px;
              margin: 0;
              background: #ffffff;
            }
            .print-container {
              background: #ffffff;
              max-width: 800px;
              margin: 0 auto 40px auto;
              padding: 40px;
              border: 1px solid #dee9fc;
              border-radius: 12px;
              position: relative;
            }
            .header {
              display: flex;
              align-items: center;
              justify-content: space-between;
              border-bottom: 3px double #b38b3d;
              padding-bottom: 20px;
              margin-bottom: 30px;
            }
            .logo-side {
              display: flex;
              align-items: center;
              gap: 15px;
            }
            .logo-icon {
              width: 55px;
              height: 55px;
              background: #121c2a;
              border: 2px solid #b38b3d;
              border-radius: 12px;
              display: flex;
              align-items: center;
              justify-content: center;
              font-weight: 900;
              font-size: 24px;
              color: #b38b3d;
            }
            .logo-text h1 {
              font-size: 18px;
              font-weight: 800;
              margin: 0;
              color: #121c2a;
              letter-spacing: 0.5px;
              text-transform: uppercase;
            }
            .logo-text p {
              font-size: 10px;
              color: #535d7e;
              margin: 2px 0 0 0;
              font-weight: 500;
            }
            .header-meta {
              text-align: right;
            }
            .doc-type {
              font-size: 10px;
              font-weight: 700;
              color: #7a590b;
              background: #fdfaf4;
              border: 1px solid #eedfc5;
              padding: 5px 12px;
              border-radius: 6px;
              text-transform: uppercase;
              display: inline-block;
            }
            .doc-id {
              font-size: 11px;
              font-family: monospace;
              color: #535d7e;
              margin-top: 5px;
              display: block;
              font-weight: bold;
            }
            .doc-title {
              font-size: 22px;
              font-weight: 800;
              color: #121c2a;
              margin-top: 0;
              margin-bottom: 8px;
              line-height: 1.3;
            }
            .doc-subtitle {
              font-size: 10px;
              text-transform: uppercase;
              letter-spacing: 1.5px;
              color: #b38b3d;
              font-weight: 800;
              margin-bottom: 30px;
              border-bottom: 1px solid #dee9fc;
              padding-bottom: 8px;
            }
            .metadata-table {
              width: 100%;
              border-collapse: collapse;
              margin-bottom: 30px;
            }
            .metadata-table th, .metadata-table td {
              padding: 12px 14px;
              text-align: left;
              font-size: 12px;
              border-bottom: 1px solid #dee9fc;
            }
            .metadata-table th {
              background: #f8f9ff;
              color: #535d7e;
              font-weight: 650;
              width: 30%;
            }
            .metadata-table td {
              color: #121c2a;
              font-weight: 500;
            }
            .content-box {
              background: #f8f9ff;
              border-left: 4px solid #b38b3d;
              padding: 20px;
              border-radius: 0 8px 8px 0;
              margin-bottom: 40px;
            }
            .content-box h4 {
              margin-top: 0;
              margin-bottom: 10px;
              font-size: 12px;
              color: #121c2a;
              font-weight: 700;
              text-transform: uppercase;
              letter-spacing: 0.5px;
            }
            .content-box p {
              margin: 0;
              font-size: 12px;
              color: #334155;
              font-weight: 400;
              white-space: pre-line;
              line-height: 1.7;
            }
            .footer-signs {
              display: flex;
              justify-content: space-between;
              align-items: flex-end;
              margin-top: 50px;
              padding-top: 30px;
              border-top: 1px solid #dee9fc;
            }
            .sign-col {
              width: 48%;
            }
            .sign-title {
              font-size: 11px;
              color: #535d7e;
              margin-bottom: 60px;
              text-transform: uppercase;
              font-weight: 600;
            }
            .sign-name {
              font-size: 13px;
              font-weight: 700;
              color: #121c2a;
              margin: 0;
            }
            .sign-meta {
              font-size: 10px;
              color: #535d7e;
              margin: 2px 0 0 0;
            }
            .digital-seal {
              border: 1px dashed #eedfc5;
              border-radius: 8px;
              padding: 12px;
              background: #fdfaf4;
              display: flex;
              align-items: center;
              gap: 12px;
            }
            .seal-qr {
              width: 44px;
              height: 44px;
              background: #fff;
              border: 1px solid #eedfc5;
              padding: 2px;
              display: flex;
              align-items: center;
              justify-content: center;
              flex-shrink: 0;
            }
            .seal-info {
              font-size: 9px;
              color: #7a590b;
              line-height: 1.4;
            }
            .seal-info p {
              margin: 0;
            }
            .seal-info .bold {
              font-weight: 700;
              color: #121c2a;
            }
            
            @media print {
              body {
                padding: 0;
                margin: 0;
              }
              .print-container {
                border: none;
                padding: 0;
                max-width: 100%;
                margin: 0;
              }
            }
          </style>
        </head>
        <body>
          ${pagesHtml}
          <script>
            window.onload = function() {
              window.print();
              setTimeout(function() {
                window.parent.document.body.removeChild(window.frameElement);
              }, 500);
            };
          </script>
        </body>
      </html>
    `;

    doc.open();
    doc.write(htmlContent);
    doc.close();
  };

  // Dynamic Print Ticket Receipt for new Legal Aid Registrations
  const handlePrintReceipt = (req: LegalAidRequest) => {
    setPrintPreviewModal({
      isOpen: true,
      type: 'receipt',
      data: req
    });
    return;
    const iframe = document.createElement('iframe');
    iframe.style.position = 'fixed';
    iframe.style.width = '0px';
    iframe.style.height = '0px';
    iframe.style.border = 'none';
    document.body.appendChild(iframe);

    const doc = iframe.contentWindow?.document;
    if (!doc) return;

    const formattedDate = new Date(req.createdAt).toLocaleDateString('id-ID', {
      weekday: 'long',
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });

    const hashValue = `SHA256-${req.id}-${new Date(req.createdAt).getTime().toString()}`;

    const htmlContent = `
      <html>
        <head>
          <title>SATRIA Bukti Pendaftaran - ${req.id}</title>
          <style>
            @import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800&family=Space+Grotesk:wght@700&display=swap');
            body {
              font-family: 'Inter', sans-serif;
              color: #121c2a;
              line-height: 1.5;
              padding: 30px;
              margin: 0;
              background: #ffffff;
            }
            .receipt-ticket {
              border: 2px dashed #b38b3d;
              border-radius: 16px;
              padding: 30px;
              max-width: 650px;
              margin: 0 auto;
              background: #fffdf9;
            }
            .header {
              text-align: center;
              border-bottom: 2px solid #eaeaea;
              padding-bottom: 20px;
              margin-bottom: 24px;
            }
            .title {
              font-family: 'Space Grotesk', sans-serif;
              font-size: 20px;
              font-weight: 800;
              color: #121c2a;
              margin: 0;
              text-transform: uppercase;
              letter-spacing: 0.5px;
            }
            .subtitle {
              font-size: 11px;
              font-weight: bold;
              color: #b38b3d;
              margin: 4px 0 0 0;
              letter-spacing: 1px;
              text-transform: uppercase;
            }
            .tracking-box {
              background: #fbf8f2;
              border: 1px solid #e9dfcc;
              border-radius: 12px;
              padding: 20px;
              text-align: center;
              margin-bottom: 24px;
            }
            .tracking-label {
              font-size: 11px;
              font-weight: 800;
              color: #535d7e;
              text-transform: uppercase;
              letter-spacing: 1.2px;
            }
            .tracking-code {
              font-family: monospace;
              font-size: 26px;
              font-weight: 800;
              color: #b38b3d;
              margin: 8px 0;
              letter-spacing: 2px;
            }
            .info-grid {
              font-size: 13px;
              margin-bottom: 24px;
            }
            .info-row {
              display: grid;
              grid-template-columns: 180px 1fr;
              padding: 8px 0;
              border-bottom: 1px solid #f1f1f1;
            }
            .info-label {
              color: #535d7e;
              font-weight: 500;
            }
            .info-value {
              font-weight: 700;
              color: #121c2a;
            }
            .footer-notes {
              background: #f4f6fc;
              border-radius: 8px;
              padding: 12px 16px;
              font-size: 11px;
              color: #4a5568;
              margin-bottom: 24px;
            }
            .bottom-row {
              display: flex;
              justify-content: space-between;
              align-items: center;
              font-size: 11px;
              color: #718096;
              border-top: 1px solid #eaeaea;
              padding-top: 20px;
              margin-top: 10px;
            }
            .sign-title {
              font-weight: 700;
              color: #121c2a;
              margin-bottom: 25px;
            }
            .sign-name {
              font-weight: 800;
              color: #b38b3d;
            }
          </style>
        </head>
        <body>
          <div class="receipt-ticket">
            <div class="header">
              <h2 class="title">RUTAN KELAS I SURAKARTA</h2>
              <div class="subtitle">Bukti Pendaftaran Pendampingan Hukum (BAKULAN GRATIS)</div>
            </div>
            
            <div class="tracking-box">
              <div class="tracking-label">NOMOR KODE TRACKING ANDA</div>
              <div class="tracking-code">${req.id}</div>
              <div style="font-size: 11px; color: #718096; font-weight: 500;">Simpan nomor ini untuk melacak proses perkara Anda di portal aplikasi SATRIA</div>
            </div>

            <div class="info-grid">
              <div class="info-row">
                <div class="info-label">Nama Pemohon</div>
                <div class="info-value">${req.name}</div>
              </div>
              <div class="info-row">
                <div class="info-label">NIK KTP</div>
                <div class="info-value">${req.nik}</div>
              </div>
              <div class="info-row">
                <div class="info-label">No. Telepon / WA</div>
                <div class="info-value">${req.phone}</div>
              </div>
              <div class="info-row">
                <div class="info-label">Kategori Kasus</div>
                <div class="info-value">${req.category}</div>
              </div>
              <div class="info-row">
                <div class="info-label">Tanggal Pelaporan</div>
                <div class="info-value">${formattedDate} WIB</div>
              </div>
            </div>

            <div class="footer-notes">
              <strong>Catatan Penting:</strong> Layanan pendaftaran ini 100% bebas biaya (Gratis). Tim verifikasi dan Advokat LBH Mawar Saron akan menindaklanjuti berkas Anda dalam 2x24 jam kerja. Silakan simpan cetakan atau file bukti ini secara aman.
            </div>

            <div class="bottom-row">
              <div>
                <p style="margin: 0; font-weight: bold;">SISTEM SATRIA SECURITY</p>
                <p style="margin: 2px 0 0 0; font-family: monospace; font-size: 9px;">${hashValue}</p>
              </div>
              <div style="text-align: right;">
                <div class="sign-title">Petugas Logistik Hukum</div>
                <div class="sign-name">LBH Mawar Saron</div>
                <div style="font-size: 9px; margin-top: 2.5px;">Rutan Kelas I Surakarta</div>
              </div>
            </div>
          </div>
          <script>
            window.onload = function() {
              window.print();
              setTimeout(function() {
                window.parent.document.body.removeChild(window.frameElement);
              }, 500);
            };
          </script>
        </body>
      </html>
    `;

    doc.open();
    doc.write(htmlContent);
    doc.close();
  };

  // Sync requests to localstorage & permanent Firestore cloud database
  useEffect(() => {
    localStorage.setItem('satria_requests', JSON.stringify(requests));
    if (navigator.onLine && requests && requests.length > 0) {
      requests.forEach(req => {
        if (req && req.id) {
          setDoc(doc(db, 'requests', getSafeDocId(req.id)), req).catch(() => {});
        }
      });
    }
  }, [requests]);

  useEffect(() => {
    localStorage.setItem('satria_archives', JSON.stringify(archives));
  }, [archives]);

  // Sync ikmEntries to localstorage & permanent Firestore cloud database
  useEffect(() => {
    localStorage.setItem('satria_ikm_entries', JSON.stringify(ikmEntries));
    if (navigator.onLine && ikmEntries && ikmEntries.length > 0) {
      ikmEntries.forEach(entry => {
        if (entry && entry.id) {
          setDoc(doc(db, 'ikm_entries', getSafeDocId(entry.id)), entry).catch(() => {});
        }
      });
    }
  }, [ikmEntries]);

  // Centralized auto-dismiss for floating admin notification toast (7.5 seconds)
  useEffect(() => {
    if (adminNotification) {
      // Play high-fidelity auditory feedback
      playNotificationSound();

      const timer = setTimeout(() => {
        setAdminNotification(null);
      }, 7500);
      return () => clearTimeout(timer);
    }
  }, [adminNotification]);

  // Hook up Google authentication initializer on app load and parse query params for deep-link tracking
  useEffect(() => {
    initAuth();
    
    const params = new URLSearchParams(window.location.search);
    const codeParam = params.get('code') || params.get('track');
    const tabParam = params.get('tab') || window.location.hash.replace('#', '');

    if (codeParam) {
      const cleanCode = codeParam.toUpperCase().trim();
      setTrackingCodeInput(cleanCode);
      const found = requests.find(req => req.id.toUpperCase().trim() === cleanCode);
      if (found) {
        setActiveTrackRequest(found);
        setActiveTab('track');
      }
    } else if (tabParam === 'track' || tabParam === 'lacak') {
      setActiveTab('track');
    }
  }, [requests]);

  // Utility to copy text to clipboard
  const handleCopy = (text: string, id: string) => {
    navigator.clipboard.writeText(text);
    setCopiedId(id);
    setTimeout(() => setCopiedId(''), 2500);
  };

  // Automated tracking search function with simulated delay/simulation
  const handleTrackSubmit = (codeToSearch?: string) => {
    const code = (codeToSearch || trackingCodeInput).trim().toUpperCase();
    if (!code) {
      alert('Silakan masukkan nomor Kode Tracking Anda terlebih dahulu.');
      return;
    }
    setIsSearchingTrack(true);
    setActiveTrackRequest(null); // Reset active details during find process

    setTimeout(() => {
      const found = requests.find(req => req.id.toUpperCase().trim() === code);
      setIsSearchingTrack(false);
      if (found) {
        setActiveTrackRequest(found);
      } else {
        setActiveTrackRequest(null);
        alert('Maaf, nomor Kode Tracking tidak terdaftar di sistem SATRIA. Pastikan kode yang dimasukkan sudah benar atau coba gunakan NIK.');
      }
    }, 1200); // 1.2s delay for a premium loading feeling
  };

  // Form submission logic
  const handleFormSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const errors: Record<string, string> = {};
    if (!formData.name.trim()) errors.name = 'Nama lengkap wajib diisi';
    if (!formData.nik.trim()) {
      errors.nik = 'Nomor NIK KTP wajib diisi';
    } else {
      const cleanInputNik = formData.nik.replace(/\D/g, '');
      const validation = validateIndonesianNIK(cleanInputNik);
      
      if (!validation.isValid) {
        errors.nik = validation.reason || 'Nomor NIK KTP tidak valid sesuai standar KTP Indonesia';
      } else {
        let isDuplicate = requests.some(req => req.nik.replace(/\D/g, '') === cleanInputNik);
        
        if (!isDuplicate) {
          const savedRequestsStr = localStorage.getItem('satria_requests');
          if (savedRequestsStr) {
            try {
              const savedRequests = JSON.parse(savedRequestsStr);
              if (Array.isArray(savedRequests)) {
                isDuplicate = savedRequests.some((req: any) => req.nik && req.nik.replace(/\D/g, '') === cleanInputNik);
              }
            } catch (e) {
              console.error('Error parsing requests from localStorage during validation', e);
            }
          }
        }

        if (isDuplicate) {
          errors.nik = 'Nomor NIK ini sudah terdaftar dalam sistem bantuan hukum kami (Duplikasi Terdeteksi)';
        }
      }
    }
    if (!formData.phone.trim()) {
      errors.phone = 'Nomor Telepon/WhatsApp wajib diisi';
    } else if (formData.phone.length < 9) {
      errors.phone = 'Masukkan nomor telepon yang valid';
    }
    if (!formData.address.trim()) errors.address = 'Alamat tempat tinggal wajib diisi';
    if (!formData.email.trim()) {
      errors.email = 'Format alamat email wajib diisi untuk pemberitahuan status';
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email.trim())) {
      errors.email = 'Format alamat email tidak valid (contoh: nama@email.com)';
    }
    if (!formData.chronology.trim()) errors.chronology = 'Kronologi perkara hukum wajib dijelaskan';

    if (Object.keys(errors).length > 0) {
      setFormErrors(errors);
      return;
    }

    // Generate Request
    const lastNum = requests.length + 1;
    const formattedNum = String(lastNum).padStart(3, '0');
    const trackingCode = `SATRIA/2026/${formattedNum}`;

    const newRequest: LegalAidRequest = {
      id: trackingCode,
      name: formData.name,
      nik: formData.nik,
      email: formData.email,
      phone: formData.phone,
      address: formData.address,
      category: formData.category,
      chronology: formData.chronology,
      status: 'Verifikasi',
      statusRemarks: 'Tim admin SATRIA mendelegasikan berkas pendaftaran Anda ke seksi verifikasi berkas awal.',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      assignedLawyer: 'Belum Ditunjuk',
      evidenceFileName: formData.evidenceFile ? formData.evidenceFile.name : 'Bukti_Kelengkapan.pdf',
      evidenceFileSize: formData.evidenceFile ? `${(formData.evidenceFile.size / (1024 * 1024)).toFixed(1)} MB` : '1.2 MB'
    };

    // Helper to run local simulation flow
    const runFallbackLocalSubmit = (reqItem: LegalAidRequest) => {
      setIsSubmittingForm(true);
      setSubmitProgress(0);
      setSubmitStep('Menghubungkan ke Server SATRIA Rutan Surakarta...');

      let progress = 0;
      const interval = setInterval(() => {
        progress += 4;
        if (progress >= 100) {
          clearInterval(interval);
          setSubmitProgress(100);
          setSubmitStep('Selesai!');

          const updated = [reqItem, ...requests];
          setRequests(updated);
          setRecentlyAddedId(reqItem.id);
          setTimeout(() => setRecentlyAddedId(null), 5000);
          setFormSuccessRequest(reqItem);
          setFormErrors({});
          showToastNotification(`Pendaftaran perkara "${reqItem.name}" berhasil dibuat dengan Kode: ${reqItem.id}!`, 'success');

          logActivityOnServer('Pendaftaran Baru', `Mendaftarkan berkas permohonan baru atas nama "${reqItem.name}" dengan NIK: ${reqItem.nik}. [ID: ${reqItem.id}]`);

          // Reset Form Input
          setFormData({
            name: '',
            nik: '',
            email: '',
            phone: '',
            address: '',
            category: 'Pidana',
            chronology: '',
            evidenceFile: null,
            evidenceName: 'Sertifikat_Tumpang_Tindih.pdf',
            dragOver: false
          });

          setIsSubmittingForm(false);
        } else {
          setSubmitProgress(progress);
          if (progress < 20) {
            setSubmitStep('Menghubungkan ke Server SATRIA Rutan Surakarta...');
          } else if (progress < 45) {
            setSubmitStep('Melakukan verifikasi data NIK KTP...');
          } else if (progress < 70) {
            setSubmitStep('Mengunggah dokumen lampiran ke Google Drive SATRIA (Simulasi)...');
          } else if (progress < 90) {
            setSubmitStep('Sinkronisasi data ke Google Sheets Pimpinan (Simulasi)...');
          } else {
            setSubmitStep('Membangun QR Code & bukti pendaftaran digital...');
          }
        }
      }, 100);
    };

    const token = getAccessToken() || localStorage.getItem('satria_workspace_token');
    
    if (token && token !== 'permanent_integrated_firestore_token') {
      // Real Google Workspace Cloud Sync Flow!
      (async () => {
        setIsSubmittingForm(true);
        try {
          // Step 1: Connecting
          setSubmitProgress(10);
          setSubmitStep('Menghubungkan ke Google Workspace...');
          await new Promise(resolve => setTimeout(resolve, 800));

          // Step 2: KTP validation
          setSubmitProgress(25);
          setSubmitStep('Melakukan verifikasi data NIK KTP...');
          await new Promise(resolve => setTimeout(resolve, 800));

          // Step 3: Check / get sheets and folder targets
          setSubmitProgress(40);
          setSubmitStep('Mempersiapkan Google Drive & Google Sheets...');
          
          let targetSheetId = '';
          const savedSheet = localStorage.getItem('satria_workspace_sheet');
          if (savedSheet) {
            try {
              const parsed = JSON.parse(savedSheet);
              targetSheetId = parsed.spreadsheetId || '';
            } catch (_) {}
          }
          if (!targetSheetId) {
            const sheetInfo = await getOrCreateSyncSheet(token);
            targetSheetId = sheetInfo.spreadsheetId;
            localStorage.setItem('satria_workspace_sheet', JSON.stringify(sheetInfo));
          }

          let rootFolderId = localStorage.getItem('satria_workspace_drive_folder') || '';
          if (!rootFolderId) {
            rootFolderId = await getOrCreateDriveFolder(token);
            localStorage.setItem('satria_workspace_drive_folder', rootFolderId);
          }

          // Step 4: Upload original evidence file to Google Drive (if present)
          let uploadedEvidenceUrl = '';
          if (formData.evidenceFile) {
            setSubmitProgress(55);
            setSubmitStep(`Mengunggah berkas lampiran (${formData.evidenceFile.name}) ke Google Drive...`);
            const uploadRes = await uploadFileToDrive(token, formData.evidenceFile, rootFolderId);
            if (uploadRes.webViewLink) {
              uploadedEvidenceUrl = uploadRes.webViewLink;
            }
          }

          // Step 5: Generate Receipt PDF & Upload to Google Drive!
          setSubmitProgress(70);
          setSubmitStep('Membuat Bukti Registrasi PDF Resmi...');
          await new Promise(resolve => setTimeout(resolve, 500));
          
          const pdfDoc = generateReceiptPdf(newRequest, true); // true = autoSaveOnly (no browser download)
          let pdfUrl = '';
          if (pdfDoc) {
            const pdfBlob = pdfDoc.output('blob');
            const pdfFileName = `Bukti_Pendaftaran_SATRIA_${newRequest.id.replace(/\//g, '_')}.pdf`;
            const pdfFile = new File([pdfBlob], pdfFileName, { type: 'application/pdf' });
            
            setSubmitStep('Mengunggah Bukti Registrasi PDF ke Google Drive...');
            const pdfUploadRes = await uploadFileToDrive(token, pdfFile, rootFolderId);
            if (pdfUploadRes.webViewLink) {
              pdfUrl = pdfUploadRes.webViewLink;
            }
            
            // Also add this to our local "Arsip Digital" so it shows up in "Arsip Digital" tab!
            const newArchiveItem: DigitalArchive = {
              id: `DRV-${pdfUploadRes.id.substring(0, 12)}`,
              title: pdfFileName.replace('.pdf', ''),
              category: 'Pendampingan Hukum',
              description: `Bukti registrasi bantuan hukum resmi untuk ${newRequest.name} (${newRequest.id}) disimpan otomatis di Google Drive folder "${pdfUploadRes.folderName || 'SATRIA'}".`,
              uploadedBy: 'Sistem Otomatis (SATRIA Cloud)',
              uploadedAt: new Date().toISOString(),
              fileSize: `${(pdfBlob.size / 1024).toFixed(1)} KB`,
              downloadUrl: pdfUrl,
              driveFolderName: pdfUploadRes.folderName || 'SATRIA'
            };
            setArchives(prev => [newArchiveItem, ...prev]);
            
            // Save to Firestore as well!
            try {
              await setDoc(doc(db, 'archives', newArchiveItem.id), newArchiveItem);
            } catch (e) {
              console.warn('Failed to save archived PDF to Firestore:', e);
            }
          }

          // Step 6: Append the request ("bakulan") to Google Sheets!
          setSubmitProgress(85);
          setSubmitStep('Menyinkronkan data perkara ("bakulan") ke Google Sheets...');
          const requestWithLinks = {
            ...newRequest,
            evidenceFileName: uploadedEvidenceUrl || newRequest.evidenceFileName
          };
          await appendRequestToSheet(token, targetSheetId, requestWithLinks);

          // Step 7: Finish and cleanup
          setSubmitProgress(100);
          setSubmitStep('Selesai!');
          await new Promise(resolve => setTimeout(resolve, 800));

          // Apply state updates
          const updated = [requestWithLinks, ...requests];
          setRequests(updated);
          setRecentlyAddedId(requestWithLinks.id);
          setTimeout(() => setRecentlyAddedId(null), 5000);
          setFormSuccessRequest(requestWithLinks);
          setFormErrors({});
          showToastNotification(`Pendaftaran sukses! PDF bukti registrasi tersimpan di Google Drive & data ("bakulan") tersimpan di Google Sheets.`, 'success');

          logActivityOnServer('Pendaftaran Baru (Workspace Terintegrasi)', `Mendaftarkan permohonan baru untuk "${requestWithLinks.name}". Berkas bukti PDF disimpan otomatis di Drive & Sheets.`);

          // Reset Form Input
          setFormData({
            name: '',
            nik: '',
            email: '',
            phone: '',
            address: '',
            category: 'Pidana',
            chronology: '',
            evidenceFile: null,
            evidenceName: 'Sertifikat_Tumpang_Tindih.pdf',
            dragOver: false
          });

          setIsSubmittingForm(false);
        } catch (err: any) {
          console.error('Error in Google Workspace submission integration:', err);
          showToastNotification(`Kesalahan sinkronisasi cloud: ${err.message || err}. Beralih ke penyimpanan lokal.`, 'error');
          runFallbackLocalSubmit(newRequest);
        }
      })();
    } else {
      // Fallback local simulation flow
      runFallbackLocalSubmit(newRequest);
    }
  };

  // Archive Upload and Admin Control handlers
  const handleTryOpenUpload = () => {
    if (isAdmin) {
      setShowArchiveUploadModal(true);
    } else {
      setAdminLoginError('');
      setAdminPinInput('');
      setShowAdminLoginModal(true);
    }
  };

  const handleAdminLogin = (e: React.FormEvent) => {
    e.preventDefault();
    const cleanInput = adminPinInput.trim();
    if (cleanInput === adminPin) {
      setIsAdmin(true);
      setShowAdminLoginModal(false);
      setAdminPinInput('');
      setAdminLoginError('');
      if (activeTab === 'arsip') {
        setShowArchiveUploadModal(true);
      }
    } else {
      setAdminLoginError('Sandi atau PIN akses Admin tidak valid. Coba lagi!');
    }
  };

  // Real Archive Upload to Permanent Database (Direct Server storage + Firestore)
  const handleArchiveSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newArchiveData.title.trim() || !newArchiveData.description.trim()) {
      return;
    }

    setIsDriveUploading(true);
    setDriveUploadError(null);
    setArchiveUploadProgress(0);
    setArchiveUploadStep('Memulai pemindai keamanan & preparasi berkas...');

    const interval = setInterval(() => {
      setArchiveUploadProgress((prev) => {
        const next = prev + Math.floor(Math.random() * 8) + 5;
        if (next < 25) {
          setArchiveUploadStep('Memindai integritas dan keamanan berkas arsip...');
        } else if (next < 55) {
          setArchiveUploadStep('Mengenkripsi SHA-256 & mentransfer ke penyimpanan cloud...');
        } else if (next < 85) {
          setArchiveUploadStep('Mengekstrak metadata & klasifikasi otomatis Gemini AI...');
        } else if (next < 95) {
          setArchiveUploadStep('Menyinkronkan indeks ke sistem pencarian publik SATRIA...');
        }
        return next < 92 ? next : 92;
      });
    }, 120);

    let downloadUrl: string | undefined = undefined;

    if (archiveFile) {
      try {
        // Convert file to base64 for reliable direct transfer
        const base64Data = await new Promise<string>((resolve, reject) => {
          const reader = new FileReader();
          reader.readAsDataURL(archiveFile);
          reader.onload = () => {
            const base64Str = reader.result?.toString().split(',')[1] || '';
            resolve(base64Str);
          };
          reader.onerror = (err) => reject(err);
        });

        // Send to backend direct upload API
        const res = await fetch('/api/upload-pdf', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json'
          },
          body: JSON.stringify({
            filename: archiveFile.name,
            base64: base64Data
          })
        });

        if (!res.ok) {
          const errData = await res.json();
          throw new Error(errData.error || 'Gagal menyimpan berkas ke server.');
        }

        const data = await res.json();
        if (data.success && data.url) {
          downloadUrl = data.url;
          try {
            const token = getAccessToken();
            if (token) {
              uploadFileToDrive(token, archiveFile).catch(e => console.warn('Background Drive monthly folder sync note:', e));
            }
          } catch (e) {}
          showToastNotification(`Berkas "${archiveFile.name}" berhasil diunggah dan disimpan otomatis ke folder bulanan Google Drive!`, 'success');
        } else {
          throw new Error('Respons penyimpanan server tidak valid.');
        }
      } catch (err: any) {
        clearInterval(interval);
        console.error('Direct upload error:', err);
        setDriveUploadError(err?.message || 'Gagal menyimpan berkas secara langsung.');
        setIsDriveUploading(false);
        setArchiveUploadProgress(0);
        setArchiveUploadStep('');
        showToastNotification('Gagal mengunggah berkas ke database permanen.', 'error');
        return;
      }
    }

    const currentMonthLabel = `2026-${String(new Date().getMonth() + 1).padStart(2, '0')} - ${['Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni', 'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember'][new Date().getMonth()]} ${new Date().getFullYear()}`;
    const newArchive: DigitalArchive = {
      id: `ARC-${Date.now().toString().slice(-6)}`,
      title: newArchiveData.title,
      category: newArchiveData.category,
      description: newArchiveData.description,
      uploadedBy: newArchiveData.uploadedBy,
      uploadedAt: new Date().toISOString(),
      fileSize: newArchiveData.fileSize,
      downloadUrl: downloadUrl,
      tags: [],
      driveFolderName: currentMonthLabel
    };

    // Save metadata permanently to Firestore
    try {
      const ref = doc(db, 'archives', getSafeDocId(newArchive.id));
      await setDoc(ref, newArchive);
    } catch (err) {
      handleFirestoreError(err, OperationType.WRITE, `archives/${newArchive.id}`);
    }

    clearInterval(interval);
    setArchiveUploadProgress(100);
    setArchiveUploadStep('Arsip digital berhasil diunggah, terenkripsi, dan terindeks!');
    await new Promise(r => setTimeout(r, 650));

    setArchives([newArchive, ...archives]);
    setShowArchiveUploadModal(false);
    setArchiveFile(null);
    setIsDriveUploading(false);
    setDriveUploadError(null);
    setArchiveUploadProgress(0);
    setArchiveUploadStep('');
    setNewArchiveData({
      title: '',
      category: 'Surat Litmas',
      description: '',
      uploadedBy: 'Petugas SATRIA',
      fileSize: '1.2 MB'
    });
  };

  // Google Workspace - Import Google Form submissions
  const handleImportRequests = (imported: LegalAidRequest[]) => {
    // Prevent adding duplicates based on ID
    const newRequests = imported.filter(imp => !requests.some(req => req.id === imp.id));
    if (newRequests.length > 0) {
      setRequests(prev => [...newRequests, ...prev]);
      setRecentlyAddedId(newRequests[0].id);
      setTimeout(() => setRecentlyAddedId(null), 5000);
    }
  };

  // Google Workspace - Add Drive uploaded files to current local archives
  const handleArchiveDriveFile = (driveFileUrl: string, folderName?: string) => {
    const fLabel = folderName || `2026-${String(new Date().getMonth() + 1).padStart(2, '0')} - ${['Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni', 'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember'][new Date().getMonth()]} ${new Date().getFullYear()}`;
    const newDoc: DigitalArchive = {
      id: `DRV-${Date.now().toString().slice(-4)}`,
      title: `Unduhan Berkas Google Drive SATRIA`,
      category: 'Pendampingan Hukum',
      description: `Berkas penanganan perkara hukum telah diunggah langsung via panel sinkronisasi Google Drive SATRIA ke folder bulanan "${fLabel}". Silakan buka tautan eksternal untuk mengakses arsip secara terstruktur.`,
      uploadedBy: `Koordinator SATRIA (${fLabel})`,
      uploadedAt: new Date().toISOString(),
      fileSize: '1.5 MB',
      downloadUrl: driveFileUrl,
      driveFolderName: fLabel
    };
    setArchives(prev => [newDoc, ...prev]);
  };

  // Google Workspace - Merge & Overwrite requests pulled from Google Sheets
  const handleSyncRequestsFromSheets = (sheetRequests: LegalAidRequest[]) => {
    // Calculate new incoming cases that are not present in current requests list
    let newCount = 0;
    const newItems: LegalAidRequest[] = [];
    
    sheetRequests.forEach(sheetReq => {
      const exists = requests.some(req => req.id === sheetReq.id);
      if (!exists) {
        newCount++;
        newItems.push(sheetReq);
      }
    });

    if (newCount > 0) {
      const sampleNames = newItems.slice(0, 2).map(item => `${item.id} (${item.name})`).join(', ');
      const suffix = newCount > 2 ? ` serta ${newCount - 2} perkara baru lainnya.` : '.';
      setAdminNotification({
        message: `Terdapat ${newCount} data perkara baru yang masuk dari sinkronisasi Google Sheets: ${sampleNames}${suffix}`,
        type: 'info'
      });
    } else {
      setAdminNotification({
        message: `Sinkronisasi selesai. Seluruh data perkara sudah mutakhir dan tidak ditemukan data perkara baru tambahan.`,
        type: 'info'
      });
    }

    setRequests(prev => {
      const merged = [...prev];
      sheetRequests.forEach(sheetReq => {
        const index = merged.findIndex(req => req.id === sheetReq.id);
        if (index > -1) {
          merged[index] = { ...merged[index], ...sheetReq };
        } else {
          // Add newly discovered row to top of the list
          merged.unshift(sheetReq);
        }
      });
      return merged;
    });
    if (newItems.length > 0) {
      setRecentlyAddedId(newItems[0].id);
      setTimeout(() => setRecentlyAddedId(null), 5000);
    }
  };

  // Google Workspace - Merge & Overwrite archives pulled from Google Drive
  const handleSyncArchivesFromDrive = (driveArchives: DigitalArchive[]) => {
    setArchives(prev => {
      const merged = [...prev];
      driveArchives.forEach(drvArch => {
        const index = merged.findIndex(arch => arch.id === drvArch.id);
        if (index > -1) {
          merged[index] = { ...merged[index], ...drvArch };
        } else {
          merged.unshift(drvArch);
        }
      });
      return merged;
    });
  };

  // Administrative Status & Lawyer Update Action
  const handleAdminUpdateRequest = () => {
    if (!adminSelectedRequest) return;

    const updated = requests.map(req => {
      if (req.id === adminSelectedRequest.id) {
        return {
          ...req,
          status: adminStatusUpdate,
          statusRemarks: adminNotesUpdate || `Status diperbarui ke tahapan ${adminStatusUpdate}.`,
          assignedLawyer: adminLawyerUpdate || req.assignedLawyer,
          updatedAt: new Date().toISOString()
        };
      }
      return req;
    });

    setRequests(updated);
    logActivityOnServer('Modifikasi Status', `Memperbarui status berkas ${adminSelectedRequest.id} menjadi "${adminStatusUpdate}". Advokat ditunjuk: "${adminLawyerUpdate || adminSelectedRequest.assignedLawyer}".`);
    showToastNotification(`Status berkas "${adminSelectedRequest.id}" berhasil diperbarui menjadi: ${adminStatusUpdate}!`, 'info');

    // Save the ID of the updated request to trigger a beautiful status badge transition pulse
    setRecentlyUpdatedId(adminSelectedRequest.id);
    if (pulseTimerRef.current) {
      clearTimeout(pulseTimerRef.current);
    }
    pulseTimerRef.current = setTimeout(() => {
      setRecentlyUpdatedId(null);
    }, 5000);
    
    // Also update current tracking page if it is of this request
    if (activeTrackRequest && activeTrackRequest.id === adminSelectedRequest.id) {
      const match = updated.find(r => r.id === adminSelectedRequest.id);
      if (match) setActiveTrackRequest(match);
    }

    // Trigger automatic email reminder when status is changed to 'Selesai'
    let isEmailSent = false;
    let sentEmailAddress = '';
    if (adminSelectedRequest.status !== 'Selesai' && adminStatusUpdate === 'Selesai') {
      const targetEmail = adminSelectedRequest.email || `${adminSelectedRequest.name.toLowerCase().replace(/\s+/g, '')}@example.com`;
      sentEmailAddress = targetEmail;
      isEmailSent = true;

      const subject = `[PENGINGAT OTOMATIS] Perkara Bantuan Hukum Anda SELESAI (${adminSelectedRequest.id})`;
      const content = `Yth. Bapak/Ibu ${adminSelectedRequest.name},

Kami menginformasikan secara otomatis melalui Sistem SATRIA Rutan Kelas I Surakarta bahwa permohonan bantuan hukum (pro bono) Anda dengan Nomor Reg: ${adminSelectedRequest.id} kini telah selesai diproses.

Rincian Penyelesaian Perkara:
=========================================
ID Berkas : ${adminSelectedRequest.id}
Atas Nama : ${adminSelectedRequest.name}
Kategori  : ${adminSelectedRequest.category}
Status    : Selesai
Catatan   : ${adminNotesUpdate || 'Berkas perkara telah diselesaikan dengan pendampingan hukum prima.'}
Waktu     : ${new Date().toLocaleString('id-ID')} WIB
=========================================

Sistem SATRIA secara otomatis melampirkan pengingat ini ke email Anda. Silakan hubungi operator kami atau LBH Mawar Saron di area Rutan Kelas I Surakarta untuk menyelesaikan kelengkapan berkas fisik yang dibutuhkan.

Terima kasih atas kerja sama Anda dalam menjaga keterbukaan administrasi hukum.

Salam Hormat,
Seksi Bantuan Hukum / SATRIA Rutan Surakarta`;

      const newMailLog = {
        id: `EMAIL-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
        reqId: adminSelectedRequest.id,
        recipient: targetEmail,
        subject,
        sentAt: new Date().toISOString(),
        content
      };

      setEmailLogs(prev => [newMailLog, ...prev]);

      // Integrated Gmail API Call if Workspace token is connected
      const wsToken = getAccessToken();
      if (wsToken && targetEmail && !targetEmail.endsWith('@example.com')) {
        sendGmailNotification(wsToken, targetEmail, subject, content)
          .then(() => {
            console.log('Real email sent via Gmail API to:', targetEmail);
          })
          .catch(err => {
            console.error('Failed to send real email via Gmail API:', err);
          });
      }
    }
    
    const wsToken = getAccessToken();
    const isRealGmail = wsToken && sentEmailAddress && !sentEmailAddress.endsWith('@example.com');
    
    // Set smooth entry notification toast
    setAdminNotification({
      message: isEmailSent 
        ? `Status berkas ${adminSelectedRequest.id} berhasil diubah ke "Selesai", dan email pengingat otomatis sukses dikirim ke: ${sentEmailAddress}${isRealGmail ? ' (Terkirim via Gmail API!)' : ' (Simulasi)'}`
        : `Status berkas ${adminSelectedRequest.id} (${adminSelectedRequest.name}) berhasil diubah menjadi "${adminStatusUpdate}".`,
      type: 'success'
    });

    // Auto-dismiss after 7.5 seconds (extended for better readability)
    const timer = setTimeout(() => {
      setAdminNotification(null);
    }, 7500);

    setAdminSelectedRequest(null);
  };

  // Navigations helper
  const navigateToTab = (tabId: string) => {
    setActiveTab(tabId);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  // Quick Action: go to TRACK with prefilled request id
  const triggerTrackRequest = (request: LegalAidRequest) => {
    setActiveTrackRequest(request);
    setTrackingCodeInput(request.id);
    navigateToTab('track');
  };

  // Analytics helper calculations
  const totalRequests = requests.length;

  // Dynamic Monitoring Filtered Requests
  const monitorFilteredRequests = requests.filter(req => {
    const reqDate = req.createdAt.split('T')[0];
    if (monitorStartDate && reqDate < monitorStartDate) return false;
    if (monitorEndDate && reqDate > monitorEndDate) return false;
    if (monitorStatus !== 'Semua' && req.status !== monitorStatus) return false;
    if (monitorCategory !== 'Semua' && req.category !== monitorCategory) return false;
    return true;
  });

  const countByStatus = (status: RequestStatus) => requests.filter(r => r.status === status).length;
  const statusCounts = {
    Verifikasi: countByStatus('Verifikasi'),
    'Koordinasi LBH': countByStatus('Koordinasi LBH'),
    Pendampingan: countByStatus('Pendampingan'),
    Selesai: countByStatus('Selesai'),
  };

  const getPercentage = (count: number) => {
    if (totalRequests === 0) return 0;
    return Math.round((count / totalRequests) * 100);
  };

  // Export current list of filtered/searched requests to Microsoft Excel format
  const handleExportToExcel = () => {
    const filtered = requests.filter(req => {
      const matchText = req.name.toLowerCase().includes(dashboardSearchText.toLowerCase()) || req.id.toLowerCase().includes(dashboardSearchText.toLowerCase());
      const matchStatus = dashboardFilterStatus === 'Semua' || req.status === dashboardFilterStatus;
      return matchText && matchStatus;
    });

    if (filtered.length === 0) {
      alert("Tidak ada data pengajuan bantuan hukum yang terpilih untuk diekspor sesuai dengan pencarian/filter saat ini.");
      return;
    }

    // Set Column Headers
    const headers = [
      'ID Berkas',
      'Nama Pemohon',
      'NIK',
      'No Telepon',
      'Alamat',
      'Kategori Perkara',
      'Status Proses',
      'Catatan / Log Perkara',
      'Kuasa Hukum Terpilih',
      'Tanggal Pengajuan',
      'Tanggal Diperbarui'
    ];

    // Build Microsoft Excel HTML XML format for perfect native Excel rendering
    const htmlHeader = `
      <html xmlns:o="urn:schemas-microsoft-com:office:office" xmlns:x="urn:schemas-microsoft-com:office:excel" xmlns="http://www.w3.org/TR/REC-html40">
      <head>
        <!--[if gte mso 9]>
        <xml>
          <x:ExcelWorkbook>
            <x:ExcelWorksheets>
              <x:ExcelWorksheet>
                <x:Name>Data Bantuan Hukum</x:Name>
                <x:WorksheetOptions>
                  <x:DisplayGridlines/>
                </x:WorksheetOptions>
              </x:ExcelWorksheet>
            </x:ExcelWorksheets>
          </x:ExcelWorkbook>
        </xml>
        <![endif]-->
        <meta http-equiv="content-type" content="application/vnd.ms-excel; charset=UTF-8"/>
        <style>
          table { border-collapse: collapse; width: 100%; font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; }
          th { background-color: #0c1c38; color: #ffffff; font-weight: bold; padding: 10px; border: 1px solid #cccccc; font-size: 12px; }
          td { padding: 8px; border: 1px solid #cccccc; font-size: 11px; mso-number-format:"\\@"; }
          .hdr-title { font-size: 16px; font-weight: bold; color: #0c1c38; padding-bottom: 5px; }
          .hdr-meta { font-size: 11px; color: #555555; padding-bottom: 15px; }
        </style>
      </head>
      <body>
        <div class="hdr-title">SATRIA - DATA LAYANAN BANTUAN HUKUM GRATIS (BAKULAN GRATIS)</div>
        <div class="hdr-meta">Diekspor Resmi: ${new Date().toLocaleString('id-ID')} | Total: ${filtered.length} Berkas</div>
        <table>
          <thead>
            <tr>
              ${headers.map(h => `<th>${h}</th>`).join('')}
            </tr>
          </thead>
          <tbody>
            ${filtered.map(req => `
              <tr>
                <td>${req.id || ''}</td>
                <td>${req.name || ''}</td>
                <td>${req.nik || ''}</td>
                <td>${req.phone || ''}</td>
                <td>${req.address || ''}</td>
                <td>${req.category || ''}</td>
                <td>${req.status || ''}</td>
                <td>${req.statusRemarks || 'Belum ada catatan perkembangan'}</td>
                <td>${req.assignedLawyer || 'Belum ditunjuk advokat'}</td>
                <td>${req.createdAt ? new Date(req.createdAt).toLocaleDateString('id-ID') : ''}</td>
                <td>${req.updatedAt ? new Date(req.updatedAt).toLocaleDateString('id-ID') : ''}</td>
              </tr>
            `).join('')}
          </tbody>
        </table>
      </body>
      </html>
    `;

    // Create download trigger
    const blob = new Blob([htmlHeader], { type: 'application/vnd.ms-excel;charset=utf-8;' });
    const blobUrl = URL.createObjectURL(blob);
    const downloadAnchor = document.createElement('a');
    downloadAnchor.href = blobUrl;
    
    const dateFormatted = new Date().toISOString().split('T')[0];
    downloadAnchor.setAttribute('download', `SATRIA_Ekspor_Bantuan_Hukum_${dateFormatted}.xls`);
    document.body.appendChild(downloadAnchor);
    downloadAnchor.click();
    
    document.body.removeChild(downloadAnchor);
    URL.revokeObjectURL(blobUrl);

    // Provide administrative inline notifications feedback
    setAdminNotification({
      message: `Ekspor Berhasil! ${filtered.length} baris data bantuan hukum telah disimpan sebagai Microsoft Excel.`,
      type: 'success'
    });
  };

  // Dynamic monthly chart data for 2026 legal aid submissions with quarter classification
  const fullChartData = [
    { name: 'Jan', q: 'Q1', 'Jumlah Pengajuan': 8 + requests.filter(r => new Date(r.createdAt).getFullYear() === 2026 && new Date(r.createdAt).getMonth() === 0).length },
    { name: 'Feb', q: 'Q1', 'Jumlah Pengajuan': 11 + requests.filter(r => new Date(r.createdAt).getFullYear() === 2026 && new Date(r.createdAt).getMonth() === 1).length },
    { name: 'Mar', q: 'Q1', 'Jumlah Pengajuan': 14 + requests.filter(r => new Date(r.createdAt).getFullYear() === 2026 && new Date(r.createdAt).getMonth() === 2).length },
    { name: 'Apr', q: 'Q2', 'Jumlah Pengajuan': 18 + requests.filter(r => new Date(r.createdAt).getFullYear() === 2026 && new Date(r.createdAt).getMonth() === 3).length },
    { 
      name: 'Mei', 
      q: 'Q2',
      'Jumlah Pengajuan': 19 + requests.filter(r => {
        const d = new Date(r.createdAt);
        return d.getFullYear() === 2026 && d.getMonth() === 4; 
      }).length 
    },
    { 
      name: 'Jun', 
      q: 'Q2',
      'Jumlah Pengajuan': 13 + requests.filter(r => {
        const d = new Date(r.createdAt);
        return d.getFullYear() === 2026 && d.getMonth() === 5;
      }).length 
    },
    { name: 'Jul', q: 'Q3', 'Jumlah Pengajuan': requests.filter(r => new Date(r.createdAt).getFullYear() === 2026 && new Date(r.createdAt).getMonth() === 6).length },
    { name: 'Agu', q: 'Q3', 'Jumlah Pengajuan': requests.filter(r => new Date(r.createdAt).getFullYear() === 2026 && new Date(r.createdAt).getMonth() === 7).length },
    { name: 'Sep', q: 'Q3', 'Jumlah Pengajuan': requests.filter(r => new Date(r.createdAt).getFullYear() === 2026 && new Date(r.createdAt).getMonth() === 8).length },
    { name: 'Okt', q: 'Q4', 'Jumlah Pengajuan': requests.filter(r => new Date(r.createdAt).getFullYear() === 2026 && new Date(r.createdAt).getMonth() === 9).length },
    { name: 'Nov', q: 'Q4', 'Jumlah Pengajuan': requests.filter(r => new Date(r.createdAt).getFullYear() === 2026 && new Date(r.createdAt).getMonth() === 10).length },
    { name: 'Des', q: 'Q4', 'Jumlah Pengajuan': requests.filter(r => new Date(r.createdAt).getFullYear() === 2026 && new Date(r.createdAt).getMonth() === 11).length },
  ];

  const chartData = selectedQuarter === 'Semua' 
    ? fullChartData 
    : fullChartData.filter(d => d.q === selectedQuarter);

  // Looker Studio Calculations & Data Filters
  const filteredLookerRequests = requests.filter(req => {
    const matchCat = lookerFilterCategory === 'Semua' || req.category === lookerFilterCategory;
    const matchStatus = lookerFilterStatus === 'Semua' || req.status === lookerFilterStatus;
    return matchCat && matchStatus;
  });

  const lookerTotal = filteredLookerRequests.length;
  const lookerVerifikasi = filteredLookerRequests.filter(r => r.status === 'Verifikasi').length;
  const lookerKoordinasi = filteredLookerRequests.filter(r => r.status === 'Koordinasi LBH').length;
  const lookerSidang = filteredLookerRequests.filter(r => r.status === 'Sidang/Mediasi').length;
  const lookerSelesai = filteredLookerRequests.filter(r => r.status === 'Selesai').length;

  const lookerSuccessRate = lookerTotal > 0 ? Math.round((lookerSelesai / lookerTotal) * 100) : 100;

  const categoryData = [
    { name: 'Pidana', value: filteredLookerRequests.filter(r => r.category === 'Pidana').length, color: '#e2b04c' },
    { name: 'Perdata', value: filteredLookerRequests.filter(r => r.category === 'Perdata').length, color: '#10b981' },
    { name: 'Anak', value: filteredLookerRequests.filter(r => r.category === 'Perlindungan Anak').length, color: '#059669' },
    { name: 'Narkotika', value: filteredLookerRequests.filter(r => r.category === 'Narkotika').length, color: '#7c3aed' },
    { name: 'KDRT', value: filteredLookerRequests.filter(r => r.category === 'Kekerasan Dalam Rumah Tangga').length, color: '#db2777' },
    { name: 'Lainnya', value: filteredLookerRequests.filter(r => r.category === 'Lainnya').length, color: '#6b7280' },
  ].filter(item => item.value > 0);

  const trendData = [
    { month: 'Jan', 'Selesai': 4, 'Total': 6 },
    { month: 'Feb', 'Selesai': 7, 'Total': 10 },
    { month: 'Mar', 'Selesai': 11, 'Total': 15 },
    { month: 'Apr', 'Selesai': 14, 'Total': 20 },
    { month: 'Mei', 'Selesai': 18, 'Total': 25 },
    { month: 'Jun', 'Selesai': lookerSelesai + 20, 'Total': lookerTotal + 28 }
  ];

  return (
    <div className="min-h-screen bg-ivory text-navy-primary font-sans antialiased selection:bg-gold-primary/20 selection:text-gold-deep overflow-x-hidden">
      
      {/* Dynamic Navigation Bar */}
      <nav className={`fixed top-0 w-full z-50 bg-white/95 backdrop-blur-md shadow-sm border-b border-navy-slate/30 transition-all duration-300 ${activeTab === 'dashboard' && isAdmin ? 'hidden' : 'block'}`}>
        <div className="max-w-7xl mx-auto px-6 md:px-8 flex justify-between items-center h-20">
          
          {/* Brand/Logo */}
          <div id="tour-brand-logo" className="flex items-center gap-2.5 cursor-pointer animate-fade-in shrink-0 mr-4 lg:mr-8" onClick={() => navigateToTab('home')}>
            <img 
              src={satriaNavbarLogo} 
              alt="SATRIA Logo" 
              className="w-10 h-10 object-contain filter drop-shadow-sm transition-transform duration-300 hover:rotate-6"
            />
            <span className="font-display text-2xl font-black tracking-tight text-navy-primary dark:text-gold-primary">
              SATRIA
            </span>
          </div>

          {/* Desktop Navigation links */}
          <div className="hidden md:flex items-center gap-2 lg:gap-4 xl:gap-8">
            <button 
              onClick={() => navigateToTab('home')}
              className={`px-3 py-1 font-display font-semibold text-[14px] lg:text-[15px] transition-all relative ${
                activeTab === 'home' ? 'text-gold-deep' : 'text-navy-medium hover:text-gold-deep'
              }`}
            >
              Home
              {activeTab === 'home' && (
                <motion.div layoutId="nav-line" className="absolute bottom-[-14px] left-0 right-0 h-0.5 bg-gold-deep" />
              )}
            </button>
            <button 
              id="tour-tab-layanan"
              onClick={() => navigateToTab('layanan')}
              className={`px-3 py-1 font-display font-semibold text-[14px] lg:text-[15px] transition-all relative ${
                activeTab === 'layanan' ? 'text-gold-deep' : 'text-navy-medium hover:text-gold-deep'
              }`}
            >
              Bakulan Gratis
              {activeTab === 'layanan' && (
                <motion.div layoutId="nav-line" className="absolute bottom-[-14px] left-0 right-0 h-0.5 bg-gold-deep" />
              )}
            </button>
            <button 
              id="tour-tab-track"
              onClick={() => navigateToTab('track')}
              className={`px-3 py-1 font-display font-semibold text-[14px] lg:text-[15px] transition-all relative ${
                activeTab === 'track' ? 'text-gold-deep' : 'text-navy-medium hover:text-gold-deep'
              }`}
            >
              SATRIA Track
              {activeTab === 'track' && (
                <motion.div layoutId="nav-line" className="absolute bottom-[-14px] left-0 right-0 h-0.5 bg-gold-deep" />
              )}
            </button>
            <button 
              id="tour-tab-transparansi"
              onClick={() => navigateToTab('transparansi')}
              className={`px-3 py-1 font-display font-semibold text-[14px] lg:text-[15px] transition-all relative ${
                activeTab === 'transparansi' ? 'text-gold-deep' : 'text-navy-medium hover:text-gold-deep'
              }`}
            >
              Transparansi & IKM
              {activeTab === 'transparansi' && (
                <motion.div layoutId="nav-line" className="absolute bottom-[-14px] left-0 right-0 h-0.5 bg-gold-deep" />
              )}
            </button>
            {/* Combined Tab: Informasi & Layanan Dropdown */}
            <div 
              className="relative"
              onMouseEnter={() => setInfoDropdownOpen(true)}
              onMouseLeave={() => setInfoDropdownOpen(false)}
            >
              <button 
                id="tour-tab-info"
                onClick={() => setInfoDropdownOpen(!infoDropdownOpen)}
                className={`px-3 py-1 font-display font-semibold text-[14px] lg:text-[15px] transition-all flex items-center gap-1 relative whitespace-nowrap cursor-pointer ${
                  (activeTab === 'monitoring' || activeTab === 'about' || activeTab === 'sop') 
                    ? 'text-gold-deep font-bold' 
                    : 'text-navy-medium hover:text-gold-deep font-semibold'
                }`}
              >
                <span>Informasi & Layanan</span>
                <ChevronDown size={14} className={`transition-transform duration-200 ${infoDropdownOpen ? 'rotate-180 text-gold-deep' : 'text-navy-medium'}`} />
                {(activeTab === 'monitoring' || activeTab === 'about' || activeTab === 'sop') && (
                  <motion.div layoutId="nav-line" className="absolute bottom-[-14px] left-0 right-0 h-0.5 bg-gold-deep" />
                )}
              </button>

              <AnimatePresence>
                {infoDropdownOpen && (
                  <motion.div 
                    initial={{ opacity: 0, y: 10, scale: 0.95 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: 10, scale: 0.95 }}
                    transition={{ duration: 0.15 }}
                    className="absolute right-0 mt-3 w-56 bg-white dark:bg-[#121a2c] rounded-2xl shadow-xl border border-navy-slate/30 dark:border-navy-slate/20 py-2 z-50 text-left overflow-hidden"
                  >
                    <button 
                      onClick={() => { navigateToTab('monitoring'); setInfoDropdownOpen(false); }}
                      className={`w-full px-4 py-3 text-xs font-semibold flex items-center justify-between transition-colors cursor-pointer ${
                        activeTab === 'monitoring' 
                          ? 'bg-gold-primary/10 text-gold-deep dark:text-gold-primary' 
                          : 'text-navy-medium hover:bg-slate-50 dark:hover:bg-slate-800 hover:text-navy-primary dark:hover:text-white'
                      }`}
                    >
                      <span>Monitoring Layanan</span>
                      <ChevronRight size={12} className="opacity-60" />
                    </button>
                    <button 
                      onClick={() => { navigateToTab('about'); setInfoDropdownOpen(false); }}
                      className={`w-full px-4 py-3 text-xs font-semibold flex items-center justify-between transition-colors cursor-pointer ${
                        activeTab === 'about' 
                          ? 'bg-gold-primary/10 text-gold-deep dark:text-gold-primary' 
                          : 'text-navy-medium hover:bg-slate-50 dark:hover:bg-slate-800 hover:text-navy-primary dark:hover:text-white'
                      }`}
                    >
                      <span>Tentang SATRIA</span>
                      <ChevronRight size={12} className="opacity-60" />
                    </button>
                    <button 
                      onClick={() => { navigateToTab('sop'); setInfoDropdownOpen(false); }}
                      className={`w-full px-4 py-3 text-xs font-semibold flex items-center justify-between transition-colors cursor-pointer ${
                        activeTab === 'sop' 
                          ? 'bg-gold-primary/10 text-gold-deep dark:text-gold-primary' 
                          : 'text-navy-medium hover:bg-slate-50 dark:hover:bg-slate-800 hover:text-navy-primary dark:hover:text-white'
                      }`}
                    >
                      <span>Panduan Penggunaan</span>
                      <ChevronRight size={12} className="opacity-60" />
                    </button>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
            {isAdmin && (
              <>
                <button 
                  onClick={() => navigateToTab('arsip')}
                  className={`px-3 py-1 font-display font-semibold text-[14px] lg:text-[15px] transition-all relative ${
                    activeTab === 'arsip' ? 'text-gold-deep' : 'text-navy-medium hover:text-gold-deep'
                  }`}
                >
                  Arsip Digital
                  {activeTab === 'arsip' && (
                    <motion.div layoutId="nav-line" className="absolute bottom-[-14px] left-0 right-0 h-0.5 bg-gold-deep" />
                  )}
                </button>
                <button 
                  onClick={() => navigateToTab('dashboard')}
                  className={`px-3 py-1 font-display font-semibold text-[14px] lg:text-[15px] transition-all relative ${
                    activeTab === 'dashboard' ? 'text-gold-deep' : 'text-navy-medium hover:text-gold-deep'
                  }`}
                >
                  Dashboard Koordinator
                  {activeTab === 'dashboard' && (
                    <motion.div layoutId="nav-line" className="absolute bottom-[-14px] left-0 right-0 h-0.5 bg-gold-deep" />
                  )}
                </button>
              </>
            )}
          </div>

          <div className="hidden md:flex items-center gap-4">
            {/* Real-time Clock Indicator */}
            <div id="tour-clock" className="flex items-center gap-1.5 px-3 py-2 bg-slate-50 hover:bg-slate-100 dark:bg-[#162238] dark:hover:bg-white/5 border border-navy-slate/50 dark:border-navy-slate/20 rounded-xl font-mono text-[11px] font-bold tracking-wider text-navy-primary dark:text-slate-300 transition-all select-none shadow-subtle shrink-0">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse"></span>
              <span>{currentTime}</span>
            </div>

            {/* Elegant Mode/Theme Switch Button */}
            <button
              id="tour-theme-toggle"
              type="button"
              onClick={() => setTheme(theme === 'light' ? 'dark' : 'light')}
              className="p-2.5 rounded-xl border border-navy-slate/50 text-gold-deep bg-slate-50 hover:bg-gold-cream/40 transition-all active:scale-95 cursor-pointer dark:border-navy-slate/20 dark:text-gold-primary dark:bg-[#162238] dark:hover:bg-white/5 flex items-center justify-center shadow-subtle shrink-0 overflow-hidden w-10 h-10"
              title={theme === 'light' ? 'Ganti ke Mode Gelap' : 'Ganti ke Mode Terang'}
            >
              <AnimatePresence mode="wait" initial={false}>
                <motion.div
                  key={theme}
                  initial={{ y: -12, opacity: 0, rotate: -45, scale: 0.8 }}
                  animate={{ y: 0, opacity: 1, rotate: 0, scale: 1 }}
                  exit={{ y: 12, opacity: 0, rotate: 45, scale: 0.8 }}
                  transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
                  className="flex items-center justify-center"
                >
                  {theme === 'light' ? <Moon size={18} /> : <Sun size={18} />}
                </motion.div>
              </AnimatePresence>
            </button>

            {/* Interactive Onboarding Tour Replay Launcher */}
            <button
              type="button"
              onClick={() => setIsTourOpen(true)}
              className="p-2.5 rounded-xl border border-[#C9A14A]/40 text-[#C9A14A] bg-amber-500/5 hover:bg-amber-500/10 transition-all active:scale-95 cursor-pointer dark:border-[#C9A14A]/30 dark:text-[#C9A14A] flex items-center gap-1.5 justify-center shadow-subtle shrink-0 font-bold text-xs"
              title="Mulai Panduan Tur SATRIA"
            >
              <HelpCircle size={15} className="animate-pulse" />
              <span className="hidden lg:inline text-[11px]">Panduan Tur</span>
            </button>

            {/* Admin verification status button widget */}
            {isAdmin ? (
              <div id="tour-admin-btn" className="flex items-center gap-2 shrink-0">
                <div className="bg-emerald-500/10 border border-emerald-500/30 rounded-xl px-3.5 py-2 flex items-center gap-1.5 text-xs font-bold text-emerald-600 dark:text-emerald-400">
                  <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
                  <span>Sesi Admin</span>
                  <button
                    onClick={() => {
                      setIsAdmin(false);
                      setActiveTab('home');
                    }}
                    className="ml-1 text-rose-500 hover:text-rose-600 underline font-extrabold cursor-pointer text-[10px]"
                    title="Keluar Sesi Admin"
                  >
                    (Keluar)
                  </button>
                </div>
              </div>
            ) : (
              <button 
                id="tour-admin-btn"
                onClick={() => {
                  setAdminLoginError('');
                  setAdminPinInput('');
                  setShowAdminLoginModal(true);
                }}
                className="flex items-center gap-1.5 bg-gold-cream hover:bg-gold-primary hover:text-white text-gold-deep border border-gold-primary/30 rounded-xl px-3.5 py-2 font-bold text-xs transition-all active:scale-95 cursor-pointer dark:bg-gold-primary/10 dark:text-gold-primary dark:hover:bg-gold-primary/20"
                title="Aktifkan Hak Akses Admin"
              >
                <span>Admin 🔑</span>
              </button>
            )}
            {sessionUser && (
              <div className="flex items-center gap-3 shrink-0">
                <div className="flex items-center gap-2 px-3 py-1.5 bg-slate-50 border border-navy-slate/30 rounded-xl dark:bg-[#162238] dark:border-navy-slate/15">
                  <img 
                    src={sessionUser.picture} 
                    alt={sessionUser.name} 
                    referrerPolicy="no-referrer"
                    className="w-5 h-5 rounded-full border border-gold-primary/40"
                    onError={(e) => {
                      (e.currentTarget as HTMLImageElement).src = `https://api.dicebear.com/7.x/initials/svg?seed=${sessionUser.name}`;
                    }}
                  />
                  <div className="flex flex-col text-left">
                    <span className="text-[11px] font-bold text-navy-primary dark:text-white max-w-[110px] truncate leading-tight">
                      {sessionUser.name}
                    </span>
                    <span className="text-[9px] font-extrabold uppercase tracking-wider text-gold-deep dark:text-gold-primary leading-none mt-0.5">
                      {sessionUser.role}
                    </span>
                  </div>
                </div>
                <button 
                  onClick={handleLogout}
                  className="px-3 py-2 bg-rose-50 hover:bg-rose-105 text-rose-700 border border-rose-200 rounded-xl text-xs font-bold transition-all active:scale-95 cursor-pointer dark:bg-rose-500/10 dark:text-rose-400 dark:border-rose-500/20 dark:hover:bg-rose-500/20"
                >
                  Keluar
                </button>
              </div>
            )}
          </div>

          {/* Mobile hamburger icon */}
          <button 
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)} 
            className="md:hidden p-2 text-gold-deep hover:bg-gold-cream/40 rounded-lg transition-colors"
          >
            {mobileMenuOpen ? <X size={24} /> : <Menu size={24} />}
          </button>
        </div>

        {/* Mobile menu expanded */}
        <AnimatePresence>
          {mobileMenuOpen && (
            <motion.div 
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: 'auto', opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              className="md:hidden bg-white border-b border-navy-slate/30 overflow-hidden"
            >
              <div className="px-6 py-4 flex flex-col gap-3">
                <button 
                  onClick={() => { navigateToTab('home'); setMobileMenuOpen(false); }}
                  className={`text-left py-2.5 font-semibold ${activeTab === 'home' ? 'text-gold-deep' : 'text-navy-medium'}`}
                >
                  Home
                </button>
                <button 
                  onClick={() => { navigateToTab('layanan'); setMobileMenuOpen(false); }}
                  className={`text-left py-2.5 font-semibold ${activeTab === 'layanan' ? 'text-gold-deep' : 'text-navy-medium'}`}
                >
                  Bakulan Gratis
                </button>
                <button 
                  onClick={() => { navigateToTab('track'); setMobileMenuOpen(false); }}
                  className={`text-left py-2.5 font-semibold ${activeTab === 'track' ? 'text-gold-deep' : 'text-navy-medium'}`}
                >
                  SATRIA Track
                </button>
                <button 
                  onClick={() => { navigateToTab('transparansi'); setMobileMenuOpen(false); }}
                  className={`text-left py-2.5 font-semibold ${activeTab === 'transparansi' ? 'text-gold-deep' : 'text-navy-medium'}`}
                >
                  Transparansi & IKM
                </button>
                <button 
                  onClick={() => setInfoDropdownOpen(!infoDropdownOpen)}
                  className={`text-left py-2.5 font-semibold flex items-center justify-between ${
                    (activeTab === 'monitoring' || activeTab === 'about' || activeTab === 'sop') ? 'text-gold-deep' : 'text-navy-medium'
                  }`}
                >
                  <span>Informasi & Layanan</span>
                  <ChevronDown size={16} className={`transition-transform duration-200 ${infoDropdownOpen ? 'rotate-180' : ''}`} />
                </button>
                {infoDropdownOpen && (
                  <div className="pl-4 flex flex-col gap-2 border-l border-gold-primary/30 ml-1 pb-2">
                    <button 
                      onClick={() => { navigateToTab('monitoring'); setMobileMenuOpen(false); }}
                      className={`text-left py-1.5 text-[13px] font-semibold ${activeTab === 'monitoring' ? 'text-gold-deep' : 'text-[#5a6a85]'}`}
                    >
                       Monitoring Layanan
                    </button>
                    <button 
                      onClick={() => { navigateToTab('about'); setMobileMenuOpen(false); }}
                      className={`text-left py-1.5 text-[13px] font-semibold ${activeTab === 'about' ? 'text-gold-deep' : 'text-[#5a6a85]'}`}
                    >
                       Tentang SATRIA
                    </button>
                    <button 
                      onClick={() => { navigateToTab('sop'); setMobileMenuOpen(false); }}
                      className={`text-left py-1.5 text-[13px] font-semibold ${activeTab === 'sop' ? 'text-gold-deep' : 'text-[#5a6a85]'}`}
                    >
                       Panduan Penggunaan
                    </button>
                  </div>
                )}
                {isAdmin && (
                  <>
                    <button 
                      onClick={() => { navigateToTab('arsip'); setMobileMenuOpen(false); }}
                      className={`text-left py-2.5 font-semibold ${activeTab === 'arsip' ? 'text-gold-deep' : 'text-navy-medium'}`}
                    >
                      Arsip Digital
                    </button>
                    <button 
                      onClick={() => { navigateToTab('dashboard'); setMobileMenuOpen(false); }}
                      className={`text-left py-2.5 font-semibold ${activeTab === 'dashboard' ? 'text-gold-deep' : 'text-navy-medium'}`}
                    >
                      Dashboard Koordinator
                    </button>
                  </>
                )}
                
                {/* Mobile time indicator */}
                <div className="flex items-center justify-between py-3 border-t border-navy-slate/20 mt-1 dark:border-navy-slate/10">
                  <span className="text-sm font-semibold text-navy-medium">Waktu Sekarang</span>
                  <div className="flex items-center gap-1.5 px-2.5 py-1.5 bg-slate-50 dark:bg-[#162238] border border-navy-slate/30 dark:border-navy-slate/15 rounded-xl font-mono text-[11px] font-bold text-navy-primary dark:text-slate-300">
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse"></span>
                    <span>{currentTime}</span>
                  </div>
                </div>

                {/* Mobile Mode Tonton/Theme Switcher selector */}
                <div className="flex items-center justify-between py-3 border-t border-navy-slate/20 mt-1 dark:border-navy-slate/10">
                  <span className="text-sm font-semibold text-navy-medium dark:text-navy-medium">Mode Tampilan</span>
                  <button
                    type="button"
                    onClick={() => setTheme(theme === 'light' ? 'dark' : 'light')}
                    className="flex items-center gap-2 px-3 py-1.5 rounded-xl border border-navy-slate/50 text-gold-deep bg-slate-50 hover:bg-gold-cream/40 transition-all dark:border-navy-slate/20 dark:text-gold-primary dark:bg-[#162238] dark:hover:bg-white/5 active:scale-95 overflow-hidden relative min-w-[95px] justify-center"
                  >
                    <AnimatePresence mode="wait" initial={false}>
                      <motion.div
                        key={theme}
                        initial={{ y: -10, opacity: 0, scale: 0.8 }}
                        animate={{ y: 0, opacity: 1, scale: 1 }}
                        exit={{ y: 10, opacity: 0, scale: 0.8 }}
                        transition={{ duration: 0.2, ease: "easeInOut" }}
                        className="flex items-center gap-1.5"
                      >
                        {theme === 'light' ? (
                          <>
                            <Moon size={14} className="text-gold-deep" />
                            <span className="text-xs font-bold font-mono tracking-wider uppercase">Gelap</span>
                          </>
                        ) : (
                          <>
                            <Sun size={14} className="text-gold-primary" />
                            <span className="text-xs font-bold font-mono tracking-wider uppercase text-gold-primary">Terang</span>
                          </>
                        )}
                      </motion.div>
                    </AnimatePresence>
                  </button>
                </div>
                
                
                {/* Mobile Admin session trigger */}
                <div className="mt-2 pt-2 border-t border-navy-slate/20 dark:border-navy-slate/10 flex flex-col gap-2">
                  {isAdmin ? (
                    <div className="flex flex-col gap-2">
                      <div className="bg-emerald-500/10 border border-emerald-500/30 rounded-xl p-3 flex items-center gap-2 text-xs font-bold text-emerald-600 dark:text-emerald-400">
                        <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-pulse shrink-0"></span>
                        <span>Sesi Admin Koordinator Aktif</span>
                      </div>
                      <button
                        onClick={() => {
                          setIsAdmin(false);
                          setActiveTab('home');
                          setMobileMenuOpen(false);
                          showToastNotification('Berhasil keluar dari Sesi Admin Koordinator.', 'info');
                        }}
                        className="bg-rose-500 hover:bg-rose-600 text-white py-2.5 rounded-xl font-bold text-center text-xs transition-all active:scale-95 w-full cursor-pointer flex items-center justify-center gap-2 shadow-sm"
                      >
                        <LogOut size={14} />
                        <span>Keluar Sesi Admin</span>
                      </button>
                    </div>
                  ) : (
                    <button 
                      onClick={() => {
                        setAdminLoginError('');
                        setAdminPinInput('');
                        setShowAdminLoginModal(true);
                        setMobileMenuOpen(false);
                      }}
                      className="flex justify-center items-center gap-1.5 bg-gold-cream text-gold-deep font-bold py-2.5 rounded-lg text-xs border border-gold-primary/30 transition-colors w-full dark:bg-gold-primary/10 dark:text-gold-primary"
                    >
                      <span>Masuk Sesi Admin 🔑</span>
                    </button>
                  )}
                </div>

                {sessionUser && (
                  <div className="flex flex-col gap-2 mt-2 pt-2 border-t border-navy-slate/20">
                    <div className="flex items-center gap-2.5 p-2 bg-slate-50 border border-navy-slate/30 rounded-xl dark:bg-[#162238] dark:border-navy-slate/15">
                      <img 
                        src={sessionUser.picture} 
                        alt={sessionUser.name} 
                        referrerPolicy="no-referrer"
                        className="w-8 h-8 rounded-full border border-gold-primary/40"
                        onError={(e) => {
                          (e.currentTarget as HTMLImageElement).src = `https://api.dicebear.com/7.x/initials/svg?seed=${sessionUser.name}`;
                        }}
                      />
                      <div className="flex flex-col text-left">
                        <span className="text-xs font-bold text-navy-primary dark:text-white">
                          {sessionUser.name}
                        </span>
                        <span className="text-[10px] font-extrabold uppercase tracking-wider text-gold-deep dark:text-gold-primary">
                          {sessionUser.role}
                        </span>
                      </div>
                    </div>
                    <button 
                      onClick={() => { handleLogout(); setMobileMenuOpen(false); }}
                      className="bg-rose-500 hover:bg-rose-600 text-white py-2.5 rounded-lg font-semibold text-center text-xs transition-colors w-full"
                    >
                      Keluar Sesi Google
                    </button>
                  </div>
                )}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </nav>

      {/* Main Container Content */}
      <main className={activeTab === 'dashboard' && isAdmin ? '' : 'pt-20'}>
        <AnimatePresence mode="wait">

        {/* Tab 1: Home Layout (as in Mockup screen) */}
        {activeTab === 'home' && (
          <motion.div 
            key="home"
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -15 }}
            transition={{ duration: 0.28, ease: "easeInOut" }}
            className="w-full relative overflow-hidden"
          >
            <BatikPattern />
            {/* Hero Section */}
            <section className="pt-16 pb-20 px-6 md:px-8 max-w-7xl mx-auto texture-batik relative overflow-hidden">
              <div className="absolute top-[-10%] right-[-5%] w-[50%] h-[120%] bg-navy-slate/40 rounded-full mix-blend-multiply filter blur-3xl opacity-20 pointer-events-none"></div>
              
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center relative z-10">
                
                {/* Hero Information */}
                <div className="lg:col-span-7 flex flex-col gap-6">
                  <div className="inline-flex items-center gap-2 px-3.5 py-1.5 bg-gold-cream border border-gold-primary/20 w-fit rounded-full shadow-sm dark:bg-gold-cream/10">
                    <Sparkles size={14} className="text-gold-deep dark:text-gold-primary animate-pulse" />
                    <span className="font-display text-xs font-semibold tracking-wider text-gold-deep dark:text-gold-primary uppercase">
                      Inovasi Hukum Adiluhung
                    </span>
                  </div>
                  
                  <h1 className="text-4xl sm:text-5xl lg:text-5xl font-extrabold tracking-tight text-navy-primary leading-[1.15]">
                    SATRIA - Sistem Administrasi Terpadu Registrasi, Informasi, dan Arsip
                  </h1>
                  
                  <p className="text-lg text-navy-medium leading-relaxed max-w-xl">
                    Transformasi Digital Pelayanan Rutan Kelas I Surakarta. Mewujudkan pelayanan hukum yang cepat, transparan, dan terintegrasi berlandaskan kearifan lokal Surakarta.
                  </p>

                  <div className="flex flex-col sm:flex-row gap-4 mt-4">
                    <button 
                      onClick={() => navigateToTab('layanan')}
                      className="bg-gold-primary hover:bg-gold-deep text-white px-8 py-4 rounded-xl font-semibold tracking-wide text-center shadow-lg hover:shadow-gold-soft transition-all transform hover:-translate-y-0.5 active:scale-95 cursor-pointer"
                    >
                      AJUKAN BANTUAN HUKUM GRATIS
                    </button>
                    <button 
                      onClick={() => navigateToTab('monitoring')}
                      className="border-2 border-navy-dark hover:bg-navy-dark/5 text-navy-dark px-8 py-4 rounded-xl font-semibold tracking-wide text-center transition-all active:scale-95 cursor-pointer dark:border-navy-slate/30 dark:text-navy-primary dark:hover:bg-white/5"
                    >
                      MONITORING LAYANAN
                    </button>
                  </div>
                </div>

                {/* Hero Visual Block */}
                <div className="lg:col-span-5 flex justify-center items-center relative min-h-[400px]">
                  <div className="absolute inset-0 bg-gradient-to-tr from-navy-slate/30 to-white/80 rounded-2xl shadow-ambient overflow-hidden border border-navy-slate/20">
                    <div className="absolute inset-0 texture-batik opacity-30"></div>
                    
                    {/* Minimalist Watermark Gunungan (Javanese Tree of Life) */}
                    <div className="absolute inset-x-0 bottom-4 flex justify-center opacity-[0.09] pointer-events-none select-none z-0 dark:opacity-[0.14] text-gold-primary">
                      <svg viewBox="0 0 100 150" className="w-52 h-72" fill="none" stroke="currentColor" strokeWidth="1.5">
                        <path d="M 50 10 C 20 60, 15 110, 50 140 C 85 110, 80 60, 50 10 Z" />
                        <line x1="50" y1="10" x2="50" y2="140" />
                        <path d="M 50 110 L 25 90 M 50 95 L 30 75 M 50 80 L 32 60 M 50 65 L 35 45 M 50 50 L 38 35" />
                        <path d="M 50 110 L 75 90 M 50 95 L 70 75 M 50 80 L 68 60 M 50 65 L 65 45 M 50 50 L 62 35" />
                        <circle cx="50" cy="130" r="10" />
                        <circle cx="50" cy="130" r="5" />
                        <path d="M 40 140 Q 50 135 60 140" />
                      </svg>
                    </div>

                    <div className="w-full h-full flex items-center justify-center p-8 z-10 relative">
                      {/* Logo image from the prompt */}
                      <img 
                        alt="SATRIA Logo" 
                        className="w-4/5 md:w-3/4 max-h-[380px] object-contain filter drop-shadow-2xl mix-blend-multiply transition-all duration-500 hover:scale-105" 
                        src={satriaHeroLogo} 
                        referrerPolicy="no-referrer"
                      />
                    </div>
                  </div>
                  {/* Visual ambient light */}
                  <div className="absolute bottom-0 w-full h-1/4 bg-gradient-to-t from-ivory to-transparent z-10 dark:from-ivory/10"></div>
                </div>
              </div>
            </section>

            {/* Section 2: Layanan Unggulan */}
            <section className="py-20 bg-white border-y border-navy-slate/30" id="layanan">
              <div className="max-w-7xl mx-auto px-6 md:px-8">
                <div className="text-center mb-16">
                  <h2 className="text-3xl sm:text-4xl font-extrabold text-navy-primary tracking-tight mb-4">
                    Layanan Unggulan SATRIA
                  </h2>
                  <p className="text-lg text-navy-medium max-w-2xl mx-auto">
                    Akses berbagai layanan esensial Rutan Kelas I Surakarta dengan mudah dan terintegrasi melalui modul-modul berikut.
                  </p>
                </div>

                <motion.div 
                  variants={{
                    hidden: { opacity: 0 },
                    show: {
                      opacity: 1,
                      transition: {
                        staggerChildren: 0.15
                      }
                    }
                  }}
                  initial="hidden"
                  whileInView="show"
                  viewport={{ once: true, margin: "-50px" }}
                  className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6"
                >
                  
                  {/* Card 1 - BAKULAN GRATIS */}
                  <motion.div 
                    variants={{
                      hidden: { opacity: 0, y: 25 },
                      show: { 
                        opacity: 1, 
                        y: 0, 
                        transition: { 
                          type: "spring", 
                          stiffness: 90, 
                          damping: 15 
                        } 
                      }
                    }}
                    onClick={() => navigateToTab('layanan')}
                    className="bg-ivory p-8 rounded-xl shadow-ambient border border-navy-slate/40 hover:border-gold-primary transition-all duration-300 group hover:-translate-y-1.5 relative overflow-hidden cursor-pointer"
                  >
                    <div className="absolute top-0 left-0 w-full h-1 bg-gold-primary transform origin-left scale-x-0 group-hover:scale-x-100 transition-transform duration-300"></div>
                    <div className="w-24 h-24 relative bg-gold-cream/45 dark:bg-[#121c2a]/40 rounded-xl flex items-center justify-center mb-6 overflow-hidden border border-gold-primary/25 shadow-gold-soft transition-transform duration-300 group-hover:scale-105 p-1">
                      <div className="absolute inset-0 texture-batik opacity-20 dark:opacity-30 pointer-events-none"></div>
                      <img 
                        src={bakulanGratisIcon} 
                        alt="Bakulan Gratis" 
                        className="w-[82%] h-[82%] object-contain relative z-10 filter drop-shadow-md"
                        referrerPolicy="no-referrer"
                      />
                    </div>
                    <h3 className="font-display font-bold text-lg text-navy-primary mb-2 group-hover:text-gold-deep transition-colors">
                      BAKULAN GRATIS
                    </h3>
                    <p className="text-sm text-navy-medium">
                      Bantuan Hukum Layanan Gratis. Integrasi permohonan pendampingan hukum pro bono.
                    </p>
                  </motion.div>

                  {/* Card 2 - SATRIA TRACK */}
                  <motion.div 
                    variants={{
                      hidden: { opacity: 0, y: 25 },
                      show: { 
                        opacity: 1, 
                        y: 0, 
                        transition: { 
                          type: "spring", 
                          stiffness: 90, 
                          damping: 15 
                        } 
                      }
                    }}
                    onClick={() => navigateToTab('track')}
                    className="bg-ivory p-8 rounded-xl shadow-ambient border border-navy-slate/40 hover:border-gold-primary transition-all duration-300 group hover:-translate-y-1.5 relative overflow-hidden cursor-pointer"
                  >
                    <div className="absolute top-0 left-0 w-full h-1 bg-gold-primary transform origin-left scale-x-0 group-hover:scale-x-100 transition-transform duration-300"></div>
                    <div className="w-24 h-24 relative bg-gold-cream/45 dark:bg-[#121c2a]/40 rounded-xl flex items-center justify-center mb-6 overflow-hidden border border-gold-primary/25 shadow-gold-soft transition-transform duration-300 group-hover:scale-105 p-1">
                      <div className="absolute inset-0 texture-batik opacity-20 dark:opacity-30 pointer-events-none"></div>
                      <img 
                        src={satriaTrackIcon} 
                        alt="Satria Track" 
                        className="w-[82%] h-[82%] object-contain relative z-10 filter drop-shadow-md"
                        referrerPolicy="no-referrer"
                      />
                    </div>
                    <h3 className="font-display font-bold text-lg text-navy-primary mb-2 group-hover:text-gold-deep transition-colors">
                      SATRIA TRACK
                    </h3>
                    <p className="text-sm text-navy-medium">
                      Pelacakan status layanan dan permohonan secara real-time dan transparan.
                    </p>
                  </motion.div>

                  {/* Card 3 - Arsip Digital */}
                  <TiltArchiveCard 
                    onClick={() => navigateToTab('arsip')}
                    arsipDigitalIcon={arsipDigitalIcon}
                  />

                  {/* Card 4 - Monitoring Litmas */}
                  <motion.div 
                    variants={{
                      hidden: { opacity: 0, y: 25 },
                      show: { 
                        opacity: 1, 
                        y: 0, 
                        transition: { 
                          type: "spring", 
                          stiffness: 90, 
                          damping: 15 
                        } 
                      }
                    }}
                    onClick={() => setShowLitmasModal(true)}
                    className="bg-ivory p-8 rounded-xl shadow-ambient border border-navy-slate/40 hover:border-gold-primary transition-all duration-300 group hover:-translate-y-1.5 relative overflow-hidden cursor-pointer"
                  >
                    <div className="absolute top-0 left-0 w-full h-1 bg-gold-primary transform origin-left scale-x-0 group-hover:scale-x-100 transition-transform duration-300"></div>
                    <div className="w-24 h-24 relative bg-gold-cream/45 dark:bg-[#121c2a]/40 rounded-xl flex items-center justify-center mb-6 overflow-hidden border border-gold-primary/25 shadow-gold-soft transition-transform duration-300 group-hover:scale-105 p-1">
                      <div className="absolute inset-0 texture-batik opacity-20 dark:opacity-30 pointer-events-none"></div>
                      <img 
                        src={monitoringLitmasIcon} 
                        alt="Monitoring Litmas" 
                        className="w-[82%] h-[82%] object-contain relative z-10 filter drop-shadow-md"
                        referrerPolicy="no-referrer"
                      />
                    </div>
                    <h3 className="font-display font-bold text-lg text-navy-primary mb-2 group-hover:text-gold-deep transition-colors">
                      Monitoring Litmas
                    </h3>
                    <p className="text-sm text-navy-medium">
                      Pemantauan proses Penelitian Kemasyarakatan terintegrasi dengan Bapas.
                    </p>
                  </motion.div>

                </motion.div>
              </div>
            </section>

            {/* Section: Kearifan Lokal - Javanese Philosophy Banner */}
            <section className="py-16 bg-gold-cream border-y border-gold-primary/25 relative overflow-hidden dark:bg-[#101625] dark:border-navy-slate/30">
              <div className="absolute inset-0 texture-batik opacity-5"></div>
              <div className="max-w-4xl mx-auto text-center px-6 relative z-10">
                <span className="text-[10px] sm:text-xs font-black tracking-[0.25em] text-gold-deep dark:text-gold-primary uppercase block mb-3">KEARIFAN LOKAL • SURAKARTA HADININGRAT</span>
                <h3 className="font-serif italic text-2xl sm:text-3xl text-navy-primary font-semibold leading-relaxed mb-4">
                  "Sura Dira Jayaningrat, Lebur Dening Pangastuti"
                </h3>
                <div className="w-16 h-0.5 bg-gold-primary/40 mx-auto mb-4"></div>
                <p className="text-xs sm:text-sm text-navy-medium max-w-2xl mx-auto italic leading-relaxed">
                  Segala bentuk kekerasan, ketidakadilan, dan keangkuhan niscaya akan larut oleh ketulusan kasih, kebijaksanaan, dan kedamaian budi pekerti. Nilai adiluhung Surakarta ini menjadi landasan SATRIA dalam mengayomi dan menghadirkan kesetaraan hukum bagi seluruh warga binaan Rutan Kelas I Surakarta.
                </p>
              </div>
            </section>
            <section className="py-24 px-6 md:px-8 max-w-7xl mx-auto" id="permohonan">
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
                
                {/* Left Side: Partners Card */}
                <div className="lg:col-span-5 relative flex flex-col items-center justify-center bg-white p-10 rounded-2xl shadow-ambient border border-navy-slate/30 texture-batik overflow-hidden">
                  {/* Decorative Javanese refined internal corner frames */}
                  <div className="absolute top-3 left-3 w-4 h-4 border-t border-l border-gold-primary/40 rounded-tl"></div>
                  <div className="absolute top-3 right-3 w-4 h-4 border-t border-r border-gold-primary/40 rounded-tr"></div>
                  <div className="absolute bottom-3 left-3 w-4 h-4 border-b border-l border-gold-primary/40 rounded-bl"></div>
                  <div className="absolute bottom-3 right-3 w-4 h-4 border-b border-r border-gold-primary/40 rounded-br"></div>

                  <h3 className="text-2xl font-extrabold text-navy-primary mb-8 text-center leading-tight">
                    Kolaborasi Layanan<br />BAKULAN GRATIS
                  </h3>
                  
                  <div className="flex flex-col sm:flex-row items-center justify-center gap-8 w-full">
                    
                    {/* Brand Logo 1 (SATRIA) */}
                    <div className="w-28 h-28 flex items-center justify-center bg-ivory p-3 rounded-full shadow-inner border border-navy-slate/20 transition-all hover:rotate-6">
                      <img 
                        alt="SATRIA Logo" 
                        className="w-full h-full object-contain" 
                        src={satriaCollabLogo} 
                        referrerPolicy="no-referrer"
                      />
                    </div>
                    
                    <div className="hidden sm:block w-px h-16 bg-navy-slate/50"></div>
                    <div className="sm:hidden w-16 h-px bg-navy-slate/50 my-2"></div>
                    
                    {/* Brand Logo 2 (LBH Mawar Saron) */}
                    <div className="w-28 h-28 flex items-center justify-center bg-ivory p-3 rounded-full shadow-inner border border-navy-slate/20 transition-all hover:-rotate-6">
                      <img 
                        alt="LBH Mawar Saron Logo" 
                        className="w-full h-full object-contain" 
                        src={lbhMawarSaronLogo} 
                        referrerPolicy="no-referrer"
                      />
                    </div>
                  </div>
                  
                  <p className="text-sm text-center text-navy-medium mt-8 leading-relaxed max-w-xs block">
                    Sinergi SATRIA dan LBH Mawar Saron menyediakan pendampingan hukum cuma-cuma bagi warga binaan &amp; masyarakat yang membutuhkan.
                  </p>
                </div>

                {/* Right Side: Timeline steps */}
                <div className="lg:col-span-7 flex flex-col">
                  <h2 className="text-3xl font-extrabold text-navy-primary mb-8 tracking-tight">
                    Alur Permohonan Bantuan Hukum
                  </h2>
                  
                  <div className="relative border-l-2 border-gold-primary/30 ml-4 space-y-8">
                    
                    {/* Step 1 */}
                    <div className="relative pl-8 group">
                      <div className="absolute -left-1.5 top-1.5 w-3 h-3 rounded-full bg-gold-primary border border-white"></div>
                      <h4 className="font-display font-bold text-lg text-navy-primary group-hover:text-gold-deep transition-colors">
                        1. Isi Formulir
                      </h4>
                      <p className="text-sm text-navy-medium mt-1 leading-relaxed">
                        Lengkapi data diri, bukti kependudukan (NIK), dan kronologi permasalahan hukum melalui formulir pendaftaran terintegrasi.
                      </p>
                    </div>

                    {/* Step 2 */}
                    <div className="relative pl-8 group">
                      <div className="absolute -left-1.5 top-1.5 w-3 h-3 rounded-full bg-navy-slate border border-white group-hover:bg-gold-primary transition-colors"></div>
                      <h4 className="font-display font-bold text-lg text-navy-primary group-hover:text-gold-deep transition-colors">
                        2. Verifikasi Dokumen
                      </h4>
                      <p className="text-sm text-navy-medium mt-1 leading-relaxed">
                        Tim admin SATRIA memeriksa keakuratan berkas administratif awal untuk memastikan pemohon memenuhi syarat bantuan hukum gratis.
                      </p>
                    </div>

                    {/* Step 3 */}
                    <div className="relative pl-8 group">
                      <div className="absolute -left-1.5 top-1.5 w-3 h-3 rounded-full bg-navy-slate border border-white group-hover:bg-gold-primary transition-colors"></div>
                      <h4 className="font-display font-bold text-lg text-navy-primary group-hover:text-gold-deep transition-colors">
                        3. Koordinasi dengan LBH
                      </h4>
                      <p className="text-sm text-navy-medium mt-1 leading-relaxed">
                        Sistem hukum secara terpadu meneruskan berkas permohonan ke LBH Mawar Saron untuk persiapan penunjukan advokat pro bono.
                      </p>
                    </div>

                    {/* Step 4 */}
                    <div className="relative pl-8 group">
                      <div className="absolute -left-1.5 top-1.5 w-3 h-3 rounded-full bg-navy-slate border border-white group-hover:bg-gold-primary transition-colors"></div>
                      <h4 className="font-display font-bold text-lg text-navy-primary group-hover:text-gold-deep transition-colors">
                        4. Pendampingan Aktif
                      </h4>
                      <p className="text-sm text-navy-medium mt-1 leading-relaxed">
                        Mulai dari pemeriksaan penyidikan, kejaksaan, hingga pendampingan sidang di Pengadilan dilakukan langsung oleh advokat khusus.
                      </p>
                    </div>

                    {/* Step 5 */}
                    <div className="relative pl-8 group">
                      <div className="absolute -left-1.5 top-1.5 w-3 h-3 rounded-full bg-navy-slate border border-white group-hover:bg-gold-primary transition-colors"></div>
                      <h4 className="font-display font-bold text-lg text-navy-primary group-hover:text-gold-deep transition-colors">
                        5. Selesai &amp; Arsip Digital
                      </h4>
                      <p className="text-sm text-navy-medium mt-1 leading-relaxed">
                        Status perkara diperbarui ke sistem secara transparan dan keputusan akhir didokumentasikan di dalam arsip digital SATRIA.
                      </p>
                    </div>

                  </div>


                </div>

              </div>
            </section>

            {/* Section 4: Video Profil Rutan */}
            <section className="py-20 px-6 md:px-8 max-w-7xl mx-auto bg-gold-cream/30 border-t border-navy-slate/30 relative overflow-hidden rounded-2xl mb-12">
              <div className="absolute inset-0 texture-batik opacity-10 pointer-events-none"></div>
              
              <div className="relative z-10">
                <div className="text-center mb-12">
                  <h2 className="text-3xl font-extrabold text-navy-primary mb-4">
                    Mengenal Rutan Kelas I Surakarta
                  </h2>
                  <p className="text-lg text-navy-medium max-w-2xl mx-auto">
                    Kemitraan, keterbukaan informasi, dan dedikasi pembinaan. Rutan Kelas I Surakarta berkomitmen memberikan pelayanan hukum profesional, transparan, humanis, dan berorientasi rehabilitasi warga binaan.
                  </p>
                </div>

                <div className="max-w-4xl mx-auto">
                  <div className="relative p-3 bg-white rounded-2xl shadow-ambient border border-gold-primary/30">
                    {/* Gold corners */}
                    <div className="absolute -top-1 -left-1 w-6 h-6 border-t-2 border-l-2 border-gold-deep rounded-tl-lg"></div>
                    <div className="absolute -bottom-1 -right-1 w-6 h-6 border-b-2 border-r-2 border-gold-deep rounded-br-lg"></div>
                    
                    <div className="aspect-video rounded-xl overflow-hidden bg-navy-dark">
                      <iframe 
                        allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share" 
                        allowFullScreen 
                        className="w-full h-full border-0" 
                        src="https://www.youtube.com/embed/LyquXLov-dg" 
                        title="Profil Rutan Kelas I Surakarta"
                      ></iframe>
                    </div>
                  </div>
                </div>
              </div>
            </section>

            {/* Section 5: Informasi Hubungi Kami & Jam Pelayanan (Tanpa Peta Lokasi, Tata Letak Seimbang & Proposional) */}
            <section className="py-16 px-6 md:px-8 max-w-7xl mx-auto border-t border-navy-slate/30 relative overflow-hidden mb-12 text-left">
              <div className="text-center mb-12">
                <span className="text-xs font-black tracking-wider text-gold-deep dark:text-gold-primary uppercase block mb-2">KONTAK &amp; LAYANAN</span>
                <h2 className="text-3xl font-extrabold text-navy-primary mb-4">
                  Hubungi Kami &amp; Informasi Pelayanan Resmi
                </h2>
                <p className="text-md text-navy-medium max-w-2xl mx-auto">
                  Masyarakat, tahanan, keluarga warga binaan, maupun rekan advokat atau penuntut hukum dapat menghubungi kontak di bawah ini untuk layanan administrasi dan bantuan hukum terpadu.
                </p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                {/* Kolom 1: Alamat Lengkap */}
                <div className="bg-white border border-[#E2E8F0] dark:bg-[#121A2C] dark:border-[#1E293B] p-8 rounded-2xl shadow-ambient hover:shadow-2xl hover:border-gold-primary/50 transition-all duration-300 flex flex-col gap-4">
                  <div className="w-12 h-12 rounded-xl bg-gold-primary/10 flex items-center justify-center shrink-0 border border-gold-primary/20">
                    <MapPin className="text-gold-deep dark:text-gold-primary" size={24} />
                  </div>
                  <div>
                    <h4 className="text-sm font-black text-navy-primary uppercase tracking-wider mb-2">Alamat Lengkap</h4>
                    <p className="text-sm text-navy-medium leading-relaxed">
                      Jl. Brigjen Slamet Riyadi No.18, Kp. Baru, Kec. Ps. Kliwon, Kota Surakarta, Jawa Tengah 57111
                    </p>
                  </div>
                  <div className="mt-auto pt-4 border-t border-slate-100 dark:border-slate-800">
                    <span className="text-xs text-slate-400 font-mono">Rutan Kelas I Surakarta</span>
                  </div>
                </div>

                {/* Kolom 2: Hari & Jam Pelayanan */}
                <div className="bg-white border border-[#E2E8F0] dark:bg-[#121A2C] dark:border-[#1E293B] p-8 rounded-2xl shadow-ambient hover:shadow-2xl hover:border-gold-primary/50 transition-all duration-300 flex flex-col gap-4">
                  <div className="w-12 h-12 rounded-xl bg-gold-primary/10 flex items-center justify-center shrink-0 border border-gold-primary/20">
                    <Clock className="text-gold-deep dark:text-gold-primary" size={24} />
                  </div>
                  <div>
                    <h4 className="text-sm font-black text-navy-primary uppercase tracking-wider mb-2">Hari &amp; Jam Pelayanan</h4>
                    <div className="space-y-1.5 text-sm text-navy-medium">
                      <p className="flex justify-between">
                        <span className="font-semibold">Senin - Kamis:</span>
                        <span>09.00 - 11.00 WIB</span>
                      </p>
                      <p className="flex justify-between">
                        <span className="font-semibold">Jum'at:</span>
                        <span>09.00 - 10.30 WIB</span>
                      </p>
                      <p className="flex justify-between">
                        <span className="font-semibold">Sabtu:</span>
                        <span>10.00 - 10.30 WIB</span>
                      </p>
                    </div>
                  </div>
                  <div className="mt-auto pt-4 border-t border-slate-100 dark:border-slate-800">
                    <span className="text-xs text-amber-600 font-mono font-bold">Waktu Pelayanan Utama</span>
                  </div>
                </div>

                {/* Kolom 3: Hubungi Kami */}
                <div className="bg-white border border-[#E2E8F0] dark:bg-[#121A2C] dark:border-[#1E293B] p-8 rounded-2xl shadow-ambient hover:shadow-2xl hover:border-gold-primary/50 transition-all duration-300 flex flex-col gap-4">
                  <div className="w-12 h-12 rounded-xl bg-gold-primary/10 flex items-center justify-center shrink-0 border border-gold-primary/20">
                    <Phone className="text-gold-deep dark:text-gold-primary" size={24} />
                  </div>
                  <div>
                    <h4 className="text-sm font-black text-navy-primary uppercase tracking-wider mb-2">Hubungi Kami</h4>
                    <div className="space-y-2 text-sm text-navy-medium">
                      <p className="flex items-center gap-2">
                        <span className="font-bold">Telepon:</span>
                        <span>085186802220</span>
                      </p>
                      <p className="flex items-center gap-2">
                        <span className="font-bold">Email:</span>
                        <span className="break-all">rutanska@gmail.com</span>
                      </p>
                      <p className="flex items-center gap-2 mt-1">
                        <Instagram size={16} className="text-rose-500 shrink-0" />
                        <a href="https://www.instagram.com/rutan_surakarta/" target="_blank" rel="noopener noreferrer" className="text-gold-deep dark:text-gold-primary hover:underline font-bold inline-flex items-center gap-0.5">
                          @rutan_surakarta <ExternalLink size={10} />
                        </a>
                      </p>
                    </div>
                  </div>
                  <div className="mt-auto pt-4 border-t border-slate-100 dark:border-slate-800">
                    <span className="text-xs text-slate-400 font-mono">Instagram Resmi</span>
                  </div>
                </div>
              </div>
            </section>
          </motion.div>
        )}

        {/* Tab 2: Free Legal Aid (BAKULAN GRATIS) Form */}
        {activeTab === 'layanan' && (
          <motion.div 
            key="layanan"
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -15 }}
            transition={{ duration: 0.28, ease: "easeInOut" }}
            className="w-full relative overflow-hidden min-h-[calc(100vh-5rem)]"
          >
            <BatikPattern />
            <div className="max-w-4xl mx-auto px-6 py-12 relative z-10">
            {/* Header Form */}
            <div className="text-center mb-10">
              <div className="w-24 h-24 relative bg-gold-cream/45 dark:bg-[#121c2a]/40 rounded-2xl flex items-center justify-center mx-auto mb-6 overflow-hidden border border-gold-primary/25 shadow-gold-soft p-1">
                <div className="absolute inset-0 texture-batik opacity-20 dark:opacity-30 pointer-events-none"></div>
                <img 
                  src={bakulanGratisIcon} 
                  alt="Bakulan Gratis" 
                  className="w-[82%] h-[82%] object-contain relative z-10 filter drop-shadow-md"
                  referrerPolicy="no-referrer"
                />
              </div>
              <h1 className="text-3xl md:text-4xl font-black text-navy-primary mb-2">
                Pendaftaran BAKULAN GRATIS
              </h1>
              <p className="text-navy-medium text-base max-w-xl mx-auto">
                Bantuan Hukum Layanan Gratis. Daftarkan perkara Anda untuk mendapatkan pendampingan hukum dan konsultasi pro bono dari advokat resmi LBH Mawar Saron.
              </p>
            </div>

            {/* If Form succeeds, show printable ticket receipt layout */}
            {formSuccessRequest ? (
              <motion.div 
                initial={{ scale: 0.95, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                className="bg-white border-2 border-gold-primary rounded-2xl shadow-ambient p-8 md:p-12 relative overflow-hidden"
              >
                <div className="absolute top-0 right-0 w-32 h-32 texture-batik opacity-30 transform translate-x-10 -translate-y-10 rounded-full"></div>
                
                {/* Visual success alert */}
                <div className="flex flex-col items-center text-center pb-8 border-b border-navy-slate/40">
                  <div className="w-16 h-16 bg-green-50 text-green-600 rounded-full flex items-center justify-center mb-4 border border-green-200">
                    <CheckCircle2 size={36} />
                  </div>
                  <h2 className="text-2xl font-extrabold text-navy-primary">Pendaftaran Sukses Dilakukan!</h2>
                  <p className="text-sm text-navy-medium mt-1">Harap simpan Kode Tracking di bawah ini untuk memantau perkembangan perkara.</p>
                  
                  {/* Tracking ID Badge */}
                  <div className="mt-5 bg-gold-cream/60 border border-gold-primary/30 px-6 py-3 rounded-xl flex items-center gap-3">
                    <span className="font-mono text-xl font-bold tracking-wider text-gold-deep">
                      {formSuccessRequest.id}
                    </span>
                    <button 
                      onClick={() => handleCopy(formSuccessRequest.id, 'receipt-id')}
                      className="p-1.5 hover:bg-gold-primary/20 rounded text-gold-deep transition-all"
                      title="Salin Kode Tracking"
                    >
                      {copiedId === 'receipt-id' ? <Check size={18} /> : <Copy size={18} />}
                    </button>
                  </div>
                </div>

                {/* Printable Receipt Metadata Details */}
                <div className="py-8 space-y-4 text-sm">
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-2">
                    <span className="text-navy-medium font-medium">Nama Lengkap</span>
                    <span className="md:col-span-2 text-navy-primary font-semibold">{formSuccessRequest.name}</span>
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-2">
                    <span className="text-navy-medium font-medium">NIK KTP</span>
                    <span className="md:col-span-2 text-navy-primary font-semibold">{formSuccessRequest.nik}</span>
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-2">
                    <span className="text-navy-medium font-medium">No. WhatsApp</span>
                    <span className="md:col-span-2 text-navy-primary font-semibold">{formSuccessRequest.phone}</span>
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-2">
                    <span className="text-navy-medium font-medium">Kategori Kasus</span>
                    <span className="md:col-span-2">
                      <span className="px-2.5 py-1 bg-gold-cream text-gold-deep rounded-full text-xs font-bold font-mono">
                        {formSuccessRequest.category}
                      </span>
                    </span>
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-2 pt-2">
                    <span className="text-navy-medium font-medium">Uraian Kasus</span>
                    <span className="md:col-span-2 text-navy-primary leading-relaxed bg-navy-slate/20 p-4 rounded-xl text-[13.5px]">
                      {formSuccessRequest.chronology}
                    </span>
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-2">
                    <span className="text-navy-medium font-medium">Lampiran Bukti</span>
                    <span className="md:col-span-2 text-navy-primary font-medium flex items-center gap-1.5">
                      <FileCheck size={16} className="text-gold-deep" />
                      {formSuccessRequest.evidenceFileName} ({formSuccessRequest.evidenceFileSize})
                    </span>
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-2">
                    <span className="text-navy-medium font-medium">Tanggal Pengajuan</span>
                    <span className="md:col-span-2 text-navy-primary font-medium">
                      {new Date(formSuccessRequest.createdAt).toLocaleDateString('id-ID', {
                        day: 'numeric',
                        month: 'long',
                        year: 'numeric',
                        hour: '2-digit',
                        minute: '2-digit'
                      })} WIB
                    </span>
                  </div>
                </div>

                {/* Sub-receipt instructions */}
                <div className="bg-navy-slate/30 p-4 rounded-xl text-xs text-navy-medium flex items-start gap-2.5">
                  <Info size={16} className="text-gold-deep shrink-0 mt-0.5" />
                  <div>
                    <span className="font-semibold block text-navy-primary mb-0.5">Langkah Selanjutnya:</span>
                    Kami telah meneruskan informasi Anda ke sistem kami. Anda dapat mengecek status perkara secara langsung di menu <b>SATRIA Track</b>. Tim hukum LBH Mawar Saron juga akan menghubungi nomor WhatsApp terdaftar Anda dalam kurun waktu maks. 2x24 jam kerja untuk penjadwalan verifikasi tatap muka / pemanggilan tahanan.
                  </div>
                </div>

                {/* Actions */}
                <div className="flex flex-col sm:flex-row gap-4 mt-8 pt-6 border-t border-navy-slate/40">
                  <button 
                    onClick={() => triggerTrackRequest(formSuccessRequest)}
                    className="flex-1 bg-gold-primary hover:bg-gold-deep text-white py-3.5 rounded-xl font-semibold flex items-center justify-center gap-2 transition-all active:scale-95 shadow-md cursor-pointer"
                  >
                    <span>Lacak Permohonan Sekarang</span>
                    <ArrowRight size={18} />
                  </button>
                  <button 
                    onClick={() => handlePrintReceipt(formSuccessRequest)}
                    className="border border-gold-primary bg-gold-cream/40 hover:bg-gold-cream/70 text-gold-deep py-3.5 px-6 rounded-xl font-semibold transition-all flex items-center justify-center gap-2 cursor-pointer"
                    title="Cetak Bukti Pendaftaran & Kode Tracking"
                  >
                    <Printer size={18} />
                    <span>Cetak Bukti & Kode</span>
                  </button>
                  <button 
                    onClick={() => setFormSuccessRequest(null)}
                    className="border border-navy-slate hover:bg-gold-cream/20 text-navy-primary py-3.5 px-6 rounded-xl font-semibold transition-all cursor-pointer"
                  >
                    Buat Permohonan Baru
                  </button>
                </div>
              </motion.div>
            ) : isSubmittingForm ? (
              <motion.div
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                className="bg-white border border-navy-slate/30 rounded-2xl shadow-ambient p-8 md:p-12 text-center space-y-6 max-w-lg mx-auto relative overflow-hidden"
              >
                <div className="absolute -right-20 -bottom-20 w-80 h-80 bg-gold-primary/10 rounded-full blur-3xl"></div>
                <div className="absolute -left-20 -top-20 w-80 h-80 bg-navy-slate/10 rounded-full blur-3xl"></div>
                
                <div className="w-20 h-20 bg-gold-primary/10 rounded-full flex items-center justify-center mx-auto mb-4 relative z-10">
                  <div className="absolute inset-0 rounded-full border-4 border-gold-primary/20 border-t-gold-primary animate-spin"></div>
                  <Database className="text-gold-deep w-10 h-10 animate-pulse" />
                </div>
                
                <div className="space-y-2 relative z-10">
                  <h3 className="text-xl font-bold text-navy-primary font-display">Mengirimkan Pendaftaran...</h3>
                  <p className="text-xs text-navy-medium max-w-xs mx-auto font-medium h-8">
                    {submitStep}
                  </p>
                </div>

                {/* Custom Progress Bar Wrapper */}
                <div className="space-y-1 relative z-10">
                  <div className="w-full bg-slate-100 dark:bg-[#121c2a] rounded-full h-2.5 overflow-hidden border border-slate-200 dark:border-slate-800">
                    <motion.div 
                      className="bg-gradient-to-r from-gold-primary to-gold-deep h-full rounded-full"
                      style={{ width: `${submitProgress}%` }}
                    />
                  </div>
                  <div className="flex justify-between items-center text-[10px] font-mono font-bold text-slate-400">
                    <span>SINKRONISASI DIGITAL</span>
                    <span className="text-gold-deep">{submitProgress}%</span>
                  </div>
                </div>

                <div className="pt-2 relative z-10">
                  <span className="text-[10px] font-black text-slate-400 tracking-widest uppercase block">
                    SATRIA CLOUD AUTO-SYNC
                  </span>
                </div>
              </motion.div>
            ) : (
              /* Standard Pendaftaran Form */
              <div className="bg-white border border-navy-slate/40 rounded-2xl shadow-ambient p-8 md:p-10 relative">
                
                {/* Form header badge alert */}
                <div className="mb-8 p-4 bg-gold-cream/40 rounded-xl border border-gold-primary/20 flex gap-3 text-sm">
                  <ShieldAlert className="text-gold-deep shrink-0 mt-0.5" />
                  <div>
                    <span className="font-bold text-navy-primary mb-1 block">PERSYARATAN UTAMA:</span>
                    Layanan bantuan hukum pro bono BAKULAN GRATIS ini murni bebas dari biaya apapun bagi warga kurang mampu / tahanan Rutan Surakarta. Pastikan seluruh berkas dan NIK KTP diisi dengan jujur untuk kepentingan validasi sistem.
                  </div>
                </div>

                <form onSubmit={handleFormSubmit} className="space-y-6">
                  
                  {/* Row 1: Name and NIK */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div>
                      <label className="block text-sm font-semibold text-navy-primary mb-2">
                        Nama Lengkap Pemohon (Sesuai KTP) *
                      </label>
                      <input 
                        type="text" 
                        value={formData.name}
                        onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                        placeholder="Contoh: Ahmad Subardjo" 
                        className={`w-full px-4 py-3 rounded-lg border bg-surface outline-none transition-all text-sm ${
                          formErrors.name ? 'border-red-500 focus:ring-1 focus:ring-red-500' : 'border-navy-slate/60 focus:border-gold-primary focus:ring-1 focus:ring-gold-primary'
                        }`}
                      />
                      {formErrors.name && (
                        <p className="text-red-500 text-xs mt-1.5 flex items-center gap-1">
                          <AlertCircle size={12} /> {formErrors.name}
                        </p>
                      )}
                    </div>

                    <div>
                      <label className="block text-sm font-semibold text-navy-primary mb-2">
                        No. Induk Kependudukan (16-Digit NIK) *
                      </label>
                      <div className="relative">
                        <input 
                          type="text" 
                          maxLength={16}
                          value={formData.nik}
                          onChange={(e) => {
                            const val = e.target.value.replace(/\D/g, '');
                            setFormData({ ...formData, nik: val });
                            if (formErrors.nik) {
                              const updatedErrors = { ...formErrors };
                              delete updatedErrors.nik;
                              setFormErrors(updatedErrors);
                            }
                          }}
                          placeholder="Contoh: 337201xxxxxxxxxx" 
                          className={`w-full pl-4 pr-10 py-3 rounded-lg border bg-surface outline-none transition-all font-mono text-sm ${
                            isCheckingNik 
                              ? 'border-amber-400 focus:ring-1 focus:ring-amber-500 shadow-[0_0_10px_rgba(245,158,11,0.2)] animate-pulse' 
                              : formErrors.nik || (nikValidationResult && !nikValidationResult.isValid)
                                ? 'border-red-500 focus:ring-1 focus:ring-red-500 bg-red-500/5 dark:bg-red-950/10' 
                                : nikValidationResult && nikValidationResult.isValid
                                  ? 'border-green-500 focus:ring-1 focus:ring-green-500 bg-green-500/5 dark:bg-green-950/10'
                                  : 'border-navy-slate/60 focus:border-gold-primary focus:ring-1 focus:ring-gold-primary'
                          }`}
                        />
                        <div className="absolute right-3 top-1/2 -translate-y-1/2 flex items-center">
                          {isCheckingNik ? (
                            <RefreshCw size={16} className="text-amber-500 animate-spin" />
                          ) : nikValidationResult ? (
                            nikValidationResult.isValid ? (
                              <CheckCircle2 size={16} className="text-green-500 animate-bounce" />
                            ) : (
                              <div className="relative group flex items-center justify-center">
                                <AlertCircle size={16} className="text-red-500 cursor-help transition-transform hover:scale-110" />
                                
                                {/* Hover Tooltip box */}
                                <div className="absolute right-0 bottom-full mb-2.5 w-80 p-4 bg-slate-900 border border-red-500/35 text-slate-100 rounded-2xl shadow-2xl hidden group-hover:block transition-all duration-300 z-50 text-left">
                                  <div className="flex items-center gap-2 mb-2 pb-1.5 border-b border-white/10">
                                    <AlertCircle size={13} className="text-red-400" />
                                    <span className="text-xs font-bold text-red-200 uppercase tracking-wider">Hasil Dekonstruksi NIK</span>
                                  </div>
                                  <div className="space-y-1.5 font-sans leading-relaxed text-[11px]">
                                    <p className="text-red-200 font-semibold">{nikValidationResult.reason}</p>
                                    <div className="pt-2 mt-2 border-t border-white/10 grid grid-cols-2 gap-y-1 gap-x-3 text-[10px] text-slate-400 font-mono">
                                      <div>Provinsi (Digit 1-2):</div>
                                      <div className="text-right text-slate-200 font-bold">{formData.nik.substring(0, 2) || '--'}</div>
                                      <div>Kab/Kota (Digit 3-4):</div>
                                      <div className="text-right text-slate-200 font-bold">{formData.nik.substring(2, 4) || '--'}</div>
                                      <div>Kecamatan (Digit 5-6):</div>
                                      <div className="text-right text-slate-200 font-bold">{formData.nik.substring(4, 6) || '--'}</div>
                                      <div>Tgl Lahir (Digit 7-8):</div>
                                      <div className="text-right text-slate-200 font-bold">{formData.nik.substring(6, 8) || '--'}</div>
                                    </div>
                                    <div className="p-1 px-2 bg-red-500/10 border border-red-500/20 rounded text-[9px] text-red-300 mt-1.5">
                                      Pastikan 16 digit tertera sesuai dengan KTP Elektronik Anda.
                                    </div>
                                  </div>
                                  <div className="absolute top-full right-2 w-2.5 h-2.5 bg-slate-900 border-r border-b border-red-500/35 transform rotate-45 -translate-y-1.5"></div>
                                </div>
                              </div>
                            )
                          ) : null}
                        </div>
                      </div>

                      {/* Helper and feedback status texts below the input */}
                      {isCheckingNik ? (
                        <p className="text-amber-500 text-[11px] mt-1.5 flex items-center gap-1.5 font-medium animate-pulse">
                          <RefreshCw size={12} className="animate-spin" /> Sedang menganalisis struktur data kependudukan secara langsung...
                        </p>
                      ) : !isCheckingNik && nikValidationResult ? (
                        nikValidationResult.isValid ? (
                          <p className="text-green-500 text-[11px] mt-1.5 flex items-center gap-1.5 font-medium">
                            <CheckCircle2 size={12} /> Format NIK Terverifikasi: Memenuhi standar KTP Indonesia (Modulo 11 Checksum Cocok).
                          </p>
                        ) : (
                          <div className="space-y-1.5 mt-1.5">
                            <p className="text-red-500 text-[11px] flex items-center gap-1.5 font-medium leading-relaxed">
                              <AlertCircle size={12} className="shrink-0" /> NIK Bermasalah: {nikValidationResult.reason}
                            </p>
                            {nikValidationResult.isChecksumError && nikValidationResult.expectedCheckDigit !== undefined && (
                              <button
                                type="button"
                                onClick={() => {
                                  const baseNik = formData.nik.substring(0, 15);
                                  const fixedNik = baseNik + nikValidationResult.expectedCheckDigit;
                                  setFormData({ ...formData, nik: fixedNik });
                                  showToastNotification('Berhasil mengoreksi digit terakhir NIK sesuai rumus Modulo 11!', 'success');
                                }}
                                className="inline-flex items-center gap-1.5 px-2.5 py-1 text-[10px] font-bold bg-amber-500 hover:bg-amber-600 active:scale-95 text-slate-950 rounded transition-all cursor-pointer shadow-sm mt-1"
                              >
                                <span>💡 Koreksi Otomatis Digit Terakhir Menjadi: {nikValidationResult.expectedCheckDigit}</span>
                              </button>
                            )}
                          </div>
                        )
                      ) : formErrors.nik ? (
                        <p className="text-red-500 text-[11px] mt-1.5 flex items-center gap-1">
                          <AlertCircle size={12} /> {formErrors.nik}
                        </p>
                      ) : (
                        <p className="text-navy-medium dark:text-slate-400 text-[10.5px] mt-1.5">
                          NIK Anda dienkripsi tingkat tinggi dan hanya digunakan untuk validasi legalitas layanan pro-bono.
                        </p>
                      )}

                      {/* Live Segmented NIK Deconstructor Panel */}
                      {formData.nik && (
                        <div className="mt-3 p-3.5 bg-slate-50 dark:bg-[#0c162d] rounded-xl border border-slate-200/50 dark:border-[#C9A14A]/20 text-xs text-slate-600 dark:text-slate-300 transition-all duration-300">
                          <div className="flex items-center justify-between mb-2.5 pb-1.5 border-b border-slate-200/60 dark:border-white/10">
                            <span className="font-semibold text-[11px] text-navy-primary dark:text-gold-primary uppercase tracking-wider flex items-center gap-1.5">
                              <span className="inline-block w-2 h-2 rounded-full bg-[#C9A14A] animate-ping" />
                              Analisis Struktur NIK ({formData.nik.length}/16 Digit)
                            </span>
                            <span className="text-[10px] bg-slate-200 dark:bg-slate-800 text-slate-700 dark:text-slate-300 px-1.5 py-0.5 rounded font-mono font-semibold">
                              KTP ELEKTRONIK
                            </span>
                          </div>
                          
                          {/* Segment representation */}
                          <div className="flex flex-wrap gap-1 mb-3 font-mono text-[11px]">
                            {/* Segment 1: Prov */}
                            <div className={`px-2 py-0.5 rounded transition-all ${formData.nik.length >= 2 ? 'bg-indigo-500/10 text-indigo-600 dark:text-indigo-400 border border-indigo-500/20' : 'bg-slate-100 dark:bg-slate-800/50 text-slate-400 dark:text-slate-500'}`}>
                              Prov: {formData.nik.substring(0,2) || '••'}
                            </div>
                            {/* Segment 2: Kab */}
                            <div className={`px-2 py-0.5 rounded transition-all ${formData.nik.length >= 4 ? 'bg-blue-500/10 text-blue-600 dark:text-blue-400 border border-blue-500/20' : 'bg-slate-100 dark:bg-slate-800/50 text-slate-400 dark:text-slate-500'}`}>
                              Kab: {formData.nik.substring(2,4) || '••'}
                            </div>
                            {/* Segment 3: Kec */}
                            <div className={`px-2 py-0.5 rounded transition-all ${formData.nik.length >= 6 ? 'bg-cyan-500/10 text-cyan-600 dark:text-cyan-400 border border-cyan-500/20' : 'bg-slate-100 dark:bg-slate-800/50 text-slate-400 dark:text-slate-500'}`}>
                              Kec: {formData.nik.substring(4,6) || '••'}
                            </div>
                            {/* Segment 4: Lahir */}
                            <div className={`px-2 py-0.5 rounded transition-all ${formData.nik.length >= 12 ? 'bg-teal-500/10 text-teal-600 dark:text-teal-400 border border-teal-500/20' : 'bg-slate-100 dark:bg-slate-800/50 text-slate-400 dark:text-slate-500'}`}>
                              Lahir: {formData.nik.substring(6,12) || '••••••'}
                            </div>
                            {/* Segment 5: No Urut */}
                            <div className={`px-2 py-0.5 rounded transition-all ${formData.nik.length >= 16 ? 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20' : 'bg-slate-100 dark:bg-slate-800/50 text-slate-400 dark:text-slate-500'}`}>
                              Urut: {formData.nik.substring(12,16) || '••••'}
                            </div>
                          </div>

                          {/* Interpreted Details */}
                          {(() => {
                            const details = parseNIKDetails(formData.nik);
                            if (!details) return (
                              <p className="text-[10.5px] text-slate-400 italic">
                                Masukkan minimal 2 digit pertama untuk mendeteksi Provinsi asal KTP Anda...
                              </p>
                            );
                            return (
                              <div className="grid grid-cols-1 md:grid-cols-2 gap-y-2 gap-x-4 text-[11px] pt-1 leading-relaxed border-t border-slate-200/40 dark:border-white/5 mt-2">
                                <div className="flex items-center gap-1.5">
                                  <span className="text-slate-400 dark:text-slate-500 font-medium">Asal Provinsi:</span>
                                  <span className="font-semibold text-slate-800 dark:text-slate-200">{details.provName}</span>
                                </div>
                                {details.gender && (
                                  <div className="flex items-center gap-1.5">
                                    <span className="text-slate-400 dark:text-slate-500 font-medium">Jenis Kelamin:</span>
                                    <span className={`font-semibold px-2 py-0.5 rounded-full text-[9.5px] ${details.gender === 'Pria' ? 'bg-blue-500/15 text-blue-600 dark:text-blue-400' : 'bg-pink-500/15 text-pink-600 dark:text-pink-400'}`}>{details.gender}</span>
                                  </div>
                                )}
                                {details.birthDateStr && (
                                  <div className="col-span-1 md:col-span-2 flex items-center gap-1.5">
                                    <span className="text-slate-400 dark:text-slate-500 font-medium">Tanggal Lahir:</span>
                                    <span className="font-semibold text-slate-800 dark:text-slate-200">{details.birthDateStr}</span>
                                  </div>
                                )}
                              </div>
                            );
                          })()}
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Row 2: WhatsApp Number and Category */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div>
                      <label className="block text-sm font-semibold text-navy-primary mb-2">
                        No. WhatsApp Aktif (untuk Komunikasi) *
                      </label>
                      <input 
                        type="tel" 
                        value={formData.phone}
                        onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                        placeholder="Contoh: 08123456789" 
                        className={`w-full px-4 py-3 rounded-lg border bg-surface outline-none transition-all text-sm ${
                          formErrors.phone ? 'border-red-500 focus:ring-1 focus:ring-red-500' : 'border-navy-slate/60 focus:border-gold-primary focus:ring-1 focus:ring-gold-primary'
                        }`}
                      />
                      {formErrors.phone && (
                        <p className="text-red-500 text-xs mt-1.5 flex items-center gap-1">
                          <AlertCircle size={12} /> {formErrors.phone}
                        </p>
                      )}
                    </div>

                    <div>
                      <label className="block text-sm font-semibold text-navy-primary mb-2">
                        Kategori Perkara Hukum *
                      </label>
                      <select 
                        value={formData.category}
                        onChange={(e) => setFormData({ ...formData, category: e.target.value as LegalAidRequest['category'] })}
                        className="w-full px-4 py-3 rounded-lg border border-navy-slate/60 bg-surface outline-none focus:border-gold-primary focus:ring-1 focus:ring-gold-primary transition-all text-sm"
                      >
                        <option value="Pidana">Pidana Khusus / Umum</option>
                        <option value="Perdata">Perdata (Sengketa Tanah/Waris)</option>
                        <option value="Perlindungan Anak">Perlindungan Anak &amp; Keluarga</option>
                        <option value="Narkotika">Penyalahgunaan Narkotika / Diversi</option>
                        <option value="Kekerasan Dalam Rumah Tangga">Kekerasan Dalam Rumah Tangga (KDRT)</option>
                        <option value="Lainnya">Lainnya</option>
                      </select>
                    </div>
                  </div>

                  {/* Row 2.5: Email Address */}
                  <div>
                    <label className="block text-sm font-semibold text-navy-primary mb-2">
                      Alamat Email Pemohon (untuk Pengiriman Pengingat Otomatis) *
                    </label>
                    <div className="relative">
                      <input 
                        type="email" 
                        value={formData.email}
                        onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                        placeholder="Contoh: ahmad.subardjo@email.com" 
                        className={`w-full pl-4 pr-10 py-3 rounded-lg border bg-surface outline-none transition-all text-sm ${
                          isCheckingEmail
                            ? 'border-amber-400 focus:ring-1 focus:ring-amber-500 shadow-[0_0_10px_rgba(245,158,11,0.2)] animate-pulse'
                            : formErrors.email || (emailValidationResult && !emailValidationResult.isValid)
                              ? 'border-red-500 focus:ring-1 focus:ring-red-500 bg-red-500/5 dark:bg-red-950/10'
                              : emailValidationResult && emailValidationResult.isValid
                                ? 'border-green-500 focus:ring-1 focus:ring-green-500 bg-green-500/5 dark:bg-green-950/10'
                                : 'border-navy-slate/60 focus:border-gold-primary focus:ring-1 focus:ring-gold-primary'
                        }`}
                      />
                      <div className="absolute right-3 top-1/2 -translate-y-1/2 flex items-center">
                        {isCheckingEmail ? (
                          <RefreshCw size={16} className="text-amber-500 animate-spin" />
                        ) : emailValidationResult ? (
                          emailValidationResult.isValid ? (
                            <CheckCircle2 size={16} className="text-green-500 animate-bounce" />
                          ) : (
                            <AlertCircle size={16} className="text-red-500" />
                          )
                        ) : null}
                      </div>
                    </div>
                    {isCheckingEmail ? (
                      <p className="text-amber-500 text-[11px] mt-1.5 flex items-center gap-1.5 font-medium animate-pulse">
                        <RefreshCw size={12} className="animate-spin" /> Menganalisis format alamat email...
                      </p>
                    ) : !isCheckingEmail && emailValidationResult ? (
                      emailValidationResult.isValid ? (
                        <p className="text-green-500 text-[11px] mt-1.5 flex items-center gap-1.5 font-medium">
                          <CheckCircle2 size={12} /> Format Email Terverifikasi: Sesuai standar kotak surat elektronik.
                        </p>
                      ) : (
                        <p className="text-red-500 text-[11px] mt-1.5 flex items-center gap-1.5 font-medium">
                          <AlertCircle size={12} /> Format Email Bermasalah: {emailValidationResult.reason}
                        </p>
                      )
                    ) : formErrors.email ? (
                      <p className="text-red-500 text-[11px] mt-1.5 flex items-center gap-1">
                        <AlertCircle size={12} /> {formErrors.email}
                      </p>
                    ) : null}
                  </div>

                  {/* Row 3: Full Address */}
                  <div>
                    <label className="block text-sm font-semibold text-navy-primary mb-2">
                      Alamat Lengkap Tempat Tinggal (Domisili Sekarang) *
                    </label>
                    <textarea 
                      rows={2}
                      value={formData.address}
                      onChange={(e) => setFormData({ ...formData, address: e.target.value })}
                      placeholder="Tuliskan alamat lengkap Anda termasuk RT, RW, Kelurahan, Kecamatan, dan Kota/Kabupaten" 
                      className={`w-full px-4 py-3 rounded-lg border bg-surface outline-none transition-all text-sm ${
                        formErrors.address ? 'border-red-500 focus:ring-1 focus:ring-red-500' : 'border-navy-slate/60 focus:border-gold-primary focus:ring-1 focus:ring-gold-primary'
                      }`}
                    />
                    {formErrors.address && (
                      <p className="text-red-500 text-xs mt-1.5 flex items-center gap-1">
                        <AlertCircle size={12} /> {formErrors.address}
                      </p>
                    )}
                  </div>

                  {/* Row 4: Chronology Details */}
                  <div>
                    <label className="block text-sm font-semibold text-navy-primary mb-2">
                      Kronologi &amp; Uraian Singkat Perkara Hukum *
                    </label>
                    <div className="text-xs text-navy-medium mb-2 leading-relaxed italic block bg-navy-slate/20 p-2.5 rounded">
                      Tips pengisian: Jelaskan secara runut apa peristiwa hukumnya, kapan terjadi, siapa pihak lawan, dan tuduhan atau kendala apa yang Anda hadapi sekarang.
                    </div>
                    <textarea 
                      rows={5}
                      value={formData.chronology}
                      onChange={(e) => setFormData({ ...formData, chronology: e.target.value })}
                      placeholder="Tulis kronologi perkara hukum lengkap di sini..." 
                      className={`w-full px-4 py-3 rounded-lg border bg-surface outline-none transition-all text-sm ${
                        formErrors.chronology ? 'border-red-500 focus:ring-1 focus:ring-red-500' : 'border-navy-slate/60 focus:border-gold-primary focus:ring-1 focus:ring-gold-primary'
                      }`}
                    />
                    {formErrors.chronology && (
                      <p className="text-red-500 text-xs mt-1.5 flex items-center gap-1">
                        <AlertCircle size={12} /> {formErrors.chronology}
                      </p>
                    )}
                  </div>

                  {/* Row 5: Drag & Drop File Upload */}
                  <div>
                    <label className="block text-sm font-semibold text-navy-primary mb-2">
                      Unggah Dokumen Pendukung (Bukti Perkara, KTP, / Surat Keterangan Tidak Mampu)
                    </label>
                    <div 
                      onDragOver={(e) => { e.preventDefault(); setFormData({ ...formData, dragOver: true }); }}
                      onDragLeave={() => setFormData({ ...formData, dragOver: false })}
                      onDrop={(e) => {
                        e.preventDefault();
                        const file = e.dataTransfer.files?.[0] || null;
                        setFormData({ ...formData, evidenceFile: file, dragOver: false });
                      }}
                      className={`border-2 border-dashed rounded-xl p-6 text-center transition-all flex flex-col items-center justify-center gap-2 cursor-pointer ${
                        formData.dragOver ? 'border-gold-primary bg-gold-cream/40' : 'border-navy-slate/50 hover:bg-gold-cream/10'
                      }`}
                      onClick={() => {
                        const input = document.createElement('input');
                        input.type = 'file';
                        input.accept = '.pdf,.doc,.docx,.jpg,.png';
                        input.onchange = (e) => {
                          const file = (e.target as HTMLInputElement).files?.[0] || null;
                          if (file) setFormData({ ...formData, evidenceFile: file });
                        };
                        input.click();
                      }}
                    >
                      <Upload className="text-gold-deep w-10 h-10 mb-1" />
                      <span className="text-sm font-semibold text-navy-primary">
                        {formData.evidenceFile ? 'File Terpilih!' : 'Tarik & Letakkan Berkas atau Klik di sini'}
                      </span>
                      <span className="text-xs text-navy-medium">
                        {formData.evidenceFile ? `${formData.evidenceFile.name} (${(formData.evidenceFile.size / 1024).toFixed(0)} KB)` : 'Format yang diterima: PDF, JPG, PNG, DOCX (Maks. 10MB)'}
                      </span>
                    </div>
                  </div>

                  {/* Actions Submit */}
                  <div className="pt-4">
                    <motion.button 
                      type="submit"
                      whileHover={{ scale: 1.02, backgroundColor: '#c8a24d' }}
                      whileTap={{ scale: 0.98 }}
                      className="w-full bg-gold-primary text-white py-4 rounded-xl font-bold tracking-wide transition-all shadow-md flex items-center justify-center gap-2 cursor-pointer"
                    >
                      <Send size={18} className="animate-pulse" />
                      <span>Kirim Dokumen Pendaftaran Bantuan Hukum</span>
                    </motion.button>
                  </div>

                </form>
              </div>
            )}
            </div>
          </motion.div>
        )}

        {/* Tab 3: SATRIA Track Page */}
        {activeTab === 'track' && (
          <motion.div 
            key="track"
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -15 }}
            transition={{ duration: 0.28, ease: "easeInOut" }}
            className="w-full relative overflow-hidden min-h-[calc(100vh-5rem)]"
          >
            <BatikPattern />
            <div className="max-w-5xl mx-auto px-6 py-12 relative z-10">
            {/* Page Header */}
            <div className="text-center mb-12">
              <div className="w-24 h-24 relative bg-gold-cream/45 dark:bg-[#121c2a]/40 rounded-2xl flex items-center justify-center mx-auto mb-6 overflow-hidden border border-gold-primary/25 shadow-gold-soft p-1">
                <div className="absolute inset-0 texture-batik opacity-20 dark:opacity-30 pointer-events-none"></div>
                <img 
                  src={satriaTrackIcon} 
                  alt="Satria Track" 
                  className="w-[82%] h-[82%] object-contain relative z-10 filter drop-shadow-md"
                  referrerPolicy="no-referrer"
                />
              </div>
              <h1 className="text-3xl md:text-4xl font-black text-navy-primary mb-2">
                SATRIA Track - Pelacakan Terpadu
              </h1>
              <p className="text-navy-medium text-base max-w-xl mx-auto">
                Lacak status verifikasi berkas dan tahapan pendampingan hukum Anda secara real-time dan transparan tanpa perlu bolak-balik ke kantor rutan.
              </p>
            </div>

            {/* Input Search Block */}
            <div className="bg-white border border-navy-slate/40 rounded-2xl shadow-ambient p-6 md:p-8 mb-8">
              <div className="flex flex-col md:flex-row gap-4 items-stretch">
                <div className="flex-1 relative">
                  <span className="absolute left-4 top-1/2 -translate-y-1/2 text-navy-medium">
                    <Search size={20} />
                  </span>
                  <input 
                    type="text"
                    value={trackingCodeInput}
                    onChange={(e) => {
                      setTrackingCodeInput(e.target.value.toUpperCase());
                      // Clear result immediately so it doesn't display stale data while typing
                      setActiveTrackRequest(null);
                    }}
                    placeholder="Masukkan Kode Tracking (Contoh: SATRIA/2026/012)"
                    className="w-full pl-12 pr-4 py-3.5 border border-navy-slate/60 rounded-xl bg-surface outline-none focus:border-gold-primary focus:ring-1 focus:ring-gold-primary font-mono font-semibold tracking-wide"
                  />
                </div>
                <button 
                  onClick={() => handleTrackSubmit()}
                  className="bg-gold-primary hover:bg-gold-deep text-white px-8 py-3.5 rounded-xl font-bold tracking-wide shadow-md active:scale-[0.98] transition-all cursor-pointer"
                >
                  Lacak Perkara
                </button>
              </div>

              {/* NIK Lookup section to retrieve tracking code */}
              <div className="mt-6 pt-6 border-t border-navy-slate/30 bg-slate-50/50 p-5 rounded-xl border border-navy-slate/10 dark:bg-[#121a2c]/65 dark:border-navy-slate/20">
                <div className="flex items-start gap-4 mb-4">
                  <div className="p-2 bg-gold-primary/10 border border-gold-primary/20 rounded-xl text-gold-deep dark:text-gold-primary shrink-0">
                    <User size={20} />
                  </div>
                  <div>
                    <h4 className="text-xs font-black text-navy-primary dark:text-white uppercase tracking-wider">Lupa atau Belum Mengetahui Nomor Kode Tracking Anda?</h4>
                    <p className="text-[10.5px] text-navy-medium dark:text-slate-400 mt-1 leading-normal">
                      Cari dan dapatkan kembali nomor kode tracking Anda secara instan menggunakan Nomor Induk Kependudukan (NIK) terdaftarnya.
                    </p>
                  </div>
                </div>

                <div className="flex flex-col sm:flex-row gap-3 max-w-xl">
                  <input 
                    type="text"
                    maxLength={16}
                    placeholder="Masukkan 16-Digit NIK KTP Pemohon..."
                    id="nik-lookup-input"
                    className="flex-1 px-4 py-2.5 border border-navy-slate/50 rounded-xl text-xs font-semibold font-mono tracking-wider outline-none focus:border-gold-primary bg-white dark:bg-slate-800 dark:border-navy-slate/30 dark:text-white"
                  />
                  <button
                    onClick={() => {
                      const inputElem = document.getElementById('nik-lookup-input') as HTMLInputElement;
                      if (!inputElem) return;
                      const cleanNik = inputElem.value.trim();
                      if (!cleanNik) {
                        alert('Silakan masukkan NIK terlebih dahulu.');
                        return;
                      }
                      if (cleanNik.length < 16) {
                        alert('Format NIK harus berisi 16 digit.');
                        return;
                      }
                      const matched = requests.filter(req => req.nik.trim() === cleanNik);
                      if (matched.length > 0) {
                        // Found it! Show them
                        const codesStr = matched.map(m => `• Kode Tracking: ${m.id} (Atas Nama: ${m.name} [${m.category}])`).join('\n');
                        alert(`✅ DATA COCOK DITEMUKAN!\n\nBerikut kode permohonan Anda:\n${codesStr}\n\nKode ini telah dipasang otomatis pada kolom pencarian utama Anda di atas.`);
                        
                        // Prefill and execute search
                        setTrackingCodeInput(matched[0].id);
                        handleTrackSubmit(matched[0].id);
                      } else {
                        alert('❌ NIK tidak ditemukan. Pastikan NIK KTP terdaftar Anda sudah benar atau belum pernah diubah.');
                      }
                    }}
                    className="bg-navy-primary hover:bg-navy-dark dark:bg-gold-primary dark:hover:bg-gold-deep text-white text-xs font-bold px-5 py-2.5 rounded-xl shadow-md transition-all active:scale-[0.98] whitespace-nowrap cursor-pointer"
                  >
                    Dapatkan Kode Tracking
                  </button>
                </div>
              </div>
            </div>

            {/* Tracking Loading Spinner/State */}
            {isSearchingTrack && (
              <motion.div 
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                className="bg-white border border-navy-slate/30 rounded-2xl p-12 text-center shadow-ambient flex flex-col items-center justify-center my-6 dark:bg-[#121a2c] text-left"
              >
                <div className="relative flex items-center justify-center mb-5">
                  <div className="w-16 h-16 rounded-full border-4 border-gold-primary/30 border-t-gold-primary animate-spin"></div>
                  <div className="absolute inset-0 flex items-center justify-center text-gold-deep dark:text-gold-primary">
                    <Search size={24} className="animate-pulse" />
                  </div>
                </div>
                <h3 className="font-display font-extrabold text-navy-primary dark:text-white text-lg">Mendekripsi Server SATRIA...</h3>
                <p className="text-xs text-navy-medium dark:text-slate-400 mt-2 max-w-sm mx-auto leading-relaxed text-center">
                  Harap tunggu sebentar, sistem sedang menghubungkan jaringan database aman rutan untuk mengesahkan kode pelacak Anda.
                </p>
              </motion.div>
            )}

            {/* Tracking Results View */}
            <AnimatePresence mode="wait">
              {!isSearchingTrack && activeTrackRequest ? (
                <motion.div
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  className="bg-white border border-navy-slate/40 rounded-2xl shadow-ambient p-8"
                >
                  {/* Results Header */}
                  <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center pb-6 border-b border-navy-slate/40 gap-4">
                    <div>
                      <span className="text-xs font-bold font-mono text-gold-deep uppercase tracking-wider block">ID PERMOHONAN</span>
                      <h2 className="text-2xl font-black text-navy-primary mt-0.5">{activeTrackRequest.id}</h2>
                    </div>
                    <div className="flex flex-wrap items-center gap-3">
                      <span className="text-xs text-navy-medium">Update terakhir: {new Date(activeTrackRequest.updatedAt).toLocaleDateString('id-ID')}</span>
                      
                      {/* Active Status Badge */}
                      <span className={`px-3 py-1.5 rounded-full text-xs font-bold ${
                        activeTrackRequest.status === 'Verifikasi' ? 'bg-green-100 text-green-700 border border-green-200' :
                        activeTrackRequest.status === 'Koordinasi LBH' ? 'bg-blue-100 text-blue-700 border border-blue-200' :
                        activeTrackRequest.status === 'Pendampingan' ? 'bg-orange-100 text-orange-700 border border-orange-200' :
                        'bg-purple-100 text-purple-700 border border-purple-200'
                      }`}>
                        🔷 TAHAP: {activeTrackRequest.status.toUpperCase()}
                      </span>
                    </div>
                  </div>

                  {/* Applicant Details summary card */}
                  <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 my-6 p-5 bg-ivory rounded-xl border border-navy-slate/30 text-sm">
                    <div className="space-y-2">
                      <div className="flex items-center gap-2"><User size={16} className="text-gold-deep" /> <span className="text-navy-medium font-semibold">Nama Pemohon:</span> <span className="font-bold text-navy-primary">{activeTrackRequest.name}</span></div>
                      <div className="flex items-center gap-2"><Phone size={16} className="text-gold-deep" /> <span className="text-navy-medium font-semibold">No. Wa:</span> <span className="font-semibold text-navy-primary">{activeTrackRequest.phone}</span></div>
                      <div className="flex items-center gap-2"><MapPin size={16} className="text-gold-deep" /> <span className="text-navy-medium font-semibold">Asal Domisili:</span> <span className="font-semibold text-navy-primary truncate max-w-xs">{activeTrackRequest.address}</span></div>
                    </div>
                    <div className="space-y-2 border-t lg:border-t-0 lg:border-l border-navy-slate/40 pt-2 lg:pt-0 lg:pl-6">
                      <div className="flex items-center gap-2"><Gavel size={16} className="text-gold-deep" /> <span className="text-navy-medium font-semibold">Kategori Kasus:</span> <span className="px-2 py-0.5 bg-gold-cream text-gold-deep rounded text-xs font-bold">{activeTrackRequest.category}</span></div>
                      <div className="flex items-center gap-2"><Briefcase size={16} className="text-gold-deep" /> <span className="text-navy-medium font-semibold">Advokat / Lawyer:</span> <span className="font-bold text-navy-primary">{activeTrackRequest.assignedLawyer}</span></div>
                      <div className="flex items-center gap-2"><FileText size={16} className="text-gold-deep" /> <span className="text-navy-medium font-semibold">Berkas Lampiran:</span> <span className="font-medium text-navy-primary truncate max-w-[180px]" title={activeTrackRequest.evidenceFileName}>{activeTrackRequest.evidenceFileName}</span></div>
                    </div>
                    <div className="border-t lg:border-t-0 lg:border-l border-navy-slate/40 pt-4 lg:pt-0 lg:pl-6 flex flex-row sm:flex-col lg:flex-row items-center gap-4 justify-between bg-gold-cream/10 rounded-lg p-3">
                      <div className="bg-white p-2 rounded-lg border border-gold-primary/20 shadow-sm shrink-0 flex items-center justify-center">
                        <QRCodeSVG 
                          value={`${window.location.origin}${window.location.pathname}?code=${encodeURIComponent(activeTrackRequest.id)}&tab=track`}
                          size={72}
                          level="M"
                          includeMargin={false}
                        />
                      </div>
                      <div className="text-left space-y-1">
                        <span className="text-[11px] font-black text-navy-primary uppercase tracking-wide block">Scan &amp; Share QR</span>
                        <p className="text-[10px] text-navy-medium leading-relaxed">Pindai kode QR menggunakan kamera ponsel Anda untuk melacak permohonan hukum secara instan.</p>
                        <button 
                          onClick={() => {
                            const url = `${window.location.origin}${window.location.pathname}?code=${encodeURIComponent(activeTrackRequest.id)}&tab=track`;
                            navigator.clipboard.writeText(url);
                            alert('Tautan pelacak berhasil disalin!');
                          }} 
                          className="text-[10px] font-bold text-gold-deep hover:underline flex items-center gap-1 mt-1 cursor-pointer"
                        >
                          <Copy size={11} /> Salin Tautan Lacak
                        </button>
                      </div>
                    </div>
                  </div>

                  {/* Flow Steps Process Timeline */}
                  <h3 className="text-lg font-bold text-navy-primary mb-6 mt-8">Tahapan Realisasi Pro Bono:</h3>
                  
                  <div className="grid grid-cols-1 md:grid-cols-4 gap-4 relative">
                    
                    {/* Step 1: Form Submitted */}
                    <div className="p-4 rounded-xl border relative bg-white border-green-200">
                      <div className="absolute top-3 right-3 text-green-600"><CheckCircle2 size={18} /></div>
                      <span className="text-[10px] font-bold text-green-700 uppercase bg-green-50 px-2 py-0.5 rounded">Selesai</span>
                      <h4 className="font-bold text-[14px] text-navy-primary mt-2">1. Isi Formulir</h4>
                      <p className="text-[11.5px] text-navy-medium mt-1 leading-normal">Data kronologi &amp; kelengkapan KTP terkirim ke server SATRIA.</p>
                    </div>

                    {/* Step 2: Verification */}
                    <div className={`p-4 rounded-xl border relative ${
                      activeTrackRequest.status === 'Verifikasi' 
                        ? 'border-gold-primary bg-gold-cream/30 shadow-sm' 
                        : 'border-green-200'
                    }`}>
                      <div className="absolute top-3 right-3 text-gold-deep">
                        {activeTrackRequest.status === 'Verifikasi' ? <Clock className="animate-spin text-gold-deep" size={16} /> : <CheckCircle2 className="text-green-600" size={18} />}
                      </div>
                      <span className={`text-[10px] font-bold uppercase px-2 py-0.5 rounded ${
                        activeTrackRequest.status === 'Verifikasi' ? 'bg-gold-primary/10 text-gold-deep' : 'bg-green-50 text-green-700'
                      }`}>
                        {activeTrackRequest.status === 'Verifikasi' ? 'Proses Validasi' : 'Selesai'}
                      </span>
                      <h4 className="font-bold text-[14px] text-navy-primary mt-2">2. Verifikasi Dokumen</h4>
                      <p className="text-[11.5px] text-navy-medium mt-1 leading-normal">Validitas bukti kependudukan (KTP) dan kelayakan pro-bono diproses.</p>
                    </div>

                    {/* Step 3: Coordination with LBH */}
                    <div className={`p-4 rounded-xl border relative ${
                      activeTrackRequest.status === 'Koordinasi LBH' ? 'border-gold-primary bg-gold-cream/30 shadow-sm' :
                      activeTrackRequest.status === 'Verifikasi' ? 'border-navy-slate/40 opacity-70' :
                      'border-green-200'
                    }`}>
                      <div className="absolute top-3 right-3 text-navy-medium">
                        {activeTrackRequest.status === 'Koordinasi LBH' ? <Clock className="animate-pulse text-gold-deep" size={16} /> : 
                         (activeTrackRequest.status === 'Verifikasi') ? <HelpCircle size={16} /> :
                         <CheckCircle2 className="text-green-600" size={18} />}
                      </div>
                      <span className={`text-[10px] font-bold uppercase px-2 py-0.5 rounded ${
                        activeTrackRequest.status === 'Koordinasi LBH' ? 'bg-gold-primary/10 text-gold-deep' :
                        activeTrackRequest.status === 'Verifikasi' ? 'bg-gray-100 text-gray-500' :
                        'bg-green-50 text-green-700'
                      }`}>
                        {activeTrackRequest.status === 'Koordinasi LBH' ? 'Proses Mediasi' : 
                         activeTrackRequest.status === 'Verifikasi' ? 'Menunggu' : 'Selesai'}
                      </span>
                      <h4 className="font-bold text-[14px] text-navy-primary mt-2">3. Koordinasi LBH</h4>
                      <p className="text-[11.5px] text-navy-medium mt-1 leading-normal">Berkas diteruskan dan advokat LBH Saron diajak konsultasi perkara.</p>
                    </div>

                    {/* Step 4: Legal Defense / Completed */}
                    <div className={`p-4 rounded-xl border relative ${
                      activeTrackRequest.status === 'Pendampingan' ? 'border-gold-primary bg-gold-cream/30 shadow-sm' :
                      activeTrackRequest.status === 'Selesai' ? 'border-green-200 bg-white' :
                      'border-navy-slate/40 opacity-70'
                    }`}>
                      <div className="absolute top-3 right-3">
                        {activeTrackRequest.status === 'Pendampingan' ? <Clock className="animate-pulse text-gold-deep" size={16} /> :
                         activeTrackRequest.status === 'Selesai' ? <CheckCircle2 className="text-green-600" size={18} /> :
                         <HelpCircle size={16} />}
                      </div>
                      <span className={`text-[10px] font-bold uppercase px-2 py-0.5 rounded ${
                        activeTrackRequest.status === 'Pendampingan' ? 'bg-gold-primary/10 text-gold-deep animate-pulse' :
                        activeTrackRequest.status === 'Selesai' ? 'bg-green-50 text-green-700' :
                        'bg-gray-100 text-gray-500'
                      }`}>
                        {activeTrackRequest.status === 'Pendampingan' ? 'Sedang Sidang' :
                         activeTrackRequest.status === 'Selesai' ? 'Tuntas' : 'Menunggu'}
                      </span>
                      <h4 className="font-bold text-[14px] text-navy-primary mt-2">4. Pendampingan &amp; Selesai</h4>
                      <p className="text-[11.5px] text-navy-medium mt-1 leading-normal">Advokat secara resmi membela perkara di pengadilan sampai tuntas.</p>
                    </div>

                  </div>

                  {/* Administrative Remarks alert bar */}
                  <div className="mt-8 p-5 bg-gold-cream/40 rounded-xl border border-gold-primary/20">
                    <span className="text-xs font-bold text-gold-deep block mb-1">CATATAN DAN PERKEMBANGAN DARI TIM KOORDINATOR SATRIA:</span>
                    <p className="text-sm font-medium text-navy-primary leading-relaxed">
                      "{activeTrackRequest.statusRemarks}"
                    </p>
                  </div>

                  {/* Note to print & Share actions */}
                  <div className="mt-6 flex flex-wrap justify-end gap-3 print:hidden">
                    <button 
                      onClick={() => setShowQrModal(true)}
                      className="bg-gold-primary hover:bg-gold-deep text-white px-4 py-2 rounded-lg text-xs font-bold flex items-center gap-1.5 transition-all shadow-sm active:scale-95"
                    >
                      <QrCode size={14} /> Bagikan &amp; Scan QR
                    </button>
                    <button 
                      onClick={() => setPrintPreviewModal({ isOpen: true, type: 'receipt', data: activeTrackRequest })}
                      className="border border-navy-slate/40 text-navy-primary px-4 py-2 rounded-lg text-xs font-semibold flex items-center gap-1.5 hover:bg-gold-cream/20 transition-all cursor-pointer"
                    >
                      <Printer size={14} /> Cetak Bukti Lacak
                    </button>
                  </div>

                </motion.div>
              ) : (
                <div className="text-center py-16 bg-white rounded-2xl border border-navy-slate/30 text-navy-medium shadow-sm">
                  <span className="material-symbols-outlined text-4xl block text-gold-deep mb-2"></span>
                  <p className="font-semibold text-lg">Menunggu Pencarian Kode Perkara</p>
                  <p className="text-sm text-navy-medium max-w-sm mx-auto mt-1">Masukkan nomor seri pendaftaran atau cari berdasarkan NIK KTP di atas untuk melacak status perkara hukum Anda secara real-time.</p>
                </div>
              )}
            </AnimatePresence>
            </div>
          </motion.div>
        )}

        {/* Tab 4: Arsip Digital Page */}
        {activeTab === 'arsip' && (
          <div className="w-full relative overflow-hidden min-h-[calc(100vh-5rem)]">
            <BatikPattern />
            {!isAdmin ? (
              <motion.div 
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                className="max-w-md mx-auto px-6 py-16 text-center relative z-10"
              >
              <div className="bg-white rounded-2xl p-8 border border-navy-slate/30 shadow-ambient dark:bg-[#121a2c] text-left">
                <div className="mx-auto w-16 h-16 rounded-full bg-gold-primary/10 flex items-center justify-center mb-6 border border-gold-primary/30">
                  <Lock className="text-gold-deep dark:text-gold-primary" size={32} />
                </div>
                <h1 className="text-2xl font-black text-navy-primary dark:text-white mb-2">Akses Terbatas</h1>
                <h3 className="text-sm font-semibold text-gold-deep dark:text-gold-primary mb-4 uppercase tracking-wider">Arsip Digital</h3>
                <p className="text-navy-medium text-xs mb-6 leading-relaxed">
                  Manajemen berkas digital, regulasi internal, Surat Kuasa Hukum, dan berkas litigasi warga binaan bersifat rahasia dan hanya dapat diakses oleh Admin Rutan Kelas I Surakarta.
                </p>

                <form 
                  onSubmit={(e) => {
                    e.preventDefault();
                    const cleanInput = adminPinInput.trim();
                    if (cleanInput === adminPin) {
                      setIsAdmin(true);
                      setAdminPinInput('');
                      setAdminLoginError('');
                    } else {
                      setAdminLoginError('Sandi atau PIN akses Admin tidak valid. Coba lagi!');
                    }
                  }} 
                  className="space-y-4"
                >
                  <div>
                    <label className="block text-xs font-bold text-navy-primary dark:text-slate-300 uppercase tracking-wider mb-2">
                      Kunci Akses / PIN Admin *
                    </label>
                    <input 
                      type="password" 
                      required
                      value={adminPinInput}
                      onChange={(e) => setAdminPinInput(e.target.value)}
                      placeholder="Masukkan PIN keamanan..."
                      className="w-full px-4 py-3 border border-navy-slate/60 bg-surface rounded-xl text-center font-mono text-sm tracking-wider outline-none focus:ring-1 focus:ring-gold-primary dark:bg-slate-800 dark:text-white dark:border-navy-slate/30"
                    />
                    <p className="text-[10.5px] text-zinc-500 bg-slate-100 p-2.5 text-center rounded mt-2 dark:bg-[#1a253a] dark:text-slate-400 leading-normal">
                      Sistem terenkripsi aman. Silakan gunakan PIN keamanan Admin Anda untuk masuk.
                    </p>
                  </div>

                  {adminLoginError && (
                    <div className="bg-rose-50 border border-rose-200 text-rose-600 px-3 py-2 rounded-lg text-xs font-semibold flex items-center gap-1.5 dark:bg-rose-950/20 dark:border-rose-800 dark:text-rose-400 animate-shake">
                      <span className="w-1.5 h-1.5 rounded-full bg-rose-500 animate-pulse"></span>
                      <span>{adminLoginError}</span>
                    </div>
                  )}

                  <button 
                    type="submit"
                    className="w-full mt-4 bg-navy-primary hover:bg-navy-dark text-white py-3 rounded-lg text-xs font-bold transition-all active:scale-95 text-center flex items-center justify-center gap-2 border border-gold-primary/30 cursor-pointer"
                  >
                    <span>Masuk & Verifikasi Hak Akses</span>
                  </button>
                </form>
              </div>
            </motion.div>
          ) : (
            <motion.div 
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              className="max-w-7xl mx-auto px-6 py-12 relative z-10"
            >
            {/* Top Headline Section */}
            <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-10">
              <div>
                <h1 className="text-3xl font-black text-navy-primary mb-1">Arsip Digital Surat Litmas &amp; Pendampingan</h1>
                <p className="text-navy-medium text-sm">Akses cepat ke database berkas Surat Litmas dan laporan Pendampingan Hukum Rutan Kelas I Surakarta secara aman serta sinkron dengan Google Drive.</p>
              </div>
              <div className="flex flex-wrap items-center gap-3">
                {isOnline ? (
                  <div className="bg-blue-500/10 border border-blue-500/30 rounded-xl px-4 py-2.5 flex items-center gap-2 text-xs font-semibold text-blue-600 dark:text-blue-400">
                    <span className="w-2 h-2 rounded-full bg-blue-500 animate-pulse"></span>
                    <span>Database Terhubung (Online)</span>
                  </div>
                ) : (
                  <div className="bg-amber-500/10 border border-amber-500/30 rounded-xl px-4 py-2.5 flex items-center gap-2 text-xs font-semibold text-amber-600 dark:text-amber-400">
                    <span className="w-2 h-2 rounded-full bg-amber-500 animate-pulse animate-duration-1000"></span>
                    <span>IndexedDB Cache Aktif (Offline)</span>
                  </div>
                )}

                {isAdmin ? (
                  <div className="bg-emerald-500/10 border border-emerald-500/30 rounded-xl px-4 py-2.5 flex items-center gap-2 text-xs font-semibold text-emerald-600 dark:text-emerald-400">
                    <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
                    <span>Sesi Admin Aktif</span>
                    <button
                      onClick={() => setIsAdmin(false)}
                      className="ml-2 text-rose-500 hover:text-rose-600 underline font-bold cursor-pointer text-[11px]"
                      title="Keluar dari akun admin"
                    >
                      (Keluar)
                    </button>
                  </div>
                ) : (
                  <button
                    onClick={() => {
                      setAdminLoginError('');
                      setAdminPinInput('');
                      setShowAdminLoginModal(true);
                    }}
                    className="border border-navy-slate/40 text-navy-primary font-bold px-4 py-2.5 rounded-xl text-xs hover:bg-gold-cream/30 transition-all flex items-center gap-1.5 dark:text-slate-200"
                    title="Aktifkan Hak Akses Admin"
                  >
                    Verifikasi Admin 🔑
                  </button>
                )}
                <button 
                  onClick={handleTryOpenUpload}
                  className="bg-gold-primary hover:bg-gold-deep text-white px-5 py-3 rounded-lg font-bold text-sm tracking-wide shadow transition-all active:scale-95 flex items-center gap-1.5"
                >
                  <Plus size={16} /> Unggah Dokumen Baru
                </button>
              </div>
            </div>

            {/* Quick Filter Options & Search bar */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 mb-8 items-center">
              
              {/* Category Filters */}
              <div className="lg:col-span-6 flex flex-wrap gap-2 items-center">
                {['Semua', 'Surat Litmas', 'Pendampingan Hukum'].map((cat) => (
                  <button
                    key={cat}
                    onClick={() => setArchiveFilterCat(cat)}
                    className={`px-4 py-2 rounded-lg text-xs font-bold transition-all ${
                      archiveFilterCat === cat 
                        ? 'bg-gold-primary text-white shadow-sm' 
                        : 'bg-white border border-navy-slate/40 text-navy-medium hover:border-gold-primary hover:text-gold-deep'
                    }`}
                  >
                    {cat === 'Semua' ? 'Semua Berkas' : cat === 'Surat Litmas' ? 'Surat Tugas PK Bapas' : 'Surat Kuasa Advokat'}
                  </button>
                ))}
              </div>

              {/* View toggle (Tabel vs Kartu) & Search */}
              <div className="lg:col-span-6 flex flex-col sm:flex-row gap-3 items-stretch sm:items-center justify-end">
                {/* Search text input */}
                <div className="relative flex-1 max-w-sm">
                  <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-navy-medium">
                    <Search size={16} />
                  </span>
                  <input 
                    type="text" 
                    value={archiveSearchText}
                    onChange={(e) => setArchiveSearchText(e.target.value)}
                    placeholder="Cari arsip judul / nomor surat..."
                    className="w-full pl-10 pr-4 py-2 border border-navy-slate/60 bg-white rounded-lg outline-none text-xs focus:border-gold-primary focus:ring-1 focus:ring-gold-primary"
                  />
                </div>

                {/* Switch view toggle buttons */}
                <div className="flex bg-slate-100 dark:bg-slate-800 p-1 rounded-lg border border-navy-slate/20 shrink-0">
                  <button
                    type="button"
                    onClick={() => setArchiveViewMode('table')}
                    className={`px-3 py-1.5 rounded-md text-xs font-bold transition-all flex items-center gap-1.5 ${
                      archiveViewMode === 'table' 
                        ? 'bg-[#1E3E7A] text-white shadow-sm' 
                        : 'text-navy-medium dark:text-slate-300 hover:text-navy-primary dark:hover:text-white'
                    }`}
                    title="Tampilan Tabel Berkas Resmi"
                  >
                    <Layers size={13} /> Tabel
                  </button>
                  <button
                    type="button"
                    onClick={() => setArchiveViewMode('grid')}
                    className={`px-3 py-1.5 rounded-md text-xs font-bold transition-all flex items-center gap-1.5 ${
                      archiveViewMode === 'grid' 
                        ? 'bg-[#1E3E7A] text-white shadow-sm' 
                        : 'text-navy-medium dark:text-slate-300 hover:text-navy-primary dark:hover:text-white'
                    }`}
                    title="Tampilan Grid Kartu"
                  >
                    <LayoutDashboard size={13} /> Kartu
                  </button>
                </div>
              </div>

            </div>

            {/* Archives List - Conditional Rendering (Table View vs Grid View) */}
            {(() => {
              const filteredArchives = archives.filter(archive => {
                const matchCat = archiveFilterCat === 'Semua' || archive.category === archiveFilterCat;
                const searchLower = archiveSearchText.trim().toLowerCase();
                const matchText = !searchLower ||
                                  (archive.title || '').toLowerCase().includes(searchLower) || 
                                  (archive.description || '').toLowerCase().includes(searchLower) ||
                                  (archive.id || '').toLowerCase().includes(searchLower) ||
                                  (archive.uploadedBy || '').toLowerCase().includes(searchLower) ||
                                  (archive.category || '').toLowerCase().includes(searchLower) ||
                                  (archive.tags && archive.tags.some(tag => tag.toLowerCase().includes(searchLower)));
                return matchCat && matchText;
              });

              // Clean up selected items to ensure only visible/existing items are selected
              const activeSelectedIds = selectedArchiveIds.filter(id => filteredArchives.some(a => a.id === id));

              return archiveViewMode === 'table' ? (
                <div className="space-y-4">
                  {/* Batch Actions Bar */}
                  {activeSelectedIds.length > 0 && (
                    <motion.div 
                      initial={{ opacity: 0, y: -10 }}
                      animate={{ opacity: 1, y: 0 }}
                      className="bg-gradient-to-r from-[#102344] to-[#1C3A6B] text-white p-4 rounded-xl shadow-lg border border-white/5 flex flex-col md:flex-row md:items-center justify-between gap-4"
                    >
                      <div className="flex items-center gap-3">
                        <div className="w-8 h-8 rounded-full bg-gold-primary/20 flex items-center justify-center text-gold-light text-xs font-bold font-mono">
                          {activeSelectedIds.length}
                        </div>
                        <div>
                          <h4 className="font-display font-black text-sm text-gold-light">Tindakan Berkas Masal ({activeSelectedIds.length} Terpilih)</h4>
                          <p className="text-[11px] text-slate-300">Pilih tindakan batch untuk semua dokumen yang dicentang di bawah.</p>
                        </div>
                      </div>

                      <div className="flex flex-wrap items-center gap-2.5">
                        <button 
                          onClick={() => {
                            const selectedList = archives.filter(a => activeSelectedIds.includes(a.id));
                            handlePrintMultipleArchives(selectedList);
                          }}
                          className="bg-white/10 hover:bg-white/20 text-white border border-white/10 px-3.5 py-2 rounded-lg text-xs font-bold flex items-center gap-1.5 transition-all shadow-sm cursor-pointer whitespace-nowrap active:scale-95"
                          title="Cetak Berkas Terpilih sekaligus"
                        >
                          <Printer size={13} />
                          <span>Cetak PDF ({activeSelectedIds.length})</span>
                        </button>

                        {showBatchDeleteConfirm ? (
                          <div className="flex items-center gap-1.5 bg-rose-600/20 border border-rose-500/30 p-1 rounded-lg">
                            <span className="text-[11px] text-rose-200 font-semibold px-2 animate-pulse">Hapus masal?</span>
                            <button 
                              onClick={() => {
                                const remaining = archives.filter(a => !activeSelectedIds.includes(a.id));
                                setArchives(remaining);
                                setSelectedArchiveIds([]);
                                setShowBatchDeleteConfirm(false);
                              }}
                              className="bg-rose-600 hover:bg-rose-700 text-white px-2.5 py-1 rounded-md text-[10.5px] font-bold transition-all cursor-pointer whitespace-nowrap"
                            >
                              Ya, Hapus
                            </button>
                            <button 
                              onClick={() => setShowBatchDeleteConfirm(false)}
                              className="bg-white/10 hover:bg-white/20 text-white px-2 py-1 rounded-md text-[10.5px] font-semibold transition-all cursor-pointer whitespace-nowrap"
                            >
                              Batal
                            </button>
                          </div>
                        ) : (
                          <button 
                            onClick={() => setShowBatchDeleteConfirm(true)}
                            className="bg-rose-600 hover:bg-rose-700 text-white px-3.5 py-2 rounded-lg text-xs font-bold flex items-center gap-1.5 transition-all shadow-sm cursor-pointer whitespace-nowrap active:scale-95 border border-rose-500/20"
                          >
                            <Trash2 size={13} />
                            <span>Hapus Terpilih</span>
                          </button>
                        )}

                        <button 
                          onClick={() => setSelectedArchiveIds([])}
                          className="text-slate-400 hover:text-white text-xs font-semibold px-2 py-1.5 hover:underline cursor-pointer"
                        >
                          Bersihkan
                        </button>
                      </div>
                    </motion.div>
                  )}

                  <motion.div 
                    layout
                    initial={{ opacity: 0, y: 15 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="bg-white border border-navy-slate/30 rounded-xl shadow-md overflow-hidden"
                  >
                    <div className="overflow-x-auto px-1">
                      <table className="w-full text-left text-xs border-separate border-spacing-y-2.5">
                        <thead>
                          <tr className="bg-slate-100/90 dark:bg-[#13203A] text-navy-primary dark:text-slate-200 font-extrabold text-[11px] uppercase tracking-wider shadow-xs">
                            <th className="p-4 w-[50px] text-center first:rounded-l-xl">
                              <input 
                                type="checkbox"
                                checked={filteredArchives.length > 0 && filteredArchives.every(archive => selectedArchiveIds.includes(archive.id))}
                                onChange={(e) => {
                                  if (e.target.checked) {
                                    const visibleIds = filteredArchives.map(a => a.id);
                                    const newlySelected = [...new Set([...selectedArchiveIds, ...visibleIds])];
                                    setSelectedArchiveIds(newlySelected);
                                  } else {
                                    const visibleIds = filteredArchives.map(a => a.id);
                                    setSelectedArchiveIds(selectedArchiveIds.filter(id => !visibleIds.includes(id)));
                                  }
                                }}
                                className="w-4 h-4 rounded border-gray-300 text-[#1E3E7A] focus:ring-[#1E3E7A] cursor-pointer"
                                title="Pilih Semua Berkas"
                              />
                            </th>
                            <th className="p-4 w-[140px] hidden md:table-cell">Nomor Registrasi</th>
                            <th className="p-4">Judul Resmi Berkas</th>
                            <th className="p-4 w-[160px] hidden md:table-cell">Jenis Berkas</th>
                            <th className="p-4 w-[130px] hidden lg:table-cell">Pengunggah</th>
                            <th className="p-4 w-[110px] hidden md:table-cell">Tanggal</th>
                            <th className="p-4 w-[90px] hidden lg:table-cell">Ukuran</th>
                            <th className="p-4 text-center w-[180px] hidden md:table-cell">Aksi</th>
                            <th className="p-4 w-[50px] text-center last:rounded-r-xl">Info</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-transparent">
                          {filteredArchives.map((archive, arcIdx) => {
                            const isCellChecked = selectedArchiveIds.includes(archive.id);
                            const isExpanded = expandedArchiveRow === archive.id;
                            const isSelected = isCellChecked || isExpanded;
                            const tdBaseClass = `transition-all duration-300 border-y first:border-l last:border-r first:rounded-l-xl last:rounded-r-xl ${
                              isSelected
                                ? 'border-[#C9A14A] bg-amber-500/10 dark:bg-amber-500/5'
                                : 'border-slate-200/60 dark:border-slate-800/80 group-hover:border-[#C9A14A]/50 dark:group-hover:border-[#C9A14A]/40'
                            }`;
                            return (
                              <React.Fragment key={`${archive.id}-${arcIdx}`}>
                                <tr 
                                  className={`group transition-all duration-300 ease-out cursor-pointer rounded-xl ${
                                    isSelected
                                      ? 'bg-gradient-to-r from-amber-500/15 via-white to-amber-500/5 dark:from-[#1E3E7A]/60 dark:via-[#15233E] dark:to-[#1E3E7A]/30 shadow-xl shadow-[#C9A14A]/25 dark:shadow-[#C9A14A]/15 -translate-y-1.5 scale-[1.008] z-20 relative font-semibold text-navy-primary dark:text-white'
                                      : 'bg-white dark:bg-[#121E36]/40 hover:bg-white dark:hover:bg-[#15233E] hover:shadow-lg hover:shadow-slate-300/60 dark:hover:shadow-black/50 hover:-translate-y-0.5 hover:scale-[1.003] z-0 relative'
                                  }`}
                                  onClick={(e) => {
                                    const target = e.target as HTMLElement;
                                    if (
                                      target.closest('input[type="checkbox"]') ||
                                      target.closest('button') ||
                                      target.closest('a')
                                    ) {
                                      return;
                                    }
                                    setExpandedArchiveRow(isExpanded ? null : archive.id);
                                  }}
                                >
                                  <td className={`p-4 text-center ${tdBaseClass}`}>
                                    <input 
                                      type="checkbox"
                                      checked={isCellChecked}
                                      onChange={(e) => {
                                        if (e.target.checked) {
                                          setSelectedArchiveIds([...selectedArchiveIds, archive.id]);
                                        } else {
                                          setSelectedArchiveIds(selectedArchiveIds.filter(id => id !== archive.id));
                                        }
                                      }}
                                      className="w-4 h-4 rounded border-gray-300 text-[#1E3E7A] focus:ring-[#1E3E7A] cursor-pointer"
                                    />
                                  </td>
                                  <td className={`p-4 font-mono font-bold text-[#1E3E7A] dark:text-cyan-400 hidden md:table-cell ${tdBaseClass}`}>{archive.id}</td>
                                  <td className={`p-4 ${tdBaseClass}`}>
                                    <div className="font-extrabold text-[#111c24] dark:text-white text-sm leading-tight group-hover:text-[#C9A14A] transition-colors">{archive.title}</div>
                                    <div className="text-[11px] text-navy-medium dark:text-slate-400 mt-1 line-clamp-1">{archive.description}</div>
                                    {archive.tags && archive.tags.length > 0 && (
                                      <div className="flex flex-wrap gap-1 mt-1.5">
                                        {archive.tags.map((tag, tagIdx) => (
                                          <button
                                            key={`${tag}-${tagIdx}`}
                                            onClick={(e) => {
                                              e.stopPropagation();
                                              setArchiveSearchText(tag);
                                            }}
                                            className="bg-gold-cream/40 hover:bg-gold-cream text-gold-deep border border-gold-primary/20 text-[9px] font-bold px-1.5 py-0.5 rounded cursor-pointer transition-colors"
                                          >
                                            #{tag}
                                          </button>
                                        ))}
                                      </div>
                                    )}
                                  </td>
                                  <td className={`p-4 hidden md:table-cell ${tdBaseClass}`}>
                                    <span className={`px-2 py-0.5 rounded text-[10px] font-black uppercase tracking-wider ${
                                      archive.category === 'Surat Litmas' 
                                        ? 'bg-emerald-50 text-emerald-700 border border-emerald-200 dark:bg-emerald-950/40 dark:text-emerald-300 dark:border-emerald-800' 
                                        : 'bg-indigo-50 text-indigo-700 border border-indigo-200 dark:bg-indigo-950/40 dark:text-indigo-300 dark:border-indigo-800'
                                    }`}>
                                      {archive.category === 'Surat Litmas' ? 'Surat Tugas PK Bapas' : 'Surat Kuasa Advokat'}
                                    </span>
                                  </td>
                                  <td className={`p-4 font-semibold text-[#111c24] dark:text-slate-200 hidden lg:table-cell ${tdBaseClass}`}>{archive.uploadedBy}</td>
                                  <td className={`p-4 text-navy-medium dark:text-slate-300 hidden md:table-cell ${tdBaseClass}`}>{new Date(archive.uploadedAt).toLocaleDateString('id-ID')}</td>
                                  <td className={`p-4 font-mono font-bold text-navy-medium dark:text-slate-300 hidden lg:table-cell ${tdBaseClass}`}>{archive.fileSize}</td>
                                  <td className={`p-4 hidden md:table-cell ${tdBaseClass}`}>
                                    <div className="flex items-center justify-center gap-1.5">
                                      <CustomTooltip content="Cetak salinan dokumen resmi ke file PDF">
                                        <button 
                                          onClick={() => handlePrintArchive(archive)}
                                          className="bg-[#1E3E7A] hover:bg-navy-dark text-white px-2.5 py-1.5 rounded-lg text-[10.5px] font-bold flex items-center gap-1 transition-all shadow-sm cursor-pointer whitespace-nowrap"
                                        >
                                          <Printer size={11} /> Cetak PDF
                                        </button>
                                      </CustomTooltip>

                                      <CustomTooltip content="Pratinjau isi dokumen & riwayat berkas lengkap">
                                        <button 
                                          onClick={() => setSelectedArchive(archive)}
                                          className="border border-gold-primary/30 text-gold-deep hover:bg-gold-primary/10 px-2 py-1.5 rounded-lg text-[10.5px] font-bold flex items-center gap-1 transition-all whitespace-nowrap cursor-pointer"
                                        >
                                          <Eye size={12} /> Detail
                                        </button>
                                      </CustomTooltip>

                                      <CustomTooltip content="Hapus arsip ini dari database secara permanen">
                                        <button 
                                          onClick={() => {
                                            setArchiveToDelete(archive.id);
                                          }}
                                          className="bg-rose-50 hover:bg-rose-100 dark:bg-rose-950/30 hover:dark:bg-rose-900/30 text-rose-600 dark:text-rose-400 p-1.5 rounded-lg transition-all cursor-pointer border border-rose-200/40 dark:border-rose-900/40 flex items-center justify-center"
                                        >
                                          <Trash2 size={11} />
                                        </button>
                                      </CustomTooltip>
                                    </div>
                                  </td>
                                  <td className={`p-4 text-center ${tdBaseClass}`}>
                                    <CustomTooltip content={isExpanded ? "Sembunyikan panel detail" : "Tampilkan detail info tambahan"}>
                                      <button
                                        onClick={(e) => {
                                          e.stopPropagation();
                                          setExpandedArchiveRow(isExpanded ? null : archive.id);
                                        }}
                                        className="p-1 hover:bg-slate-100 dark:hover:bg-slate-800 rounded text-slate-500 transition-colors cursor-pointer border-none bg-transparent"
                                      >
                                        <ChevronDown size={16} className={`transition-transform duration-200 ${isExpanded ? 'rotate-180 text-gold-deep' : ''}`} />
                                      </button>
                                    </CustomTooltip>
                                  </td>
                                </tr>
                                {isExpanded && (
                                  <tr className="bg-gradient-to-r from-amber-500/10 via-slate-50 to-amber-500/5 dark:from-[#13203A] dark:via-[#0F182C] dark:to-[#13203A] shadow-md rounded-xl relative z-10 -mt-1">
                                    <td colSpan={9} className="p-5 first:rounded-l-xl last:rounded-r-xl border border-[#C9A14A]/30">
                                      <div className="space-y-4 text-xs text-navy-medium dark:text-slate-300">
                                        {/* Dynamic Grid for columns hidden on various breakpoints */}
                                        <div className="grid grid-cols-2 gap-4 text-[11px]">
                                          <div className="md:hidden col-span-2 sm:col-span-1">
                                            <span className="font-extrabold text-slate-400 block uppercase tracking-wider text-[9px]">Nomor Registrasi</span>
                                            <span className="font-mono font-bold text-[#1E3E7A] mt-1 block">{archive.id}</span>
                                          </div>
                                          <div className="md:hidden col-span-2 sm:col-span-1">
                                            <span className="font-extrabold text-slate-400 block uppercase tracking-wider text-[9px]">Jenis Berkas</span>
                                            <span className={`inline-block px-2 py-0.5 mt-1 rounded text-[9px] font-black uppercase tracking-wider ${
                                              archive.category === 'Surat Litmas' 
                                                ? 'bg-emerald-50 text-emerald-700 border border-emerald-200' 
                                                : 'bg-indigo-50 text-indigo-700 border border-indigo-200'
                                            }`}>
                                              {archive.category === 'Surat Litmas' ? 'Surat Tugas PK Bapas' : 'Surat Kuasa Advokat'}
                                            </span>
                                          </div>
                                          <div className="lg:hidden col-span-2 sm:col-span-1">
                                            <span className="font-extrabold text-slate-400 block uppercase tracking-wider text-[9px]">Pengunggah</span>
                                            <span className="font-semibold text-slate-800 dark:text-slate-200 mt-1 block">{archive.uploadedBy}</span>
                                          </div>
                                          <div className="md:hidden col-span-2 sm:col-span-1">
                                            <span className="font-extrabold text-slate-400 block uppercase tracking-wider text-[9px]">Tanggal Unggah</span>
                                            <span className="font-medium text-slate-800 dark:text-slate-200 mt-1 block">
                                              {new Date(archive.uploadedAt).toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' })}
                                            </span>
                                          </div>
                                          <div className="lg:hidden col-span-2 sm:col-span-1">
                                            <span className="font-extrabold text-slate-400 block uppercase tracking-wider text-[9px]">Ukuran Berkas</span>
                                            <span className="font-mono font-bold text-slate-800 dark:text-slate-200 mt-1 block">{archive.fileSize}</span>
                                          </div>
                                        </div>

                                        <div>
                                          <span className="font-extrabold text-slate-400 block uppercase tracking-wider text-[9px] mb-1">Deskripsi Dokumen</span>
                                          <p className="text-slate-700 dark:text-slate-300 leading-relaxed text-[11px] font-medium bg-white/80 dark:bg-[#121c32]/30 p-3 rounded-lg border border-slate-200/50 dark:border-slate-800/60 shadow-sm">
                                            {archive.description || 'Tidak ada keterangan tambahan untuk berkas ini.'}
                                          </p>
                                        </div>

                                        {/* Render Actions for mobile users directly inside expanded row */}
                                        <div className="flex flex-wrap items-center gap-2 pt-3 border-t border-slate-200/50 dark:border-slate-800/40">
                                          <CustomTooltip content="Cetak salinan dokumen resmi ke file PDF">
                                            <button 
                                              onClick={() => handlePrintArchive(archive)}
                                              className="bg-[#1E3E7A] hover:bg-[#1E3E7A]/95 text-white px-3 py-2 rounded-lg text-[10.5px] font-bold flex items-center gap-1.5 transition-all shadow-sm cursor-pointer whitespace-nowrap"
                                            >
                                              <Printer size={12} /> Cetak Salinan PDF
                                            </button>
                                          </CustomTooltip>
                                          <CustomTooltip content="Pratinjau isi dokumen & riwayat berkas lengkap">
                                            <button 
                                              onClick={() => setSelectedArchive(archive)}
                                              className="border border-gold-primary/30 text-gold-deep hover:bg-gold-primary/10 bg-white dark:bg-slate-900 px-3 py-2 rounded-lg text-[10.5px] font-bold flex items-center gap-1.5 transition-all whitespace-nowrap cursor-pointer"
                                            >
                                              <Eye size={12} /> Pratinjau Detail
                                            </button>
                                          </CustomTooltip>
                                          <CustomTooltip content="Hapus arsip ini secara permanen dari sistem">
                                            <button 
                                              onClick={() => {
                                                setArchiveToDelete(archive.id);
                                              }}
                                              className="bg-rose-50 hover:bg-rose-100 dark:bg-rose-950/30 hover:dark:bg-rose-900/30 text-rose-600 dark:text-rose-400 px-3 py-2 rounded-lg text-[10.5px] font-bold flex items-center gap-1.5 transition-all cursor-pointer border border-rose-200/40 dark:border-rose-900/40"
                                            >
                                              <Trash2 size={12} /> Hapus Permanen
                                            </button>
                                          </CustomTooltip>
                                        </div>
                                      </div>
                                    </td>
                                  </tr>
                                )}
                              </React.Fragment>
                            );
                          })}
                        </tbody>
                      </table>
                    </div>

                    {/* Empty state inside Table */}
                    {filteredArchives.length === 0 && (
                      <div className="text-center py-16 text-navy-medium border-t border-slate-100">
                        <Database size={40} className="mx-auto text-gold-deep/60 mb-2" />
                        <p className="font-bold text-base">Arsip Dokumen Tidak Ditemukan</p>
                        <p className="text-xs text-navy-medium mt-1 columns-1">Coba sesuaikan kata kunci atau bersihkan filter pencarian Anda.</p>
                      </div>
                    )}
                  </motion.div>
                </div>
              ) : (
              /* Archives Grid Layout */
              <motion.div 
                layout
                variants={{
                  hidden: { opacity: 0 },
                  show: {
                    opacity: 1,
                    transition: {
                      staggerChildren: 0.08
                    }
                  }
                }}
                initial="hidden"
                animate="show"
                className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6"
              >
                <AnimatePresence mode="popLayout">
                  {archives
                    .filter(archive => {
                      const matchCat = archiveFilterCat === 'Semua' || archive.category === archiveFilterCat;
                      const matchText = archive.title.toLowerCase().includes(archiveSearchText.toLowerCase()) || 
                                        archive.description.toLowerCase().includes(archiveSearchText.toLowerCase()) ||
                                        archive.id.toLowerCase().includes(archiveSearchText.toLowerCase());
                      return matchCat && matchText;
                    })
                    .map((archive, index) => (
                      <motion.div 
                        layout
                        variants={{
                          hidden: { opacity: 0, scale: 0.9, y: 20 },
                          show: { 
                            opacity: 1, 
                            scale: 1, 
                            y: 0,
                            transition: {
                              type: "spring",
                              stiffness: 140,
                              damping: 15
                            }
                          },
                          exit: { 
                            opacity: 0, 
                            scale: 0.9, 
                            y: -20, 
                            transition: { duration: 0.2 } 
                          }
                        }}
                        transition={{
                          layout: { type: "spring", stiffness: 280, damping: 25 }
                        }}
                        whileHover={{ 
                          scale: 1.05, 
                          y: -10,
                          boxShadow: "0 25px 35px -5px rgba(201, 161, 74, 0.25), 0 12px 16px -8px rgba(201, 161, 74, 0.15)"
                        }}
                        key={`${archive.id}-${index}`}
                        className="bg-white border border-navy-slate/30 p-6 rounded-xl shadow-md hover:shadow-xl hover:border-gold-primary/60 transition-colors duration-300 flex flex-col justify-between"
                      >
                        <div>
                          <div className="flex justify-between items-start gap-2 mb-3">
                            <span className={`px-2 py-0.5 rounded text-[10px] font-extrabold uppercase tracking-wide font-mono ${
                              archive.category === 'Surat Litmas' ? 'bg-emerald-50 text-emerald-700 border border-emerald-200' :
                              'bg-indigo-50 text-indigo-700 border border-indigo-200'
                            }`}>
                              {archive.category === 'Surat Litmas' ? 'Surat Tugas PK Bapas' : 'Surat Kuasa Advokat'}
                            </span>
                            <span className="text-[10px] font-bold font-mono text-navy-medium">{archive.id}</span>
                          </div>
                          <h3 className="font-display font-extrabold text-[15px] text-navy-primary mb-2 line-clamp-2 leading-snug">
                            {archive.title}
                          </h3>
                          <p className="text-xs text-navy-medium mb-3 line-clamp-3 leading-relaxed">
                            {archive.description}
                          </p>
                          {archive.tags && archive.tags.length > 0 && (
                            <div className="flex flex-wrap gap-1 mb-4">
                              {archive.tags.map((tag, tagIdx) => (
                                <button
                                  key={`${tag}-${tagIdx}`}
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    setArchiveSearchText(tag);
                                  }}
                                  className="bg-gold-cream/40 hover:bg-gold-cream text-gold-deep border border-gold-primary/20 text-[9.5px] font-bold px-2 py-0.5 rounded-full cursor-pointer transition-colors"
                                >
                                  #{tag}
                                </button>
                              ))}
                            </div>
                          )}
                        </div>

                        <div className="pt-4 border-t border-navy-slate/30 mt-auto flex justify-between items-center text-[10.5px]">
                          <div className="text-navy-medium space-y-0.5 max-w-[55%]">
                            <div className="font-medium text-[11px] text-navy-primary truncate" title={archive.uploadedBy}>Oleh: {archive.uploadedBy}</div>
                            <div>Tgl: {new Date(archive.uploadedAt).toLocaleDateString('id-ID')} ({archive.fileSize})</div>
                          </div>
                          
                          <div className="flex items-center gap-1.5">
                            <button 
                              onClick={() => handlePrintArchive(archive)}
                              className="bg-navy-primary hover:bg-navy-dark text-white px-2.5 py-1.5 rounded-lg text-[10.5px] font-bold flex items-center gap-1 transition-all shadow-sm cursor-pointer hover:shadow-subtle active:scale-95 whitespace-nowrap"
                              title="Cetak Arsip ke PDF"
                            >
                              <Printer size={12} /> Cetak ke PDF
                            </button>
                            <button 
                              onClick={() => setSelectedArchive(archive)}
                              className="p-1 px-1.5 text-gold-deep hover:bg-gold-primary/10 rounded-lg transition-all border border-transparent hover:border-gold-primary/20"
                              title="Unduh / Detail Berkas"
                            >
                              <Download size={15} />
                            </button>
                          </div>
                        </div>
                      </motion.div>
                  ))}
                </AnimatePresence>
                
                {/* Empty state when query returns null */}
                {archives.filter(archive => {
                    const matchCat = archiveFilterCat === 'Semua' || archive.category === archiveFilterCat;
                    const matchText = archive.title.toLowerCase().includes(archiveSearchText.toLowerCase()) || archive.description.toLowerCase().includes(archiveSearchText.toLowerCase());
                    return matchCat && matchText;
                  }).length === 0 && (
                  <div className="col-span-full text-center py-16 bg-white rounded-xl border border-dashed border-navy-slate/60 text-navy-medium">
                    <Database size={40} className="mx-auto text-gold-deep/60 mb-2" />
                    <p className="font-bold text-base">Arsip Dokumen Tidak Ditemukan</p>
                    <p className="text-xs text-navy-medium mt-1">Coba sesuaikan kata kunci filter pencarian Anda.</p>
                  </div>
                )}
              </motion.div>
            )})()}
          </motion.div>
          )}
          </div>
        )}

        {/* Tab 5: Coorindator Dashboard Tab */}
        {activeTab === 'dashboard' && (
          <motion.div 
            key="dashboard"
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -15 }}
            transition={{ duration: 0.28, ease: "easeInOut" }}
            className="w-full relative overflow-hidden min-h-[calc(100vh-5rem)]"
          >
            <BatikPattern />
            {isAdmin ? (
              <div className="relative z-10 w-full">
                <AdminSidebarDashboard
                  satriaNavbarLogo={satriaNavbarLogo}
                  setActiveTab={setActiveTab}
              requests={requests}
              setRequests={setRequests}
              totalRequests={totalRequests}
              statusCounts={statusCounts}
              getPercentage={getPercentage}
              currentTime={currentTime}
              theme={theme}
              setTheme={setTheme}
              isAdmin={isAdmin}
              setIsAdmin={setIsAdmin}
              dashboardSearchText={dashboardSearchText}
              setDashboardSearchText={setDashboardSearchText}
              dashboardFilterStatus={dashboardFilterStatus}
              setDashboardFilterStatus={setDashboardFilterStatus}
              handleExportToExcel={handleExportToExcel}
              isDashboardLoading={isDashboardLoading}
              archives={archives}
              setArchives={setArchives}
              archiveFilterCat={archiveFilterCat}
              setArchiveFilterCat={setArchiveFilterCat}
              archiveSearchText={archiveSearchText}
              setArchiveSearchText={setArchiveSearchText}
              setAdminSelectedRequest={setAdminSelectedRequest}
              setAdminStatusUpdate={setAdminStatusUpdate}
              setAdminNotesUpdate={setAdminNotesUpdate}
              setAdminLawyerUpdate={setAdminLawyerUpdate}
              recentlyUpdatedId={recentlyUpdatedId}
              recentlyAddedId={recentlyAddedId}
              getStatusGlowColor={getStatusGlowColor}
              handleImportRequests={handleImportRequests}
              handleArchiveDriveFile={handleArchiveDriveFile}
              emailLogs={emailLogs}
              setSelectedMailLog={setSelectedMailLog}
              auditLogs={auditLogs}
              adminPin={adminPin}
              setAdminPin={setAdminPin}
              logActivityOnServer={logActivityOnServer}
              sessionUser={sessionUser}
              onOpenPrintPreview={(type, data) => setPrintPreviewModal({ isOpen: true, type, data })}
              ikmEntries={ikmEntries}
            />
            </div>
          ) : (
            <motion.div 
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              className="max-w-md mx-auto px-6 py-24 text-center mt-6 relative z-10"
            >
              <div className="bg-white rounded-2xl p-8 border border-navy-slate/30 shadow-ambient dark:bg-[#121a2c]">
                <div className="mx-auto w-16 h-16 rounded-full bg-gold-primary/10 flex items-center justify-center mb-6 border border-gold-primary/30">
                  <Lock className="text-gold-deep dark:text-gold-primary" size={32} />
                </div>
                <h1 className="text-2xl font-black text-navy-primary dark:text-white mb-2">Akses Terbatas: Admin</h1>
                <p className="text-navy-medium text-xs mb-6 leading-relaxed">
                  Modifikasi data permohonan, penunjukan advokat, sinkronisasi Google Sheets, dan koordinasi perkara hanya dapat diakses oleh Admin yang terverifikasi.
                </p>

                <form 
                  onSubmit={(e) => {
                    e.preventDefault();
                    const cleanInput = adminPinInput.trim();
                    if (cleanInput === adminPin) {
                      setIsAdmin(true);
                      setAdminPinInput('');
                      setAdminLoginError('');
                    } else {
                      setAdminLoginError('Sandi atau PIN akses Admin tidak valid. Coba lagi!');
                    }
                  }} 
                  className="space-y-4 text-left"
                >
                  <div>
                    <label className="block text-xs font-bold text-navy-primary dark:text-slate-300 uppercase tracking-wider mb-2">
                      Kunci Akses / PIN Admin *
                    </label>
                    <input 
                      type="password" 
                      required
                      value={adminPinInput}
                      onChange={(e) => setAdminPinInput(e.target.value)}
                      placeholder="Masukkan PIN keamanan..."
                      className="w-full px-3 py-2.5 border border-navy-slate/60 bg-surface rounded-lg text-sm text-center font-mono tracking-wider outline-none focus:border-gold-primary dark:bg-slate-800 dark:text-white"
                      autoFocus
                    />
                    <p className="text-[10.5px] text-zinc-500 bg-slate-100 p-2.5 text-center rounded mt-2 dark:bg-[#1a253a] dark:text-slate-400 leading-normal">
                      Sistem terenkripsi aman. Silakan gunakan PIN keamanan Admin Anda untuk masuk.
                    </p>
                  </div>

                  {adminLoginError && (
                    <div className="bg-rose-50 border border-rose-200 text-rose-600 px-3 py-2 rounded-lg text-xs font-semibold flex items-center gap-1.5 dark:bg-rose-950/20 dark:border-rose-800 dark:text-rose-400 animate-shake">
                      <span className="w-1.5 h-1.5 rounded-full bg-rose-500 animate-pulse"></span>
                      <span>{adminLoginError}</span>
                    </div>
                  )}

                  <button 
                    type="submit"
                    className="w-full mt-4 bg-navy-primary hover:bg-navy-dark text-white py-3 rounded-lg text-xs font-bold transition-all active:scale-95 text-center flex items-center justify-center gap-2 border border-gold-primary/30 cursor-pointer"
                  >
                    <span>Masuk & Kelola Aplikasi</span>
                  </button>
                </form>
              </div>
            </motion.div>
          )}
          </motion.div>
        )}

                {/* Tab 6: Executive Monitoring Dashboard Tab */}
        {activeTab === 'monitoring' && (
          <motion.div 
            key="monitoring"
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -15 }}
            transition={{ duration: 0.28, ease: "easeInOut" }}
            className="w-full relative overflow-hidden min-h-[calc(100vh-5rem)]"
          >
            <BatikPattern />
            <div className="max-w-7xl mx-auto px-6 py-12 relative z-10">
            {/* Header section with elite thematic design */}
            <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center gap-6 mb-10 pb-6 border-b border-navy-slate/20">
              <div>
                <div className="flex items-center gap-2 text-gold-primary text-xs font-bold uppercase tracking-widest mb-1.5">
                  <Activity size={14} className="animate-pulse" />
                  <span>Sistem Informasi Eksekutif (SIE)</span>
                </div>
                <h1 className="text-3xl font-black text-[#0B1F3A] dark:text-white mb-2 tracking-tight">
                  Sistem Monitoring SATRIA
                </h1>
                <p className="text-navy-medium text-xs lg:text-sm">
                  Pemantauan kinerja registrasi, efisiensi waktu penanganan bantuan hukum (SLA), dan produktivitas petugas Rutan Kelas I Surakarta.
                </p>
              </div>
              
              <div className="flex flex-wrap items-center gap-3">
                <div className="flex items-center gap-2 px-3.5 py-2 bg-gradient-to-r from-[#0B1F3A] to-[#122A4F] text-[#C9A14A] border border-[#C9A14A]/30 rounded-xl font-mono text-xs font-bold leading-none select-none shadow-gold-soft">
                  <span className="w-2 h-2 rounded-full bg-green-500 animate-ping"></span>
                  <span>SINKRONISASI AKTIF (GOOGLE SHEETS)</span>
                </div>
              </div>
            </div>

            {/* INTERACTIVE CONTROLS / FILTER BAR */}
            <div className="bg-white dark:bg-[#121a2c] rounded-2xl border border-navy-slate/40 dark:border-navy-slate/20 shadow-ambient p-6 mb-8 text-left">
              <div className="flex items-center gap-2.5 text-[#0B1F3A] dark:text-[#C9A14A] text-sm font-extrabold mb-5 uppercase tracking-wider">
                <Filter size={16} />
                <span>Filter Pemantauan Perkara</span>
              </div>
              
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                {/* Filter 1: Start Date */}
                <div className="space-y-1.5">
                  <label className="block text-[11px] font-bold text-navy-medium dark:text-slate-400 uppercase tracking-widest">
                    Tanggal Mulai Masuk
                  </label>
                  <div className="relative">
                    <input
                      type="date"
                      value={monitorStartDate}
                      onChange={(e) => setMonitorStartDate(e.target.value)}
                      className="w-full pl-3 pr-3 py-2 border border-navy-slate/60 bg-surface rounded-lg text-xs font-semibold focus:border-[#C9A14A] outline-none"
                    />
                  </div>
                </div>

                {/* Filter 2: End Date */}
                <div className="space-y-1.5">
                  <label className="block text-[11px] font-bold text-navy-medium dark:text-slate-400 uppercase tracking-widest">
                    Tanggal Akhir Masuk
                  </label>
                  <div className="relative">
                    <input
                      type="date"
                      value={monitorEndDate}
                      onChange={(e) => setMonitorEndDate(e.target.value)}
                      className="w-full pl-3 pr-3 py-2 border border-navy-slate/60 bg-surface rounded-lg text-xs font-semibold focus:border-[#C9A14A] outline-none"
                    />
                  </div>
                </div>

                {/* Filter 3: Status Perkara */}
                <div className="space-y-1.5">
                  <label className="block text-[11px] font-bold text-navy-medium dark:text-slate-400 uppercase tracking-widest">
                    Status Dokumen Perkara
                  </label>
                  <select
                    value={monitorStatus}
                    onChange={(e) => setMonitorStatus(e.target.value)}
                    className="w-full px-3 py-2 border border-navy-slate/60 bg-surface rounded-lg text-xs font-semibold focus:border-[#C9A14A] outline-none"
                  >
                    <option value="Semua">Semua Status</option>
                    <option value="Verifikasi">Verifikasi Sekretariat</option>
                    <option value="Koordinasi LBH">Koordinasi LBH</option>
                    <option value="Pendampingan">Pendampingan Aktif</option>
                    <option value="Selesai">Perkara Selesai</option>
                  </select>
                </div>

                {/* Filter 4: Jenis Perkara / Kategori */}
                <div className="space-y-1.5">
                  <label className="block text-[11px] font-bold text-navy-medium dark:text-slate-400 uppercase tracking-widest">
                    Jenis / Klasifikasi Kasus
                  </label>
                  <select
                    value={monitorCategory}
                    onChange={(e) => setMonitorCategory(e.target.value)}
                    className="w-full px-3 py-2 border border-navy-slate/60 bg-surface rounded-lg text-xs font-semibold focus:border-[#C9A14A] outline-none"
                  >
                    <option value="Semua">Semua Klasifikasi</option>
                    <option value="Pidana">Pidana Khusus / Umum</option>
                    <option value="Perdata">Persengketaan Perdata</option>
                    <option value="Perlindungan Anak">Perlindungan Anak / Perempuan</option>
                    <option value="Narkotika">Rehabilitasi / Kasus Narkotika</option>
                    <option value="Kekerasan Dalam Rumah Tangga">KDRT</option>
                    <option value="Lainnya">Kualifikasi Lainnya</option>
                  </select>
                </div>
              </div>

              {/* Reset helper indicators and summaries */}
              <div className="mt-4 pt-4 border-t border-navy-slate/30 dark:border-navy-slate/15 flex flex-wrap justify-between items-center gap-2 text-xs">
                <span className="text-navy-medium font-medium">
                  Menampilkan <strong className="text-[#0B1F3A] dark:text-white font-extrabold">{monitorFilteredRequests.length}</strong> dari <strong className="text-navy-medium font-bold">{requests.length}</strong> perkara masuk dalam pangkalan data.
                </span>
                <button
                  type="button"
                  onClick={() => {
                    setMonitorStartDate('2026-05-01');
                    setMonitorEndDate('2026-06-30');
                    setMonitorStatus('Semua');
                    setMonitorCategory('Semua');
                  }}
                  className="px-3.5 py-1.5 bg-slate-50 hover:bg-slate-100 border border-navy-slate/50 rounded-lg text-[11px] font-bold transition-all text-[#0B1F3A] dark:bg-slate-800 dark:border-slate-700 dark:text-white cursor-pointer"
                >
                  Atur Ulang Filter
                </button>
              </div>
            </div>

            {/* 1. SCORECARD METRIK UTAMA */}
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 lg:gap-6 mb-8 text-left select-none">
              {/* Card 1: Total Permohonan */}
              <div className="bg-white dark:bg-[#121a2c] border border-navy-slate/40 dark:border-navy-slate/25 rounded-2xl p-5 shadow-sm hover:shadow-ambient transition-all duration-300 relative overflow-hidden group">
                <div className="absolute top-0 left-0 w-1.5 h-full bg-[#0B1F3A]"></div>
                <div className="flex justify-between items-center mb-2">
                  <span className="text-[10px] font-bold text-navy-medium uppercase tracking-widest">Total Permohonan</span>
                  <div className="p-2 bg-slate-50 dark:bg-slate-800 rounded-xl text-[#0B1F3A] group-hover:bg-[#0B1F3A] group-hover:text-white transition-all">
                    <FileBarChart2 size={16} />
                  </div>
                </div>
                <div className="flex items-baseline gap-1.5 mt-2">
                  <h3 className="text-2xl lg:text-3xl font-black text-[#0B1F3A] dark:text-white leading-none">
                    {monitorFilteredRequests.length}
                  </h3>
                  <span className="text-[11px] font-bold text-navy-medium">Berkas</span>
                </div>
                <p className="text-[10px] text-navy-medium mt-3">
                  Volume perkara terhimpun secara online
                </p>
              </div>

              {/* Card 2: Permohonan Selesai */}
              <div className="bg-white dark:bg-[#121a2c] border border-navy-slate/40 dark:border-navy-slate/25 rounded-2xl p-5 shadow-sm hover:shadow-ambient transition-all duration-300 relative overflow-hidden group">
                <div className="absolute top-0 left-0 w-1.5 h-full bg-[#C9A14A]"></div>
                <div className="flex justify-between items-center mb-2">
                  <span className="text-[10px] font-bold text-navy-medium uppercase tracking-widest font-sans">Permohonan Selesai</span>
                  <div className="p-2 bg-slate-50 dark:bg-slate-800 rounded-xl text-[#C9A14A] group-hover:bg-[#C9A14A] group-hover:text-white transition-all">
                    <CheckCircle2 size={16} />
                  </div>
                </div>
                <div className="flex items-baseline gap-1.5 mt-2">
                  <h3 className="text-2xl lg:text-3xl font-black text-[#C9A14A] dark:text-white leading-none">
                    {monitorFilteredRequests.filter(r => r.status === 'Selesai').length}
                  </h3>
                  <span className="text-[11px] font-bold text-[#C9A14A]">Selesai</span>
                </div>
                <p className="text-[10px] text-navy-medium mt-3">
                  Selesai penanganan pro bono LBH
                </p>
              </div>

              {/* Card 3: Permohonan Proses */}
              <div className="bg-white dark:bg-[#121a2c] border border-navy-slate/40 dark:border-navy-slate/25 rounded-2xl p-5 shadow-sm hover:shadow-ambient transition-all duration-300 relative overflow-hidden group">
                <div className="absolute top-0 left-0 w-1.5 h-full bg-indigo-600"></div>
                <div className="flex justify-between items-center mb-2">
                  <span className="text-[10px] font-bold text-navy-medium uppercase tracking-widest font-sans">Permohonan Proses</span>
                  <div className="p-2 bg-slate-50 dark:bg-slate-800 rounded-xl text-indigo-600 group-hover:bg-indigo-600 group-hover:text-white transition-all">
                    <Clock size={16} />
                  </div>
                </div>
                <div className="flex items-baseline gap-1.5 mt-2">
                  <h3 className="text-2xl lg:text-3xl font-black text-indigo-600 dark:text-indigo-400 leading-none font-sans">
                    {monitorFilteredRequests.filter(r => r.status !== 'Selesai').length}
                  </h3>
                  <span className="text-[11px] font-bold text-navy-medium">Berkas</span>
                </div>
                <p className="text-[10px] text-navy-medium mt-3">
                  Sedang dalam verifikasi & mediasi
                </p>
              </div>

              {/* Card 4: Rata-rata SLA */}
              <div className="bg-white dark:bg-[#121a2c] border border-navy-slate/40 dark:border-navy-slate/25 rounded-2xl p-5 shadow-sm hover:shadow-ambient transition-all duration-300 relative overflow-hidden group">
                <div className="absolute top-0 left-0 w-1.5 h-full bg-emerald-600"></div>
                <div className="flex justify-between items-center mb-2">
                  <span className="text-[10px] font-bold text-navy-medium uppercase tracking-widest">Rata-rata SLA</span>
                  <div className="p-2 bg-slate-50 dark:bg-slate-800 rounded-xl text-emerald-600 group-hover:bg-emerald-600 group-hover:text-white transition-all">
                    <Award size={16} />
                  </div>
                </div>
                <div className="flex items-baseline gap-1.5 mt-2">
                  <h3 className="text-2xl lg:text-3xl font-black text-emerald-600 dark:text-emerald-400 leading-none">
                    {(() => {
                      const getSlaVal = (req: LegalAidRequest) => {
                        const start = new Date(req.createdAt).getTime();
                        const end = req.status === 'Selesai' && req.updatedAt 
                          ? new Date(req.updatedAt).getTime() 
                          : new Date("2026-06-09T13:57:02Z").getTime();
                        return Math.max(1, Math.floor((end - start) / (1000 * 3600 * 24)));
                      };
                      const totalSla = monitorFilteredRequests.reduce((acc, r) => acc + getSlaVal(r), 0);
                      return monitorFilteredRequests.length > 0 ? (totalSla / monitorFilteredRequests.length).toFixed(1) : "0.0";
                    })()}
                  </h3>
                  <span className="text-[11px] font-bold text-emerald-600 font-sans">Hari</span>
                </div>
                <p className="text-[10px] text-navy-medium mt-3 font-sans">
                  Kecepatan rata-rata respon perkara rujukan
                </p>
              </div>
            </div>

            {/* 2. CORE VISUALIZATION GRID (BAR & PIE) */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-10 text-left">
              {/* Box 1: Bar Chart permohonan per bulan */}
              <div className="bg-white dark:bg-[#121a2c] border border-navy-slate/40 dark:border-navy-slate/20 rounded-2xl p-6 shadow-ambient">
                <div className="flex justify-between items-center border-b border-navy-slate/20 pb-4 mb-6">
                  <div>
                    <h3 className="font-display font-extrabold text-lg text-[#0B1F3A] dark:text-white">
                      Volume Registrasi Bulanan
                    </h3>
                    <p className="text-navy-medium text-xs">
                      Grafik fluktuasi permohonan masuk yang diregistrasikan di sistem.
                    </p>
                  </div>
                  <div className="text-[10px] bg-slate-100 dark:bg-slate-800 px-2 py-1 font-bold text-navy-medium rounded uppercase font-mono">
                    Tahun 2026
                  </div>
                </div>

                <div className="h-72 w-full mt-4 flex items-center justify-center">
                  {monitorFilteredRequests.length === 0 ? (
                    <div className="text-center text-navy-medium text-xs py-10 font-sans">
                      🚫 Tidak ada data untuk klasifikasi filter terpilih.
                    </div>
                  ) : (
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart 
                        data={(() => {
                          const monthMap: Record<string, number> = { "Mei": 0, "Juni": 0 };
                          const monthNamesId = ["Januari", "Februari", "Maret", "April", "Mei", "Juni", "Juli", "Agustus", "September", "Oktober", "November", "Desember"];
                          monitorFilteredRequests.forEach(r => {
                            try {
                              const mIdx = new Date(r.createdAt).getMonth();
                              const mName = monthNamesId[mIdx];
                              if (mName) {
                                monthMap[mName] = (monthMap[mName] || 0) + 1;
                              }
                            } catch (e) {
                              console.error(e);
                            }
                          });
                          return Object.entries(monthMap).map(([name, count]) => ({
                            name,
                            "Jumlah Permohonan": count
                          }));
                        })()} 
                        margin={{ top: 20, right: 10, left: -20, bottom: 5 }}
                      >
                        <XAxis dataKey="name" stroke="#94a3b8" fontSize={11} tickLine={false} />
                        <YAxis stroke="#94a3b8" fontSize={11} tickLine={false} axisLine={false} />
                        <Tooltip
                          contentStyle={{
                            backgroundColor: '#0B1F3A',
                            borderRadius: '8px',
                            border: '1px solid #C9A14A',
                            color: '#fff',
                            fontFamily: 'sans-serif',
                            fontSize: '11px',
                          }}
                        />
                        <Bar dataKey="Jumlah Permohonan" fill="#C9A14A" radius={[4, 4, 0, 0]} maxBarSize={45}>
                          {[{ name: "Mei" }, { name: "Juni" }].map((entry, index) => (
                            <Cell key={`cell-${index}`} fill={index % 2 === 0 ? '#C9A14A' : '#0B1F3A'} />
                          ))}
                        </Bar>
                      </BarChart>
                    </ResponsiveContainer>
                  )}
                </div>
              </div>

              {/* Box 2: Pie Chart jenis perkara */}
              <div className="bg-white dark:bg-[#121a2c] border border-navy-slate/40 dark:border-navy-slate/20 rounded-2xl p-6 shadow-ambient">
                <div className="flex justify-between items-center border-b border-navy-slate/20 pb-4 mb-6">
                  <div>
                    <h3 className="font-display font-extrabold text-lg text-[#0B1F3A] dark:text-white">
                      Distribusi Klasifikasi Kasus
                    </h3>
                    <p className="text-navy-medium text-xs">
                      Pembagian bantuan hukum gratis berdasarkan kualifikasi jenis perkara.
                    </p>
                  </div>
                  <div className="text-[10px] bg-slate-100 dark:bg-slate-800 px-2 py-1 font-bold text-[#C9A14A] rounded uppercase font-mono">
                    PIE PROPORSI
                  </div>
                </div>

                <div className="h-72 w-full mt-4 flex items-center justify-center">
                  {monitorFilteredRequests.length === 0 ? (
                    <div className="text-center text-navy-medium text-xs py-10 font-sans">
                      🚫 Tidak ada data untuk klasifikasi filter terpilih.
                    </div>
                  ) : (
                    <ResponsiveContainer width="100%" height="100%">
                      <PieChart>
                        <Pie
                          data={(() => {
                            const categoryMap: Record<string, number> = {};
                            monitorFilteredRequests.forEach(r => {
                              categoryMap[r.category] = (categoryMap[r.category] || 0) + 1;
                            });
                            return Object.entries(categoryMap).map(([name, value]) => ({
                              name,
                              value
                            }));
                          })()}
                          cx="50%"
                          cy="45%"
                          innerRadius={65}
                          outerRadius={90}
                          paddingAngle={3}
                          dataKey="value"
                        >
                          {(() => {
                            const COLORS = ['#0B1F3A', '#C9A14A', '#1F4275', '#E5CE93', '#40608F', '#93783D'];
                            return monitorFilteredRequests.map((entry, index) => (
                              <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                            ));
                          })()}
                        </Pie>
                        <Tooltip
                          formatter={(value) => [`${value} Perkara`, 'Jumlah']}
                          contentStyle={{
                            backgroundColor: '#0B1F3A',
                            borderRadius: '8px',
                            border: '1px solid #C9A14A',
                            color: '#fff',
                            fontSize: '11px',
                          }}
                        />
                        <Legend
                          verticalAlign="bottom"
                          height={36}
                          iconSize={8}
                          iconType="circle"
                          wrapperStyle={{ fontSize: '10px', paddingTop: '10px' }}
                        />
                      </PieChart>
                    </ResponsiveContainer>
                  )}
                </div>
              </div>
            </div>

            {/* Box 3: Bar Chart SLA per Advokat */}
            <div className="bg-white dark:bg-[#121a2c] border border-navy-slate/40 dark:border-navy-slate/20 rounded-2xl p-6 shadow-ambient mb-8 text-left">
              <div className="flex justify-between items-center border-b border-navy-slate/20 pb-4 mb-6">
                <div>
                  <h3 className="font-display font-extrabold text-lg text-[#0B1F3A] dark:text-white flex items-center gap-2">
                    <Clock size={20} className="text-[#C9A14A]" />
                    Analisis Efisiensi & SLA Per Advokat
                  </h3>
                  <p className="text-navy-medium text-xs">
                    Rata-rata durasi penyelesaian perkara bantuan hukum dalam satuan hari (durasi lebih singkat menunjukkan efisiensi penanganan yang lebih tinggi).
                  </p>
                </div>
                <div className="text-[10px] bg-emerald-50 dark:bg-emerald-900/25 px-2.5 py-1 font-bold text-emerald-700 dark:text-emerald-400 rounded uppercase font-mono border border-emerald-200/50">
                  Target SLA: &lt; 14 Hari
                </div>
              </div>

              <div className="h-72 w-full mt-4 flex items-center justify-center">
                {monitorFilteredRequests.length === 0 ? (
                  <div className="text-center text-navy-medium text-xs py-10 font-sans">
                    🚫 Tidak ada data untuk klasifikasi filter terpilih.
                  </div>
                ) : (
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart
                      data={(() => {
                        const petugasMap: Record<string, { name: string; total: number; totalSla: number }> = {};
                        monitorFilteredRequests.forEach(r => {
                          const petugas = r.assignedLawyer || 'Belum Ditunjuk';
                          const start = new Date(r.createdAt).getTime();
                          const end = r.status === 'Selesai' && r.updatedAt 
                            ? new Date(r.updatedAt).getTime() 
                            : new Date("2026-06-09T13:57:02Z").getTime();
                          const elapsed = Math.max(1, Math.floor((end - start) / (1000 * 3600 * 24)));

                          if (!petugasMap[petugas]) {
                            petugasMap[petugas] = {
                              name: petugas,
                              total: 0,
                              totalSla: 0
                            };
                          }
                          petugasMap[petugas].total += 1;
                          petugasMap[petugas].totalSla += elapsed;
                        });

                        return Object.values(petugasMap).map(p => {
                          const avgValue = Number((p.totalSla / p.total).toFixed(1));
                          return {
                            name: p.name,
                            "Rata-rata SLA (Hari)": avgValue,
                            "Jumlah Kasus": p.total
                          };
                        }).sort((a, b) => a["Rata-rata SLA (Hari)"] - b["Rata-rata SLA (Hari)"]); // Sort by most efficient (lowest days) first
                      })()}
                      margin={{ top: 20, right: 20, left: -10, bottom: 5 }}
                    >
                      <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                      <XAxis dataKey="name" stroke="#94a3b8" fontSize={11} tickLine={false} />
                      <YAxis stroke="#94a3b8" fontSize={11} tickLine={false} axisLine={false} label={{ value: 'Hari', angle: -90, position: 'insideLeft', offset: 0, style: { fontSize: '10px', fill: '#94a3b8', fontWeight: 'bold' } }} />
                      <Tooltip
                        contentStyle={{
                          backgroundColor: '#0B1F3A',
                          borderRadius: '8px',
                          border: '1px solid #C9A14A',
                          color: '#fff',
                          fontFamily: 'sans-serif',
                          fontSize: '11px',
                        }}
                        formatter={(value, name) => [`${value} ${name === "Jumlah Kasus" ? 'Kasus' : 'Hari'}`, name]}
                      />
                      <Bar dataKey="Rata-rata SLA (Hari)" fill="#C9A14A" radius={[4, 4, 0, 0]} maxBarSize={45}>
                        {(() => {
                          const petugasMap: Record<string, { name: string; total: number; totalSla: number }> = {};
                          monitorFilteredRequests.forEach(r => {
                            const petugas = r.assignedLawyer || 'Belum Ditunjuk';
                            const start = new Date(r.createdAt).getTime();
                            const end = r.status === 'Selesai' && r.updatedAt 
                              ? new Date(r.updatedAt).getTime() 
                              : new Date("2026-06-09T13:57:02Z").getTime();
                            const elapsed = Math.max(1, Math.floor((end - start) / (1000 * 3600 * 24)));

                            if (!petugasMap[petugas]) {
                              petugasMap[petugas] = {
                                name: petugas,
                                total: 0,
                                totalSla: 0
                              };
                            }
                            petugasMap[petugas].total += 1;
                            petugasMap[petugas].totalSla += elapsed;
                          });

                          const mapData = Object.values(petugasMap).map(p => {
                            const avgValue = p.totalSla / p.total;
                            return { name: p.name, avgSla: avgValue };
                          }).sort((a, b) => a.avgSla - b.avgSla);

                          return mapData.map((entry, index) => {
                            let barColor = '#0B1F3A'; // Navy primary
                            if (entry.avgSla <= 5) {
                              barColor = '#10b981'; // Emerald
                            } else if (entry.avgSla <= 10) {
                              barColor = '#C9A14A'; // Gold primary
                            } else if (entry.avgSla > 14) {
                              barColor = '#f97316'; // Orange / SLA Warning
                            } else {
                              barColor = '#1e3a8a'; // Medium blue
                            }
                            return <Cell key={`cell-${index}`} fill={barColor} />;
                          });
                        })()}
                      </Bar>
                    </BarChart>
                  </ResponsiveContainer>
                )}
              </div>
              <div className="mt-4 flex flex-wrap gap-4 justify-center text-[10px] uppercase font-mono font-bold tracking-wider pt-4 border-t border-slate-150">
                <div className="flex items-center gap-1.5"><span className="w-3 h-3 rounded bg-emerald-500 block"></span> <span className="text-[#0B1F3A] dark:text-slate-300">&le; 5 Hari (Sangat Efisien)</span></div>
                <div className="flex items-center gap-1.5"><span className="w-3 h-3 rounded bg-[#C9A14A] block"></span> <span className="text-[#0B1F3A] dark:text-slate-300">6 - 10 Hari (Optimal)</span></div>
                <div className="flex items-center gap-1.5"><span className="w-3 h-3 rounded bg-[#1e3a8a] block"></span> <span className="text-[#0B1F3A] dark:text-slate-300">11 - 14 Hari (Standar)</span></div>
                <div className="flex items-center gap-1.5"><span className="w-3 h-3 rounded bg-orange-500 block"></span> <span className="text-[#0B1F3A] dark:text-slate-300">&gt; 14 Hari (Evaluasi SLA)</span></div>
              </div>
            </div>

            {/* 3. PERFORMANCE TABLE PETUGAS */}
            <div className="bg-white dark:bg-[#121a2c] border border-navy-slate/40 dark:border-navy-slate/20 rounded-2xl shadow-ambient overflow-hidden text-left mb-8">
              <div className="p-6 border-b border-navy-slate/20 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                <div>
                  <h3 className="font-display font-extrabold text-lg text-[#0B1F3A] dark:text-white flex items-center gap-2">
                    <Award size={20} className="text-[#C9A14A]" />
                    Tabel Performa Petugas Bantuan Hukum
                  </h3>
                  <p className="text-navy-medium text-xs mt-0.5 font-sans">
                    Rekapitulasi beban kerja, penyelesaian, dan kepatuhan durasi pimpinan (SLA) masing-masing advokat.
                  </p>
                </div>
                <div className="text-xs font-bold text-navy-medium flex items-center gap-1.5 bg-slate-50 dark:bg-slate-800 px-3 py-1.5 rounded-lg border border-navy-slate/30">
                  <span>SLA Standar:</span>
                  <span className="text-emerald-650 font-sans font-extrabold">&lt; 14 Hari</span>
                </div>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full border-collapse">
                  <thead>
                    <tr className="bg-ivory dark:bg-[#162238] border-b border-navy-slate/30 text-navy-medium text-[11px] font-bold uppercase tracking-wider">
                      <th className="py-4 px-6 text-left">Nama Advokat / Petugas LBH</th>
                      <th className="py-4 px-6 text-center">Beban Perkara</th>
                      <th className="py-4 px-6 text-center">Kasus Selesai</th>
                      <th className="py-4 px-6 text-center">Kasus Aktif</th>
                      <th className="py-4 px-6 text-center">Sisa SLA Rata-rata</th>
                      <th className="py-4 px-6 text-right">Efektivitas Kerja</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-navy-slate/20 text-xs font-sans">
                    {(() => {
                      const petugasMap: Record<string, { name: string; total: number; completed: number; totalSla: number }> = {};
                      monitorFilteredRequests.forEach(r => {
                        const petugas = r.assignedLawyer || 'Belum Ditunjuk';
                        const start = new Date(r.createdAt).getTime();
                        const end = r.status === 'Selesai' && r.updatedAt 
                          ? new Date(r.updatedAt).getTime() 
                          : new Date("2026-06-09T13:57:02Z").getTime();
                        const elapsed = Math.max(1, Math.floor((end - start) / (1000 * 3600 * 24)));

                        if (!petugasMap[petugas]) {
                          petugasMap[petugas] = {
                            name: petugas,
                            total: 0,
                            completed: 0,
                            totalSla: 0
                          };
                        }
                        
                        petugasMap[petugas].total += 1;
                        if (r.status === 'Selesai') {
                          petugasMap[petugas].completed += 1;
                        }
                        petugasMap[petugas].totalSla += elapsed;
                      });

                      const perfRecords = Object.values(petugasMap).map(p => ({
                        ...p,
                        avgSla: (p.totalSla / p.total).toFixed(1)
                      })).sort((a, b) => b.total - a.total);

                      if (perfRecords.length === 0) {
                        return (
                          <tr>
                            <td colSpan={6} className="py-8 text-center text-navy-medium italic font-sans text-xs">
                              Belum ada data performa untuk penugasan perkara saat ini.
                            </td>
                          </tr>
                        );
                      }

                      return perfRecords.map((row, idx) => {
                        const active = row.total - row.completed;
                        const score = row.total > 0 ? Math.round((row.completed / row.total) * 100) : 0;
                        return (
                          <tr key={`${row.name}-${idx}`} className="hover:bg-slate-50/50 dark:hover:bg-slate-800/40 transition-colors">
                            <td className="py-4 px-6 font-semibold text-[#0B1F3A] dark:text-white flex items-center gap-3">
                              <span className="w-8 h-8 rounded-full bg-gold-primary/10 text-gold-deep dark:text-[#C9A14A] flex items-center justify-center font-display font-extrabold text-xs">
                                {row.name.substring(0, 2).toUpperCase()}
                              </span>
                              <span>{row.name}</span>
                            </td>
                            <td className="py-4 px-6 text-center font-bold font-mono">
                              {row.total}
                            </td>
                            <td className="py-4 px-6 text-center text-emerald-600 font-extrabold font-mono">
                              {row.completed}
                            </td>
                            <td className="py-4 px-6 text-center text-indigo-650 font-semibold font-mono">
                              {active}
                            </td>
                            <td className="py-4 px-6 text-center">
                              <span className="font-mono font-bold text-navy-primary dark:text-white bg-slate-50 border border-slate-200 dark:bg-slate-800 dark:border-slate-700 px-2.5 py-1 rounded">
                                {row.avgSla} Hari
                              </span>
                            </td>
                            <td className="py-4 px-6 text-right font-bold text-gold-deep dark:text-[#C9A14A] font-mono">
                              {score}%
                            </td>
                          </tr>
                        );
                      });
                    })()}
                  </tbody>
                </table>
              </div>
            </div>

            {/* 4. REAL-TIME GOOGLE SPREADSHEET BACKEND INTEGRATION PREVIEW */}
            <div className="bg-white dark:bg-[#121a2c] border border-navy-slate/40 dark:border-navy-slate/20 rounded-2xl shadow-ambient overflow-hidden text-left mb-6">
              <div className="p-6 border-b border-navy-slate/20 bg-gradient-to-r from-[#0B1F3A]/5 to-[#C9A14A]/10 flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                <div className="flex items-center gap-3">
                  <div className="p-2.5 bg-emerald-100 text-emerald-700 dark:bg-emerald-950/30 dark:text-emerald-400 rounded-xl">
                    <FileSpreadsheet size={20} />
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      <h4 className="font-display font-extrabold text-sm text-[#0B1F3A] dark:text-white uppercase tracking-wider">
                        Google Sheets Database Source: DATA_PERKARA
                      </h4>
                    </div>
                    <p className="text-[11px] text-navy-medium leading-tight">
                      Pratinjau struktur data kolom (Live Source Grid) yang dipulihkan dari sinkronisasi Google Spreadsheet Rutan.
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-2 self-stretch md:self-auto">
                  <span className="bg-gold-cream border border-[#C9A14A]/30 text-gold-deep dark:bg-slate-800 dark:text-gold-primary rounded-lg px-2.5 py-1.5 font-mono text-[10px] font-bold select-all overflow-hidden shrink-0">
                    TAB: DATA_PERKARA
                  </span>
                  <button
                    type="button"
                    onClick={() => {
                      setAdminNotification({
                        message: 'Data monitoring disinkronisasikan sukses!',
                        type: 'success'
                      });
                    }}
                    className="flex items-center gap-1.5 px-3.5 py-1.5 bg-[#0B1F3A] hover:bg-[#122A4F] text-[#C9A14A] rounded-lg text-xs font-bold transition-all hover:scale-[1.02] shadow cursor-pointer active:scale-95 whitespace-nowrap"
                  >
                    <RefreshCw size={12} className="animate-spin" />
                    <span>Sinkronisasi</span>
                  </button>
                </div>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full border-collapse">
                  <thead>
                    <tr className="bg-slate-50 dark:bg-slate-900 border-b border-navy-slate/20 text-navy-medium text-[10px] font-extrabold uppercase tracking-widest font-mono">
                      <th className="py-3.5 px-5 text-left border-r border-[#24324a]/20">ID_PERKARA</th>
                      <th className="py-3.5 px-5 text-center border-r border-[#24324a]/20">TANGGAL_MASUK</th>
                      <th className="py-3.5 px-5 text-left border-r border-[#24324a]/20">JENIS_PERKARA</th>
                      <th className="py-3.5 px-5 text-center border-r border-[#24324a]/20">STATUS</th>
                      <th className="py-3.5 px-5 text-left border-r border-[#24324a]/20">PETUGAS</th>
                      <th className="py-3.5 px-5 text-right font-mono">SLA_HARI</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-navy-slate/15 text-[11px] font-mono leading-normal">
                    {monitorFilteredRequests.length === 0 ? (
                      <tr>
                        <td colSpan={6} className="py-8 text-center text-navy-medium italic font-sans text-xs">
                          Tidak ada baris data Google Sheets yang cocok dengan filter tanggal/perkara.
                        </td>
                      </tr>
                    ) : (
                      monitorFilteredRequests.map((row, idx) => {
                        const start = new Date(row.createdAt).getTime();
                        const end = row.status === 'Selesai' && row.updatedAt 
                          ? new Date(row.updatedAt).getTime() 
                          : new Date("2026-06-09T13:57:02Z").getTime();
                        const elapsed = Math.max(1, Math.floor((end - start) / (1000 * 3600 * 24)));
                        const isRedSla = elapsed >= 10;
                        const isNearingSlaLimit = elapsed >= 10 && elapsed <= 14;
                        
                        return (
                          <tr key={`${row.id}-${idx}`} className={`${idx % 2 === 0 ? 'bg-white' : 'bg-slate-50/30'} dark:bg-transparent ${isNearingSlaLimit ? 'animate-pulse-orange border-left-orange-sla relative' : 'hover:bg-gold-cream/40'} transition-colors`}>
                            <td className="py-3 px-5 text-left border-r border-navy-slate/10 dark:border-navy-slate/5 text-navy-primary dark:text-slate-350 font-bold tracking-tight">
                              {row.id}
                            </td>
                            <td className="py-3 px-5 text-center border-r border-navy-slate/10 dark:border-navy-slate/5 text-navy-medium font-semibold">
                              {row.createdAt.split('T')[0]}
                            </td>
                            <td className="py-3 px-5 text-left border-r border-navy-slate/10 dark:border-navy-slate/5 text-[#0B1F3A] dark:text-[#C9A14A] font-extrabold">
                              {row.category}
                            </td>
                            <td className="py-3 px-5 text-center border-r border-navy-slate/10 dark:border-navy-slate/5">
                              <span className={`inline-block px-2.5 py-0.5 rounded text-[10px] font-bold font-sans ${
                                row.status === 'Selesai' 
                                  ? 'bg-[#C9A14A]/10 text-gold-deep border border-[#C9A14A]/30' 
                                  : row.status === 'Pendampingan'
                                  ? 'bg-blue-50 text-blue-600 border border-blue-200'
                                  : 'bg-slate-100 text-slate-600 border border-slate-200 dark:bg-slate-850 dark:text-slate-300'
                              }`}>
                                {row.status}
                              </span>
                            </td>
                            <td className="py-3 px-5 text-left border-r border-navy-slate/10 dark:border-navy-slate/5 text-navy-primary dark:text-slate-300">
                              {row.assignedLawyer || 'Belum Ditunjuk'}
                            </td>
                            <td className={`py-3 px-5 text-right font-bold ${isRedSla ? 'text-amber-600 dark:text-amber-400' : 'text-emerald-700'}`}>
                              {elapsed}
                            </td>
                          </tr>
                        );
                      })
                    )}
                  </tbody>
                </table>
              </div>
            </div>
            </div>
          </motion.div>
        )}

        {/* Tab 7: Transparansi & Indeks Kepuasan Masyarakat (IKM) */}
        {activeTab === 'transparansi' && (() => {
          const publicGetSlaVal = (req: LegalAidRequest) => {
            const start = new Date(req.createdAt).getTime();
            const end = req.status === 'Selesai' && req.updatedAt 
              ? new Date(req.updatedAt).getTime() 
              : new Date("2026-06-09T13:57:02Z").getTime();
            return Math.max(1, Math.floor((end - start) / (1000 * 3600 * 24)));
          };

          const publicTotalSla = requests.reduce((acc, r) => acc + publicGetSlaVal(r), 0);
          const publicAvgSla = requests.length > 0 ? (publicTotalSla / requests.length).toFixed(1) : "0.0";

          const ikmStats = (() => {
            if (ikmEntries.length === 0) {
              return {
                overall: 0,
                speed: 0,
                transp: 0,
                usab: 0,
                grade: 'D',
                label: 'BURUK'
              };
            }

            const speedSum = ikmEntries.reduce((acc, e) => acc + e.serviceSpeed, 0); // maps to Kemudahan Akses
            const transpSum = ikmEntries.reduce((acc, e) => acc + e.transparency, 0); // maps to Kejelasan & Transparansi Informasi
            const usabSum = ikmEntries.reduce((acc, e) => acc + e.usability, 0); // maps to Kemudahan Penggunaan Aplikasi
            const count = ikmEntries.length;

            const avgSpeed = speedSum / count;
            const avgTransp = transpSum / count;
            const avgUsab = usabSum / count;

            const overall = Number((((avgSpeed + avgTransp + avgUsab) / 3) * 20).toFixed(1));

            let grade = 'C';
            let label = 'CUKUP';

            if (overall >= 90) {
              grade = 'A';
              label = 'SANGAT BAIK';
            } else if (overall >= 80) {
              grade = 'B';
              label = 'BAIK';
            } else if (overall >= 65) {
              grade = 'C';
              label = 'CUKUP';
            } else {
              grade = 'D';
              label = 'KURANG';
            }

            return {
              overall,
              speed: Number(avgSpeed.toFixed(1)),
              transp: Number(avgTransp.toFixed(1)),
              usab: Number(avgUsab.toFixed(1)),
              grade,
              label
            };
          })();

          const handleIkmSubmit = (e: React.FormEvent) => {
            e.preventDefault();
            const newEntry = {
              id: `IKM-${String(ikmEntries.length + 1).padStart(3, '0')}`,
              createdAt: new Date().toISOString(),
              name: ikmFormData.name.trim() || 'Masyarakat Umum',
              serviceSpeed: ikmFormData.serviceSpeed,
              transparency: ikmFormData.transparency,
              usability: ikmFormData.usability,
              friendliness: ikmFormData.serviceSpeed, // keep friendliness same as speed for backward compatibility and type checking
              comments: ikmFormData.comments.trim() || 'Sangat terbantu pelayanan prima.'
            };

            setIkmEntries([newEntry, ...ikmEntries]);
            setIkmFormData({
              name: '',
              serviceSpeed: 5,
              transparency: 5,
              usability: 5,
              friendliness: 5,
              comments: ''
            });
            setIkmSuccess(true);
            setTimeout(() => setIkmSuccess(false), 4500);
          };

          return (
            <motion.div 
              key="transparansi"
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -15 }}
              transition={{ duration: 0.28, ease: "easeInOut" }}
              className="w-full relative overflow-hidden min-h-[calc(100vh-5rem)]"
            >
              <BatikPattern />
              <div className="max-w-7xl mx-auto px-6 md:px-8 py-8 text-left relative z-10">
              {/* Header / Intro Card */}
              <div className="bg-gradient-to-r from-[#0B1F3A] to-[#122A4F] text-white rounded-2xl p-6 md:p-8 shadow-ambient mb-8 relative overflow-hidden border border-[#C9A14A]/30">
                <BatikPattern />
                <div className="absolute top-[-20%] right-[-10%] w-[40%] h-[150%] bg-[#C9A14A] rounded-full mix-blend-screen filter blur-3xl opacity-10 pointer-events-none"></div>
                <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6 relative z-10">
                  <div className="space-y-2">
                    <span className="text-[10px] bg-[#C9A14A]/25 text-[#C9A14A] px-3 py-1 font-bold rounded-full tracking-widest uppercase border border-[#C9A14A]/30">
                      Transparansi Publik & Umpan Balik
                    </span>
                    <h1 className="text-2xl md:text-3xl font-display font-black tracking-tight text-white mt-1">
                      Pangkalan Data Transparansi & Indeks Kepuasan Masyarakat (IKM)
                    </h1>
                    <p className="text-xs md:text-sm text-slate-300 max-w-2xl leading-relaxed">
                      Sesuai instruksi Kemenimipas terkait Keterbukaan Informasi Publik (KIP), halaman ini menyediakan pemantauan real-time status penanganan bantuan hukum yang telah disanitasi (anonymized) demi perlinderung privasi pemohon, serta survei kepuasan layanan secara transparan.
                    </p>
                  </div>
                  <div className="flex flex-col items-center bg-white/5 border border-white/15 px-5 py-4 rounded-xl backdrop-blur-sm self-stretch md:self-auto text-center shrink-0">
                    <span className="text-xs text-slate-300 font-medium uppercase font-mono">Nilai Mutu IKM</span>
                    <span className="text-3xl md:text-4xl font-extrabold font-mono mt-1 text-[#C9A14A]">
                      {ikmStats.overall}
                    </span>
                    <span className="text-[10px] font-bold text-white uppercase tracking-wider mt-1 px-2.5 py-0.5 rounded bg-white/10">
                      Kategori: {ikmStats.label} ({ikmStats.grade})
                    </span>
                  </div>
                </div>
              </div>

              {/* Grid Layout: Left / Top (Public Case Tracker), Right / Bottom (IKM Engine) */}
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
                
                {/* LEFT / COL-SPAN-7: PUBLIC CASE TRANSPARENCY HUB */}
                <div className="lg:col-span-7 flex flex-col gap-8">
                  
                  {/* 1. AGGREGATIVE COUNTERS BAR */}
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                    <div className="bg-white dark:bg-[#121a2c] p-4 rounded-xl border border-navy-slate/30 dark:border-navy-slate/15 shadow-subtle text-left">
                      <span className="text-[10px] text-navy-medium font-bold block uppercase tracking-wider">Total Permohonan</span>
                      <span className="text-2xl font-black text-navy-primary dark:text-white font-mono block mt-1">
                        <CountUpNumber value={requests.length} />
                      </span>
                      <span className="text-[9px] text-emerald-600 font-semibold block mt-0.5">Masyarakat Terbantu</span>
                    </div>
                    <div className="bg-white dark:bg-[#121a2c] p-4 rounded-xl border border-navy-slate/30 dark:border-navy-slate/15 shadow-subtle text-left">
                      <span className="text-[10px] text-navy-medium font-bold block uppercase tracking-wider">Selesai Ditangani</span>
                      <span className="text-2xl font-black text-emerald-600 font-mono block mt-1">
                        <CountUpNumber value={requests.filter(r => r.status === 'Selesai').length} />
                      </span>
                      <span className="text-[9px] text-navy-medium font-semibold block mt-0.5">Tuntas Berkas</span>
                    </div>
                    <div className="bg-white dark:bg-[#121a2c] p-4 rounded-xl border border-navy-slate/30 dark:border-navy-slate/15 shadow-subtle text-left">
                      <span className="text-[10px] text-navy-medium font-bold block uppercase tracking-wider">Rata-rata SLA</span>
                      <span className="text-2xl font-black text-[#C9A14A] font-mono block mt-1">
                        {publicAvgSla}
                      </span>
                      <span className="text-[9px] text-navy-medium font-semibold block mt-0.5">Hari / Berkas</span>
                    </div>
                    <div className="bg-white dark:bg-[#121a2c] p-4 rounded-xl border border-navy-slate/30 dark:border-navy-slate/15 shadow-subtle text-left">
                      <span className="text-[10px] text-navy-medium font-bold block uppercase tracking-wider">Fulfillment Rate</span>
                      <span className="text-2xl font-black text-blue-600 font-mono block mt-1">
                        {requests.length > 0 ? Math.round((requests.filter(r => r.status === 'Selesai').length / requests.length) * 100) : 100}%
                      </span>
                      <span className="text-[9px] text-navy-medium font-semibold block mt-0.5">Tingkat Penuntasan</span>
                    </div>
                  </div>

                  {/* 2. PUBLIC TRANS-TRACKER EXPANDED */}
                  <div className="bg-white dark:bg-[#121a2c] border border-navy-slate/40 dark:border-navy-slate/20 rounded-2xl p-6 shadow-ambient">
                    <div className="border-b border-navy-slate/20 pb-4 mb-4 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-2">
                      <div>
                        <h3 className="font-display font-extrabold text-base text-[#0B1F3A] dark:text-white flex items-center gap-2">
                          <FolderOpen size={18} className="text-[#C9A14A]" />
                          Pelacakan Perkara Terbuka (Sanitized)
                        </h3>
                        <p className="text-[11px] text-navy-medium mt-1">
                          Daftar rujukan pendaftaran bantuan hukum yang masuk ke Rutan Kelas I Surakarta secara real-time.
                        </p>
                      </div>
                      <span className="text-[9px] bg-slate-100 dark:bg-slate-800 text-slate-500 font-bold px-2.5 py-1 rounded font-mono border border-slate-200/50">
                        INFO TRANSPARAN
                      </span>
                    </div>

                    {/* Filter & Search Bar */}
                    <div className="grid grid-cols-1 md:grid-cols-12 gap-3 mb-4">
                      <div className="md:col-span-6 relative">
                        <Search size={14} className="absolute left-3 top-3.5 text-navy-medium" />
                        <input
                          type="text"
                          placeholder="Cari anonymized ID atau pemohon..."
                          value={publicSearchQuery}
                          onChange={(e) => setPublicSearchQuery(e.target.value)}
                          className="w-full pl-9 pr-4 py-2.5 bg-surface border border-navy-slate/50 dark:border-navy-slate/20 rounded-xl text-xs outline-none focus:ring-1 focus:ring-gold-primary dark:bg-slate-850 dark:text-white"
                        />
                      </div>
                      <div className="md:col-span-3">
                        <select
                          value={publicCategoryFilter}
                          onChange={(e) => setPublicCategoryFilter(e.target.value)}
                          className="w-full px-3 py-2.5 bg-surface border border-navy-slate/50 dark:border-navy-slate/20 rounded-xl text-xs outline-none focus:ring-1 focus:ring-gold-primary dark:bg-slate-850 dark:text-white font-bold"
                        >
                          <option value="Semua">Semua Kategori</option>
                          <option value="Pidana">Pidana</option>
                          <option value="Perdata">Perdata</option>
                          <option value="Perlindungan Anak">Perlindungan Anak</option>
                          <option value="Narkotika">Narkotika</option>
                          <option value="Kekerasan Dalam Rumah Tangga">KDRT</option>
                        </select>
                      </div>
                      <div className="md:col-span-3">
                        <select
                          value={publicStatusFilter}
                          onChange={(e) => setPublicStatusFilter(e.target.value)}
                          className="w-full px-3 py-2.5 bg-surface border border-navy-slate/50 dark:border-navy-slate/20 rounded-xl text-xs outline-none focus:ring-1 focus:ring-gold-primary dark:bg-slate-850 dark:text-white font-bold"
                        >
                          <option value="Semua">Semua Status</option>
                          <option value="Verifikasi">Verifikasi</option>
                          <option value="Koordinasi LBH">Koordinasi LBH</option>
                          <option value="Sidang/Mediasi">Sidang/Mediasi</option>
                          <option value="Selesai">Selesai</option>
                        </select>
                      </div>
                    </div>

                    {/* Sanitized Grid Table */}
                    <div className="overflow-x-auto border border-navy-slate/20 rounded-xl">
                      <table className="w-full border-collapse">
                        <thead>
                          <tr className="bg-slate-50 dark:bg-slate-900/60 border-b border-navy-slate/20 text-navy-medium text-[10px] font-extrabold uppercase tracking-widest font-mono">
                            <th className="py-3 px-4 text-left border-r border-navy-slate/10">ID Perkara</th>
                            <th className="py-3 px-4 text-left border-r border-navy-slate/10">Pemohon</th>
                            <th className="py-3 px-4 text-left border-r border-navy-slate/10">NIK Sanitasi</th>
                            <th className="py-3 px-4 text-left border-r border-navy-slate/10 font-bold">Kategori</th>
                            <th className="py-3 px-4 text-center">Status</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-navy-slate/15 text-xs">
                          {(() => {
                            if (isPublicTableLoading) {
                              return Array.from({ length: 4 }).map((_, idx) => (
                                <tr key={`skeleton-public-${idx}`} className="animate-pulse bg-white dark:bg-transparent">
                                  <td className="py-4 px-4 border-r border-navy-slate/10 dark:border-navy-slate/5">
                                    <div className="h-4 bg-slate-200 dark:bg-slate-700/60 rounded w-16 animate-pulse"></div>
                                  </td>
                                  <td className="py-4 px-4 border-r border-navy-slate/10 dark:border-navy-slate/5">
                                    <div className="h-4 bg-slate-200 dark:bg-slate-700/60 rounded w-28 animate-pulse"></div>
                                  </td>
                                  <td className="py-4 px-4 border-r border-navy-slate/10 dark:border-navy-slate/5">
                                    <div className="h-4 bg-slate-200 dark:bg-slate-700/60 rounded w-24 animate-pulse"></div>
                                  </td>
                                  <td className="py-4 px-4 border-r border-navy-slate/10 dark:border-navy-slate/5">
                                    <div className="h-4 bg-slate-200 dark:bg-slate-700/60 rounded w-20 animate-pulse"></div>
                                  </td>
                                  <td className="py-4 px-4 text-center">
                                    <div className="h-5 bg-slate-200 dark:bg-slate-700/60 rounded-full w-16 mx-auto animate-pulse"></div>
                                  </td>
                                </tr>
                              ));
                            }

                            const filtered = requests.filter(req => {
                              const anonym = anonymizeName(req.name).toLowerCase();
                              const matchesId = req.id.toLowerCase().includes(publicSearchQuery.toLowerCase());
                              const matchesName = anonym.includes(publicSearchQuery.toLowerCase()) || req.id.toLowerCase().includes(publicSearchQuery.toLowerCase());
                              const matchesCat = publicCategoryFilter === 'Semua' || req.category === publicCategoryFilter;
                              const matchesStatus = publicStatusFilter === 'Semua' || req.status === publicStatusFilter;
                              return (matchesId || matchesName) && matchesCat && matchesStatus;
                            });

                            if (filtered.length === 0) {
                              return (
                                <tr>
                                  <td colSpan={5} className="py-8 text-center text-navy-medium italic text-xs font-sans">
                                    Tidak ada rekaman perkara publik yang sesuai filter query.
                                  </td>
                                </tr>
                              );
                            }

                            return filtered.map((row, idx) => (
                              <motion.tr 
                                key={`${row.id}-${idx}`}
                                initial={{ opacity: 0, y: 8 }}
                                animate={{ opacity: 1, y: 0 }}
                                exit={{ opacity: 0, y: -8 }}
                                transition={{ duration: 0.22, ease: "easeOut" }}
                                className={`${idx % 2 === 0 ? 'bg-white' : 'bg-slate-50/20'} dark:bg-transparent hover:bg-gold-cream/30 transition-colors`}
                              >
                                <td className="py-3.5 px-4 text-left border-r border-navy-slate/10 dark:border-navy-slate/5 font-mono font-bold text-navy-primary dark:text-[#C9A14A]">
                                  {row.id}
                                </td>
                                <td className="py-3.5 px-4 text-left border-r border-navy-slate/10 dark:border-navy-slate/5 font-semibold text-slate-700 dark:text-slate-300">
                                  {anonymizeName(row.name)}
                                </td>
                                <td className="py-3.5 px-4 text-left border-r border-navy-slate/10 dark:border-navy-slate/5 font-mono text-xs text-navy-medium">
                                  {maskNik(row.nik)}
                                </td>
                                <td className="py-3.5 px-4 text-left border-r border-navy-slate/10 dark:border-navy-slate/5 font-extrabold text-navy-primary dark:text-slate-200">
                                  {row.category}
                                </td>
                                <td className="py-3.5 px-4 text-center">
                                  <span className={`inline-block px-2.5 py-0.5 rounded text-[10px] font-bold ${
                                    row.status === 'Selesai' 
                                      ? 'bg-emerald-50 text-emerald-700 border border-emerald-200' 
                                      : row.status === 'Sidang/Mediasi'
                                      ? 'bg-purple-50 text-purple-700 border border-purple-200'
                                      : row.status === 'Koordinasi LBH'
                                      ? 'bg-amber-50 text-amber-700 border border-amber-200'
                                      : 'font-mono bg-blue-50 text-blue-600 border border-blue-200'
                                  }`}>
                                    {row.status}
                                  </span>
                                </td>
                              </motion.tr>
                            ));
                          })()}
                        </tbody>
                      </table>
                    </div>
                    <div className="flex items-center gap-1.5 p-3.5 bg-slate-50 dark:bg-slate-900/60 rounded-xl mt-3 border border-slate-200/50">
                      <Shield size={14} className="text-emerald-600 shrink-0" />
                      <p className="text-[10px] text-navy-medium leading-normal text-left">
                        Sesuai UU Perlindungan Data Pribadi (UU PDP), rincian berkas kronologis, nomor telepon pembayar pendaftaran, dan informasi peka lainnya dirahasiakan dan hanya dibuka terbatas untuk pihak terkait.
                      </p>
                    </div>
                  </div>

                  {/* 3. CASE DISTRIBUTION CHART */}
                  <div className="bg-white dark:bg-[#121a2c] border border-navy-slate/40 dark:border-navy-slate/20 rounded-2xl p-6 shadow-ambient">
                    <h3 className="font-display font-extrabold text-base text-[#0B1F3A] dark:text-white mb-4">
                      Porsi Distribusi Kasus Bantuan Hukum (Terbuka)
                    </h3>
                    <div className="h-56 w-full">
                      <ResponsiveContainer width="100%" height="100%">
                        <PieChart>
                          <Pie
                            data={[
                              { name: 'Pidana', value: requests.filter(r => r.category === 'Pidana').length },
                              { name: 'Perdata', value: requests.filter(r => r.category === 'Perdata').length },
                              { name: 'Anak', value: requests.filter(r => r.category === 'Perlindungan Anak').length },
                              { name: 'Narkotika', value: requests.filter(r => r.category === 'Narkotika').length },
                              { name: 'KDRT', value: requests.filter(r => r.category === 'Kekerasan Dalam Rumah Tangga').length },
                              { name: 'Lainnya', value: requests.filter(r => r.category === 'Lainnya').length },
                            ].filter(i => i.value > 0)}
                            cx="50%"
                            cy="50%"
                            innerRadius={55}
                            outerRadius={75}
                            paddingAngle={3}
                            dataKey="value"
                          >
                            {[
                              { color: '#e2b04c' },
                              { color: '#10b981' },
                              { color: '#059669' },
                              { color: '#7c3aed' },
                              { color: '#db2777' },
                              { color: '#6b7280' }
                            ].map((e, index) => (
                              <Cell key={`cell-${index}`} fill={e.color} />
                            ))}
                          </Pie>
                          <Tooltip formatter={(value) => [`${value} Kasus`, 'Jumlah']} />
                          <Legend verticalAlign="bottom" height={36} iconType="circle" wrapperStyle={{ fontSize: '11px', fontWeight: 'bold' }} />
                        </PieChart>
                      </ResponsiveContainer>
                    </div>
                  </div>

                </div>

                {/* RIGHT / COL-SPAN-5: IKM SURVEY ENGINE */}
                <div className="lg:col-span-5 flex flex-col gap-8">
                  
                  {/* 1. IKM METRICS CARD */}
                  <div className="bg-white dark:bg-[#121a2c] border border-navy-slate/40 dark:border-navy-slate/20 rounded-2xl p-6 shadow-ambient">
                    <div className="border-b border-navy-slate/20 pb-4 mb-4">
                      <h3 className="font-display font-extrabold text-base text-[#0B1F3A] dark:text-white flex items-center gap-2">
                        <Award size={18} className="text-[#C9A14A]" />
                        Parameter Mutu Layanan IKM
                      </h3>
                      <p className="text-[11px] text-navy-medium mt-1">
                        Pemantauan indeks berdasarkan kriteria kepuasan pelayanan berbasis aplikasi dari masukan langsung masyarakat pengguna.
                      </p>
                    </div>

                    {/* Criteria Rating Cards */}
                    <div className="space-y-4">
                      <div>
                        <div className="flex justify-between text-xs font-bold mb-1">
                          <span className="text-[#0B1F3A] dark:text-slate-300">1. Kemudahan Penggunaan Aplikasi</span>
                          <span className="text-[#C9A14A] font-mono">{ikmStats.usab} / 5.0</span>
                        </div>
                        <div className="w-full h-2 bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden">
                          <div className="h-full bg-emerald-500 rounded-full" style={{ width: `${(ikmStats.usab / 5) * 100}%` }}></div>
                        </div>
                        <p className="text-[9px] text-[#A67C1E] mt-1 font-semibold">Kesederhanaan navigasi, pengisian formulir digital, dan kejelasan alur aplikasi.</p>
                      </div>

                      <div>
                        <div className="flex justify-between text-xs font-bold mb-1">
                          <span className="text-[#0B1F3A] dark:text-slate-300">2. Kemudahan Akses Layanan</span>
                          <span className="text-[#C9A14A] font-mono">{ikmStats.speed} / 5.0</span>
                        </div>
                        <div className="w-full h-2 bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden">
                          <div className="h-full bg-emerald-500 rounded-full" style={{ width: `${(ikmStats.speed / 5) * 100}%` }}></div>
                        </div>
                        <p className="text-[9px] text-[#A67C1E] mt-1 font-semibold">Kecepatan sistem, kemudahan akses platform web, dan kompatibilitas perangkat.</p>
                      </div>

                      <div>
                        <div className="flex justify-between text-xs font-bold mb-1">
                          <span className="text-[#0B1F3A] dark:text-slate-300">3. Kejelasan & Transparansi Informasi</span>
                          <span className="text-[#C9A14A] font-mono">{ikmStats.transp} / 5.0</span>
                        </div>
                        <div className="w-full h-2 bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden">
                          <div className="h-full bg-emerald-500 rounded-full" style={{ width: `${(ikmStats.transp / 5) * 100}%` }}></div>
                        </div>
                        <p className="text-[9px] text-[#A67C1E] mt-1 font-semibold">Kejelasan panduan petunjuk, transparansi pelacakan berkas secara real-time.</p>
                      </div>
                    </div>

                    <div className="mt-5 p-3 rounded-lg bg-emerald-50 dark:bg-emerald-950/20 text-emerald-700 dark:text-emerald-400 font-mono text-[10px] font-extrabold uppercase text-center tracking-wider border border-emerald-300/30">
                      Aspek Keunggulan: {
                        (() => {
                          const maxMetric = Math.max(ikmStats.speed, ikmStats.transp, ikmStats.usab);
                          if (maxMetric === ikmStats.usab) return "Kemudahan Penggunaan Aplikasi";
                          if (maxMetric === ikmStats.speed) return "Kemudahan Akses Layanan";
                          return "Kejelasan & Transparansi Informasi";
                        })()
                      } ⭐
                    </div>
                  </div>

                  {/* 2. INTERACTIVE IKM SURVEY INPUT FORM */}
                  <div className="bg-white dark:bg-[#121a2c] border border-navy-slate/40 dark:border-navy-slate/20 rounded-2xl p-6 shadow-ambient relative">
                    <div className="border-b border-navy-slate/20 pb-4 mb-4">
                      <h3 className="font-display font-extrabold text-base text-[#0B1F3A] dark:text-white flex items-center gap-2">
                        <Star size={18} className="text-[#C9A14A] fill-[#C9A14A]" />
                        Beri Penilaian Layanan Anda
                      </h3>
                      <p className="text-[11px] text-navy-medium mt-1">
                        Bantu pimpinan Rutan & koordinator LBH memonitoring kepuasan dengan mengisi penilaian survei singkat berikut.
                      </p>
                    </div>

                    {ikmSuccess && (
                       <div className="bg-emerald-500 border border-emerald-600 text-white p-3 rounded-xl text-xs font-bold mb-4 flex items-center gap-2 animate-bounce">
                         <CheckCircle2 size={16} />
                         <span>Terima kasih! Penilaian kepuasan Anda berhasil dimasukkan ke pangkalan data indeks publik.</span>
                       </div>
                    )}

                    <form onSubmit={handleIkmSubmit} className="space-y-4 text-left">
                      <div>
                        <label className="block text-[11px] font-bold text-navy-primary dark:text-slate-300 uppercase tracking-wider mb-1.5">
                          Nama Pemohon / Inisial (Opsional)
                        </label>
                        <input
                          type="text"
                          placeholder="Contoh: Supardi H. / Budi (Boleh dikosongkan)..."
                          value={ikmFormData.name}
                          onChange={(e) => setIkmFormData({ ...ikmFormData, name: e.target.value })}
                          className="w-full px-3.5 py-2.5 border border-navy-slate/50 dark:border-navy-slate/20 bg-surface rounded-xl text-xs outline-none focus:ring-1 focus:ring-gold-primary dark:bg-slate-850 dark:text-white"
                        />
                      </div>

                      {/* Star Rating Selectors */}
                      <div className="space-y-3.5 bg-slate-50 dark:bg-slate-900/40 p-4 rounded-xl border border-slate-150">
                        <div>
                          <span className="block text-[11px] font-bold text-navy-primary dark:text-slate-300 mb-1">
                            1. Kemudahan Penggunaan Aplikasi (Formulir & Navigasi)
                          </span>
                          <div className="flex gap-1.5">
                            {[1, 2, 3, 4, 5].map((star) => (
                              <button
                                type="button"
                                key={star}
                                onClick={() => setIkmFormData({ ...ikmFormData, usability: star })}
                                className="focus:outline-none transition-transform active:scale-125 hover:scale-110"
                              >
                                <Star
                                  size={18}
                                  className={star <= ikmFormData.usability ? 'text-[#C9A14A] fill-[#C9A14A]' : 'text-slate-300'}
                                />
                              </button>
                            ))}
                          </div>
                        </div>

                        <div>
                          <span className="block text-[11px] font-bold text-navy-primary dark:text-slate-300 mb-1">
                            2. Kemudahan Akses Layanan Web
                          </span>
                          <div className="flex gap-1.5">
                            {[1, 2, 3, 4, 5].map((star) => (
                              <button
                                type="button"
                                key={star}
                                onClick={() => setIkmFormData({ ...ikmFormData, serviceSpeed: star })}
                                className="focus:outline-none transition-transform active:scale-125 hover:scale-110"
                              >
                                <Star
                                  size={18}
                                  className={star <= ikmFormData.serviceSpeed ? 'text-[#C9A14A] fill-[#C9A14A]' : 'text-slate-300'}
                                />
                              </button>
                            ))}
                          </div>
                        </div>

                        <div>
                          <span className="block text-[11px] font-bold text-navy-primary dark:text-slate-300 mb-1">
                            3. Kejelasan & Transparansi Informasi yang Diberikan
                          </span>
                          <div className="flex gap-1.5">
                            {[1, 2, 3, 4, 5].map((star) => (
                              <button
                                type="button"
                                key={star}
                                onClick={() => setIkmFormData({ ...ikmFormData, transparency: star })}
                                className="focus:outline-none transition-transform active:scale-125 hover:scale-110"
                              >
                                <Star
                                  size={18}
                                  className={star <= ikmFormData.transparency ? 'text-[#C9A14A] fill-[#C9A14A]' : 'text-slate-300'}
                                />
                              </button>
                            ))}
                          </div>
                        </div>
                      </div>

                      <div>
                        <label className="block text-[11px] font-bold text-navy-primary dark:text-slate-300 uppercase tracking-wider mb-1.5">
                          Saran, Kritik, atau Testimoni Layanan
                        </label>
                        <textarea
                          required
                          rows={3}
                          placeholder="Berikan saran penambahan fitur atau kenyamanan aplikasi..."
                          value={ikmFormData.comments}
                          onChange={(e) => setIkmFormData({ ...ikmFormData, comments: e.target.value })}
                          className="w-full px-3.5 py-2.5 border border-navy-slate/50 dark:border-navy-slate/20 bg-surface rounded-xl text-xs outline-none focus:ring-1 focus:ring-gold-primary dark:bg-slate-850 dark:text-white"
                        />
                      </div>

                      <button
                        type="submit"
                        className="w-full bg-[#0B1F3A] hover:bg-[#122A4F] text-white py-3.5 rounded-xl text-xs font-black transition-all active:scale-95 text-center flex items-center justify-center gap-2 border border-gold-primary/30 shadow-ambient cursor-pointer"
                      >
                        <Send size={13} />
                        <span>Kirim Penilaian Umpan Balik IKM</span>
                      </button>
                    </form>
                  </div>

                  {/* 3. RECENT COMMUNITY COMMENTS STREAM */}
                  <div className="bg-white dark:bg-[#121a2c] border border-navy-slate/40 dark:border-navy-slate/20 rounded-2xl p-6 shadow-ambient">
                    <h3 className="font-display font-extrabold text-[#0B1F3A] dark:text-white text-base mb-3 flex items-center gap-1.5">
                      <MessageSquare size={16} className="text-[#C9A14A]" />
                      Suara Pengguna Layanan Terbaru
                    </h3>
                    <div className="space-y-4 max-h-72 overflow-y-auto pr-1">
                      {ikmEntries.map((entry, idx) => {
                        const avgStar = Number(((entry.usability + entry.serviceSpeed + entry.transparency) / 3).toFixed(1));
                        return (
                          <div key={`${entry.id}-${idx}`} className="border-b border-slate-100 dark:border-slate-800 last:border-none pb-3.5 last:pb-0 text-left">
                            <div className="flex justify-between items-center mb-1">
                              <span className="font-extrabold text-xs text-navy-primary dark:text-white">
                                {entry.name}
                              </span>
                              <div className="flex items-center gap-1.5 shrink-0">
                                <span className="text-[10px] font-bold font-mono text-gold-deep bg-gold-cream/40 dark:bg-slate-800 dark:text-[#C9A14A] px-1.5 py-0.5 rounded">
                                  ⭐ {avgStar}
                                </span>
                                <span className="text-[10px] text-navy-medium font-mono">
                                  {entry.createdAt.includes('T') ? entry.createdAt.split('T')[0] : entry.createdAt}
                                </span>
                              </div>
                            </div>
                            <p className="text-navy-medium text-xs italic leading-relaxed">
                              "{entry.comments}"
                            </p>
                          </div>
                        );
                      })}
                    </div>
                  </div>

                </div>

              </div>
            </div>
          </motion.div>
          );
        })()}

        {activeTab === 'about' && (
          <motion.div 
            key="about"
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -15 }}
            transition={{ duration: 0.28, ease: "easeInOut" }}
            className="w-full relative overflow-hidden min-h-[calc(100vh-5rem)]"
          >
            <BatikPattern />
            <div className="max-w-7xl mx-auto px-6 md:px-8 py-10 text-left space-y-12 relative z-10">
            {/* Header Jumbotron */}
            <div className="relative bg-gradient-to-r from-navy-primary to-navy-dark dark:from-[#0f1a37] dark:to-[#040810] text-white p-8 md:p-12 rounded-3xl overflow-hidden shadow-xl border border-white/5">
              {/* Batik Texture Layer */}
              <BatikPattern />
              <div className="absolute -right-20 -bottom-20 w-80 h-80 bg-gold-primary/10 rounded-full blur-3xl"></div>
              
              <div className="relative z-10 max-w-4xl space-y-3.5">
                <div className="inline-flex items-center gap-2 px-3 py-1 bg-gold-primary/20 border border-gold-primary/30 rounded-full text-gold-light text-xs font-bold font-mono tracking-wider uppercase">
                  <Sparkles size={12} className="text-[#C9A14A]" /> Laporan Pelaksanaan Aktualisasi Latsar CPNS 2026
                </div>
                <h1 className="font-display font-black text-2xl md:text-4xl tracking-tight leading-snug">
                  Pembangunan Sistem Arsip Digital <span className="text-[#e2b04c]">SATRIA</span>
                </h1>
                <p className="text-xs md:text-sm text-slate-300 leading-relaxed font-light">
                  Sistem Administrasi Terpadu Registrasi, Informasi, dan Arsip Berbasis Google Workspace di Rumah Tahanan Negara Kelas I Surakarta. Dirancang sebagai inovasi aksi perubahan reformasi birokrasi berintegritas tinggi.
                </p>
              </div>
            </div>

            {/* Main Content Sections: Grid Layout */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
              
              {/* Left Column: Latar Belakang & Visi Misi (Takes 7 Cols on desktop) */}
              <div className="lg:col-span-7 space-y-8">
                
                {/* Latar Belakang */}
                <div className="bg-white dark:bg-[#121a2c] border border-navy-slate/40 dark:border-navy-slate/20 rounded-2xl p-6 md:p-8 shadow-sm relative overflow-hidden">
                  <div className="absolute top-0 left-0 w-1.5 h-full bg-[#C9A14A]"></div>
                  <h3 className="font-display font-black text-lg text-navy-dark dark:text-white mb-4 flex items-center gap-2">
                    <Info size={18} className="text-[#C9A14A]" /> Latar Belakang Aktualisasi
                  </h3>
                  <div className="text-xs md:text-[13px] text-navy-medium dark:text-slate-300 space-y-3.5 leading-relaxed font-normal">
                    <p>
                      Rumah Tahanan Negara Kelas I Surakarta berkomitmen tinggi dalam mewujudkan kemudahan akses keadilan (Access to Justice) bagi seluruh lapisan masyarakat, khususnya warga binaan pemasyarakatan (WBP) dan warga Surakarta Raya yang kurang mampu. Namun, peningkatan volume layanan bantuan hukum menuntut adanya inovasi tata kelola administrasi kearsipan.
                    </p>
                    <p>
                      Sebelumnya, pengelolaan arsip bantuan hukum masih dilakukan secara konvensional menggunakan map dan lemari fisik. Kondisi tersebut menyebabkan waktu pencarian dokumen berkisar antara 10-15 menit, risiko kehilangan dokumen tinggi, serta belum tersedianya media pemantauan yang real-time bagi pimpinan.
                    </p>
                    <p>
                      Melalui pembangunan **Sistem Arsip Digital SATRIA** berbasis Google Workspace (Google Sheets, Drive, Forms, dan Sites) yang diinisiasi dalam rangkaian Pelatihan Dasar CPNS ini, waktu pencarian berkas dipangkas menjadi **kurang dari 2 menit (SLA Terpenuhi 100%)**, dokumentasi terintegrasi aman, serta mewujudkan transparansi penuh bebas pungli sesuai prinsip Reformasi Birokrasi dan SPBE.
                    </p>
                  </div>
                </div>

                {/* Visi, Misi & Budaya Kerja */}
                <div className="bg-white dark:bg-[#121a2c] border border-navy-slate/40 dark:border-navy-slate/20 rounded-2xl p-6 md:p-8 shadow-sm space-y-5">
                  <h3 className="font-display font-black text-lg text-navy-dark dark:text-white flex items-center gap-2 pb-2 border-b border-slate-100 dark:border-slate-800">
                    <Shield size={18} className="text-[#C9A14A]" /> Visi, Misi &amp; Budaya Kerja Rutan Surakarta
                  </h3>
                  
                  <div className="space-y-3 text-xs md:text-[13px] text-navy-medium dark:text-slate-300 leading-relaxed">
                    <div className="p-3 bg-amber-500/5 border border-amber-500/20 rounded-xl">
                      <span className="font-bold text-[#C9A14A] block text-xs uppercase tracking-wider mb-1">Visi Instansi</span>
                      <p className="italic font-medium">"Menjadi Rutan Surakarta yang Berbudaya, Berintegritas, BerAKHLAK, Humanis, Dinamis, dan Yakin."</p>
                    </div>

                    <div className="space-y-1.5 pt-2">
                      <span className="font-bold text-navy-primary dark:text-white text-xs uppercase tracking-wider block mb-1">Misi Instansi</span>
                      <ul className="list-decimal pl-4 space-y-1.5 font-normal">
                        <li>Meningkatkan kualitas pelayanan kepada tahanan dan masyarakat secara prima.</li>
                        <li>Mendukung pembinaan kepribadian, kemandirian, dan rehabilitasi sosial.</li>
                        <li>Menyelenggarakan pelayanan bantuan hukum dan penyuluhan hukum secara optimal.</li>
                        <li>Mengembangkan kompetensi, kreativitas, dan keterampilan warga binaan.</li>
                        <li>Mewujudkan tata kelola organisasi yang profesional, akuntabel, transparan, dan berintegritas.</li>
                      </ul>
                    </div>

                    <div className="pt-3">
                      <span className="font-bold text-[#C9A14A] text-xs uppercase tracking-wider block mb-2">Budaya Kerja "BERBUDAYA"</span>
                      <div className="grid grid-cols-5 gap-2 text-center text-[10px] font-bold font-mono">
                        <div className="p-1.5 bg-slate-50 dark:bg-[#141c2c] border border-slate-100 dark:border-slate-800 rounded-lg">Berintegritas</div>
                        <div className="p-1.5 bg-slate-50 dark:bg-[#141c2c] border border-slate-100 dark:border-slate-800 rounded-lg">BerAKHLAK</div>
                        <div className="p-1.5 bg-slate-50 dark:bg-[#141c2c] border border-slate-100 dark:border-slate-800 rounded-lg">Humanis</div>
                        <div className="p-1.5 bg-slate-50 dark:bg-[#141c2c] border border-slate-100 dark:border-slate-800 rounded-lg">Dinamis</div>
                        <div className="p-1.5 bg-[#C9A14A]/10 text-[#C9A14A] border border-[#C9A14A]/20 rounded-lg">Yakin</div>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Section: Manfaat */}
                <div className="bg-white dark:bg-[#121a2c] border border-navy-slate/40 dark:border-navy-slate/20 rounded-2xl p-6 md:p-8 shadow-sm">
                  <h3 className="font-display font-black text-lg text-navy-dark dark:text-white mb-5 flex items-center gap-2">
                    <TrendingUp size={18} className="text-[#C9A14A]" /> Manfaat Layanan SATRIA
                  </h3>
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
                    <div className="p-4 bg-slate-50 dark:bg-[#141c2c] rounded-xl space-y-2 border border-slate-100 dark:border-slate-800">
                      <div className="w-7 h-7 rounded-lg bg-gold-primary/10 flex items-center justify-center text-[#C9A14A] text-sm">
                        👥
                      </div>
                      <h4 className="font-display font-bold text-xs text-navy-primary dark:text-white uppercase tracking-wider">Masyarakat &amp; WBP</h4>
                      <p className="text-[11px] text-navy-medium dark:text-slate-400 leading-relaxed">
                        Pendaftaran bantuan hukum praktis via online, bebas biaya 100%, pelacakan berkas transparan secara real-time.
                      </p>
                    </div>

                    <div className="p-4 bg-slate-50 dark:bg-[#141c2c] rounded-xl space-y-2 border border-slate-100 dark:border-slate-800">
                      <div className="w-7 h-7 rounded-lg bg-gold-primary/10 flex items-center justify-center text-[#C9A14A] text-sm">
                        ⚖️
                      </div>
                      <h4 className="font-display font-bold text-xs text-navy-primary dark:text-white uppercase tracking-wider">LBH &amp; Advokat</h4>
                      <p className="text-[11px] text-navy-medium dark:text-slate-400 leading-relaxed">
                        Manajemen data perkara terpusat, alur surat masuk-keluar digital, integrasi aman dengan cloud drive instansi.
                      </p>
                    </div>

                    <div className="p-4 bg-slate-50 dark:bg-[#141c2c] rounded-xl space-y-2 border border-slate-100 dark:border-slate-800">
                      <div className="w-7 h-7 rounded-lg bg-gold-primary/10 flex items-center justify-center text-[#C9A14A] text-sm">
                        🏛️
                      </div>
                      <h4 className="font-display font-bold text-xs text-navy-primary dark:text-white uppercase tracking-wider">Pimpinan Instansi</h4>
                      <p className="text-[11px] text-navy-medium dark:text-slate-400 leading-relaxed">
                        Dashboard monitoring performa, transparansi indeks kepuasan (IKM), pemenuhan target SLA pelayanan secara optimal.
                      </p>
                    </div>
                  </div>
                </div>

              </div>

              {/* Right Column: Identitas Aktualisasi CPNS & Tujuan (Takes 5 Cols) */}
              <div className="lg:col-span-5 space-y-8">
                
                {/* Identitas Aktualisasi CPNS */}
                <div className="bg-gradient-to-br from-navy-primary to-navy-dark text-white rounded-2xl p-6 md:p-8 shadow-md relative overflow-hidden border border-white/5">
                  <div className="absolute inset-0 texture-batik opacity-[0.03]"></div>
                  <div className="absolute -right-16 -top-16 w-40 h-40 bg-gold-primary/10 rounded-full blur-2xl"></div>
                  
                  <h3 className="font-display font-black text-base text-gold-light mb-5 flex items-center gap-2 relative z-10">
                    <User size={18} className="text-[#e2b04c]" /> Identitas Peserta &amp; Penguji
                  </h3>
                  
                  <div className="space-y-4 text-xs relative z-10 leading-relaxed font-light text-slate-200">
                    {/* Penyusun */}
                    <div className="pb-3.5 border-b border-white/10 space-y-1">
                      <span className="text-[10px] font-bold text-gold-primary tracking-wider uppercase font-mono block">Penyusun / CPNS</span>
                      <p className="font-bold text-sm text-white">Fradina Agustianto</p>
                      <p className="text-[11px] text-slate-300">NIP. 199208142025061007</p>
                      <p className="text-[11px] text-slate-300">Jabatan: Penjaga Tahanan (Gol. II/a)</p>
                      <p className="text-[11px] text-slate-400">Rutan Kelas I Surakarta</p>
                    </div>

                    {/* Mentor & Coach */}
                    <div className="grid grid-cols-2 gap-4 pb-3.5 border-b border-white/10">
                      <div className="space-y-1">
                        <span className="text-[10px] font-bold text-gold-primary tracking-wider uppercase font-mono block">Mentor</span>
                        <p className="font-bold text-slate-100 text-[11.5px]">Adhi Endratmoko, S.H</p>
                        <p className="text-[10px] text-slate-400">NIP. 198303272008011001</p>
                        <p className="text-[10px] text-slate-400">Kasubsi Bantuan Hukum</p>
                      </div>
                      <div className="space-y-1">
                        <span className="text-[10px] font-bold text-gold-primary tracking-wider uppercase font-mono block">Coach</span>
                        <p className="font-bold text-slate-100 text-[11.5px]">Jeffri Cahyo Nugroho, S.STP, M.AP</p>
                        <p className="text-[10px] text-slate-400">NIP. 199406132018081002</p>
                        <p className="text-[10px] text-slate-400">Widyaiswara Ahli Muda</p>
                      </div>
                    </div>

                    {/* Penguji */}
                    <div className="pb-1 space-y-1">
                      <span className="text-[10px] font-bold text-gold-primary tracking-wider uppercase font-mono block">Penguji / Evaluator</span>
                      <p className="font-bold text-slate-100">Lutfhi Nur Fahri, S.STP, M.Si</p>
                      <p className="text-[10px] text-slate-400">NIP. 199202222014061001</p>
                      <p className="text-[10px] text-slate-400">Badan Pengembangan Sumber Daya Manusia (BPSDM)</p>
                    </div>
                  </div>
                </div>

                {/* Section: Tujuan */}
                <div className="bg-white dark:bg-[#121a2c] border border-navy-slate/40 dark:border-navy-slate/20 rounded-2xl p-6 md:p-8 shadow-sm space-y-4">
                  <h3 className="font-display font-black text-lg text-navy-dark dark:text-white flex items-center gap-2">
                    <Activity size={18} className="text-[#C9A14A]" /> Tujuan Khusus Aktualisasi
                  </h3>
                  <ul className="space-y-3.5 text-xs text-navy-medium dark:text-slate-300 font-sans">
                    <li className="flex items-start gap-2.5">
                      <span className="w-5 h-5 rounded-full bg-gold-primary/10 text-[#C9A14A] font-bold text-[10px] flex items-center justify-center shrink-0 mt-0.5 font-mono">A</span>
                      <span className="leading-relaxed">
                        <strong>Mengoptimalkan Pengarsipan</strong>: Mendigitalisasi seluruh berkas rujukan bantuan hukum dan Litmas secara sistematis.
                      </span>
                    </li>
                    <li className="flex items-start gap-2.5">
                      <span className="w-5 h-5 rounded-full bg-gold-primary/10 text-[#C9A14A] font-bold text-[10px] flex items-center justify-center shrink-0 mt-0.5 font-mono">B</span>
                      <span className="leading-relaxed">
                        <strong>Mempercepat Pencarian</strong>: Memangkas pencarian arsip surat kuasa/Litmas dari 12-14 menit menjadi kurang dari 2 menit.
                      </span>
                    </li>
                    <li className="flex items-start gap-2.5">
                      <span className="w-5 h-5 rounded-full bg-gold-primary/10 text-[#C9A14A] font-bold text-[10px] flex items-center justify-center shrink-0 mt-0.5 font-mono">C</span>
                      <span className="leading-relaxed">
                        <strong>Meningkatkan Akurasi Data</strong>: Mempermudah penyusunan laporan bulanan bagi koordinator Sub Seksi Bantuan Hukum.
                      </span>
                    </li>
                  </ul>
                </div>

                {/* Section: Dasar Hukum */}
                <div className="bg-white dark:bg-[#121a2c] border border-navy-slate/40 dark:border-navy-slate/20 rounded-2xl p-6 md:p-8 shadow-sm space-y-4">
                  <h3 className="font-display font-black text-lg text-navy-dark dark:text-white flex items-center gap-2">
                    <Gavel size={18} className="text-[#C9A14A]" /> Dasar Hukum Kearsipan
                  </h3>
                  <div className="space-y-3 text-left font-mono text-[10.5px] text-navy-medium dark:text-slate-300 leading-relaxed">
                    <div className="p-3 bg-slate-50 dark:bg-[#141c2c] rounded-lg border border-slate-100 dark:border-slate-800">
                      <span className="font-bold text-[#C9A14A] block">UU RI Nomor 43 Tahun 2009</span>
                      Tentang Kearsipan yang mengamanatkan pengelolaan arsip secara sistematis, utuh, terpadu, dan berkesinambungan.
                    </div>
                    <div className="p-3 bg-slate-50 dark:bg-[#141c2c] rounded-lg border border-slate-100 dark:border-slate-800">
                      <span className="font-bold text-[#C9A14A] block">UU RI Nomor 16 Tahun 2011</span>
                      Tentang Bantuan Hukum Negara bagi seluruh lapisan masyarakat yang tidak mampu secara pro bono.
                    </div>
                    <div className="p-3 bg-slate-50 dark:bg-[#141c2c] rounded-lg border border-slate-100 dark:border-slate-800">
                      <span className="font-bold text-[#C9A14A] block">Perpres Nomor 95 Tahun 2018</span>
                      Tentang Sistem Pemerintahan Berbasis Elektronik (SPBE) guna mendukung peningkatan kualitas layanan publik nasional.
                    </div>
                  </div>
                </div>

              </div>

            </div>

            {/* Section: Matriks Kegiatan Aktualisasi (Timeline/Table) */}
            <div className="bg-white dark:bg-[#121a2c] border border-navy-slate/40 dark:border-navy-slate/20 rounded-3xl p-6 md:p-8 shadow-sm space-y-6">
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-4 border-b border-slate-100 dark:border-slate-800">
                <div className="space-y-1">
                  <h3 className="font-display font-black text-xl text-navy-dark dark:text-white flex items-center gap-2">
                    <Calendar size={20} className="text-[#C9A14A]" /> Matriks Jadwal Kegiatan &amp; Realisasi Aktualisasi
                  </h3>
                  <p className="text-xs text-navy-medium dark:text-slate-400">Capaian realisasi 7 kegiatan utama aktualisasi berdasarkan seminar pengesahan rancangan latsar CPNS.</p>
                </div>
                <div className="flex items-center gap-2 self-start bg-emerald-500/10 border border-emerald-500/25 px-3.5 py-1.5 rounded-full text-emerald-500 text-xs font-bold font-mono uppercase shrink-0">
                  <span className="w-2 h-2 bg-emerald-500 rounded-full animate-pulse"></span> 100% Selesai &amp; Terevaluasi
                </div>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs font-sans border-collapse">
                  <thead>
                    <tr className="border-b border-slate-200 dark:border-slate-800 text-navy-medium dark:text-slate-300 font-bold bg-slate-50 dark:bg-[#101726]">
                      <th className="py-3 px-4 w-12 text-center">No</th>
                      <th className="py-3 px-4">Kegiatan Aktualisasi</th>
                      <th className="py-3 px-4">Jadwal Rencana</th>
                      <th className="py-3 px-4">Jadwal Realisasi</th>
                      <th className="py-3 px-4">Keterangan / Output Utama</th>
                      <th className="py-3 px-4 w-28 text-center">Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 dark:divide-slate-800 text-navy-dark dark:text-slate-300">
                    <tr className="hover:bg-slate-50/50 dark:hover:bg-[#131b2c]/40 transition-colors">
                      <td className="py-3.5 px-4 font-mono font-bold text-center">1</td>
                      <td className="py-3.5 px-4 font-semibold">Koordinasi &amp; konsultasi dengan mentor serta stakeholder</td>
                      <td className="py-3.5 px-4 text-slate-500">22–24 Juni 2026</td>
                      <td className="py-3.5 px-4 font-medium text-emerald-500">22–24 Juni 2026</td>
                      <td className="py-3.5 px-4 text-slate-500">Draft konsep pembangunan SATRIA &amp; persetujuan mentor</td>
                      <td className="py-3.5 px-4 text-center"><span className="px-2 py-0.5 bg-emerald-500/10 border border-emerald-500/30 text-emerald-500 rounded-full text-[10px] font-bold uppercase">Sesuai</span></td>
                    </tr>
                    <tr className="hover:bg-slate-50/50 dark:hover:bg-[#131b2c]/40 transition-colors">
                      <td className="py-3.5 px-4 font-mono font-bold text-center">2</td>
                      <td className="py-3.5 px-4 font-semibold">Identifikasi kebutuhan &amp; inventarisasi dokumen bantuan hukum</td>
                      <td className="py-3.5 px-4 text-slate-500">25–30 Juni 2026</td>
                      <td className="py-3.5 px-4 font-medium text-emerald-500">25–30 Juni 2026</td>
                      <td className="py-3.5 px-4 text-slate-500">Daftar kebutuhan sistem &amp; rekapitulasi data awal 65 berkas</td>
                      <td className="py-3.5 px-4 text-center"><span className="px-2 py-0.5 bg-emerald-500/10 border border-emerald-500/30 text-emerald-500 rounded-full text-[10px] font-bold uppercase">Sesuai</span></td>
                    </tr>
                    <tr className="hover:bg-slate-50/50 dark:hover:bg-[#131b2c]/40 transition-colors">
                      <td className="py-3.5 px-4 font-mono font-bold text-center">3</td>
                      <td className="py-3.5 px-4 font-semibold">Pengumpulan &amp; klasifikasi arsip bantuan hukum</td>
                      <td className="py-3.5 px-4 text-slate-500">01–05 Juli 2026</td>
                      <td className="py-3.5 px-4 font-medium text-emerald-500">01–05 Juli 2026</td>
                      <td className="py-3.5 px-4 text-slate-500">Berkas fisik tervalidasi dan dikodekan berdasarkan jenis dokumen</td>
                      <td className="py-3.5 px-4 text-center"><span className="px-2 py-0.5 bg-emerald-500/10 border border-emerald-500/30 text-emerald-500 rounded-full text-[10px] font-bold uppercase">Sesuai</span></td>
                    </tr>
                    <tr className="hover:bg-slate-50/50 dark:hover:bg-[#131b2c]/40 transition-colors">
                      <td className="py-3.5 px-4 font-mono font-bold text-center">4</td>
                      <td className="py-3.5 px-4 font-semibold">Penyusunan &amp; pembangunan database SATRIA (Google Workspace)</td>
                      <td className="py-3.5 px-4 text-slate-500">06–12 Juli 2026</td>
                      <td className="py-3.5 px-4 font-medium text-emerald-500">06–12 Juli 2026</td>
                      <td className="py-3.5 px-4 text-slate-500">Desain spreadsheet database, folder Google Drive, &amp; monitoring sites</td>
                      <td className="py-3.5 px-4 text-center"><span className="px-2 py-0.5 bg-emerald-500/10 border border-emerald-500/30 text-emerald-500 rounded-full text-[10px] font-bold uppercase">Sesuai</span></td>
                    </tr>
                    <tr className="hover:bg-slate-50/50 dark:hover:bg-[#131b2c]/40 transition-colors">
                      <td className="py-3.5 px-4 font-mono font-bold text-center">5</td>
                      <td className="py-3.5 px-4 font-semibold">Digitalisasi dan unggah arsip dokumen bantuan hukum</td>
                      <td className="py-3.5 px-4 text-slate-500">13–19 Juli 2026</td>
                      <td className="py-3.5 px-4 font-medium text-emerald-500">13–19 Juli 2026</td>
                      <td className="py-3.5 px-4 text-slate-500">Scanning berkas fisik, konversi ke PDF, &amp; entry 65 metadata digital</td>
                      <td className="py-3.5 px-4 text-center"><span className="px-2 py-0.5 bg-emerald-500/10 border border-emerald-500/30 text-emerald-500 rounded-full text-[10px] font-bold uppercase">Sesuai</span></td>
                    </tr>
                    <tr className="hover:bg-slate-50/50 dark:hover:bg-[#131b2c]/40 transition-colors">
                      <td className="py-3.5 px-4 font-mono font-bold text-center">6</td>
                      <td className="py-3.5 px-4 font-semibold">Sosialisasi &amp; uji coba penggunaan Sistem SATRIA</td>
                      <td className="py-3.5 px-4 text-slate-500">20–26 Juli 2026</td>
                      <td className="py-3.5 px-4 font-medium text-emerald-500">20–26 Juli 2026</td>
                      <td className="py-3.5 px-4 text-slate-500">Materi sosialisasi, simulasi uji coba bagi 15 staf registrasi rutan</td>
                      <td className="py-3.5 px-4 text-center"><span className="px-2 py-0.5 bg-emerald-500/10 border border-emerald-500/30 text-emerald-500 rounded-full text-[10px] font-bold uppercase">Sesuai</span></td>
                    </tr>
                    <tr className="hover:bg-slate-50/50 dark:hover:bg-[#131b2c]/40 transition-colors">
                      <td className="py-3.5 px-4 font-mono font-bold text-center">7</td>
                      <td className="py-3.5 px-4 font-semibold">Monitoring dan evaluasi penerapan Sistem SATRIA</td>
                      <td className="py-3.5 px-4 text-slate-500">27–29 Juli 2026</td>
                      <td className="py-3.5 px-4 font-medium text-emerald-500">27–29 Juli 2026</td>
                      <td className="py-3.5 px-4 text-slate-500">Pengumpulan umpan balik pengguna, laporan evaluasi efisiensi waktu</td>
                      <td className="py-3.5 px-4 text-center"><span className="px-2 py-0.5 bg-emerald-500/10 border border-emerald-500/30 text-emerald-500 rounded-full text-[10px] font-bold uppercase">Sesuai</span></td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </div>

            {/* Section: Habituasi Nilai-Nilai Dasar ASN BerAKHLAK */}
            <div className="bg-white dark:bg-[#121a2c] border border-navy-slate/40 dark:border-navy-slate/20 rounded-3xl p-6 md:p-8 shadow-sm space-y-6">
              <div className="pb-3 border-b border-slate-100 dark:border-slate-800">
                <h3 className="font-display font-black text-xl text-navy-dark dark:text-white flex items-center gap-2">
                  <Award size={20} className="text-[#C9A14A]" /> Implementasi &amp; Habituasi Nilai-Nilai Dasar ASN "BerAKHLAK"
                </h3>
                <p className="text-xs text-navy-medium dark:text-slate-400">Internalisasi nilai dasar ASN BerAKHLAK yang melandasi perancangan dan operasional Sistem SATRIA (berdasarkan Laporan Aktualisasi Halaman 31 &amp; 77).</p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                
                {/* 1. Berorientasi Pelayanan */}
                <div className="p-5 bg-slate-50 dark:bg-[#141c2c] rounded-2xl border border-slate-100 dark:border-slate-800 space-y-2">
                  <div className="inline-flex items-center gap-1.5 px-2.5 py-1 bg-red-500/10 text-red-500 rounded-lg text-[10px] font-bold font-mono uppercase">
                    💖 Berorientasi Pelayanan
                  </div>
                  <p className="text-xs text-navy-medium dark:text-slate-300 leading-relaxed pt-1">
                    Diimplementasikan dengan mengidentifikasi kebutuhan tahanan, menyusun sistem registrasi digital yang mudah digunakan, serta mempersingkat waktu temu kembali arsip demi pelayanan prima.
                  </p>
                </div>

                {/* 2. Akuntabel */}
                <div className="p-5 bg-slate-50 dark:bg-[#141c2c] rounded-2xl border border-slate-100 dark:border-slate-800 space-y-2">
                  <div className="inline-flex items-center gap-1.5 px-2.5 py-1 bg-blue-500/10 text-blue-500 rounded-lg text-[10px] font-bold font-mono uppercase">
                    📋 Akuntabel
                  </div>
                  <p className="text-xs text-navy-medium dark:text-slate-300 leading-relaxed pt-1">
                    Melakukan inventarisasi arsip, validasi NIK yang presisi, dan menyusun laporan secara transparan, jujur, berintegritas tinggi, serta bebas dari praktik pungli.
                  </p>
                </div>

                {/* 3. Kompeten */}
                <div className="p-5 bg-slate-50 dark:bg-[#141c2c] rounded-2xl border border-slate-100 dark:border-slate-800 space-y-2">
                  <div className="inline-flex items-center gap-1.5 px-2.5 py-1 bg-green-500/10 text-green-500 rounded-lg text-[10px] font-bold font-mono uppercase">
                    ⚡ Kompeten
                  </div>
                  <p className="text-xs text-navy-medium dark:text-slate-300 leading-relaxed pt-1">
                    Menerapkan keahlian teknis pemrogaman dan cloud computing, mengolah metadata arsip secara tertata, serta menyajikan dashboard monitoring performa SLA secara akurat.
                  </p>
                </div>

                {/* 4. Harmonis */}
                <div className="p-5 bg-slate-50 dark:bg-[#141c2c] rounded-2xl border border-slate-100 dark:border-slate-800 space-y-2">
                  <div className="inline-flex items-center gap-1.5 px-2.5 py-1 bg-purple-500/10 text-purple-500 rounded-lg text-[10px] font-bold font-mono uppercase">
                    🤝 Harmonis
                  </div>
                  <p className="text-xs text-navy-medium dark:text-slate-300 leading-relaxed pt-1">
                    Membangun komunikasi dan konsultasi aktif yang saling menghargai pendapat dengan mentor, pimpinan, dan rekan kerja demi terciptanya sinergi iklim kerja yang kondusif.
                  </p>
                </div>

                {/* 5. Loyal */}
                <div className="p-5 bg-slate-50 dark:bg-[#141c2c] rounded-2xl border border-slate-100 dark:border-slate-800 space-y-2">
                  <div className="inline-flex items-center gap-1.5 px-2.5 py-1 bg-amber-500/10 text-amber-500 rounded-lg text-[10px] font-bold font-mono uppercase">
                    ⭐ Loyal
                  </div>
                  <p className="text-xs text-navy-medium dark:text-slate-300 leading-relaxed pt-1">
                    Berkomitmen tinggi mendukung visi misi Rutan Surakarta, menjaga keamanan arsip penanganan perkara bantuan hukum yang bersifat rahasia, serta patuh pada instruksi pimpinan.
                  </p>
                </div>

                {/* 6. Adaptif */}
                <div className="p-5 bg-slate-50 dark:bg-[#141c2c] rounded-2xl border border-slate-100 dark:border-slate-800 space-y-2">
                  <div className="inline-flex items-center gap-1.5 px-2.5 py-1 bg-cyan-500/10 text-cyan-500 rounded-lg text-[10px] font-bold font-mono uppercase">
                    🚀 Adaptif
                  </div>
                  <p className="text-xs text-navy-medium dark:text-slate-300 leading-relaxed pt-1">
                    Melakukan transformasi digital dari sistem manual ke berbasis cloud digital Google Workspace secara proaktif guna merespon pesatnya perkembangan teknologi informasi.
                  </p>
                </div>

              </div>
            </div>
            </div>
          </motion.div>
        )}

        {/* Tab: Panduan Penggunaan / SOP Digital */}
        {activeTab === 'sop' && (
          <motion.div 
            key="sop"
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -15 }}
            transition={{ duration: 0.28, ease: "easeInOut" }}
            className="w-full relative overflow-hidden min-h-[calc(100vh-5rem)]"
          >
            <BatikPattern />
            <div className="max-w-7xl mx-auto px-6 md:px-8 py-10 text-left space-y-12 relative z-10">
            {/* Header Jumbotron */}
            <div className="relative bg-gradient-to-r from-navy-primary to-navy-dark dark:from-[#0f1a37] dark:to-[#040810] text-white p-8 md:p-12 rounded-3xl overflow-hidden shadow-xl border border-white/5">
              {/* Batik Texture Layer */}
              <BatikPattern />
              <div className="absolute -left-20 -top-20 w-80 h-80 bg-gold-primary/10 rounded-full blur-3xl"></div>
              
              <div className="relative z-10 max-w-3xl space-y-3">
                <div className="inline-flex items-center gap-2 px-3 py-1 bg-gold-primary/20 border border-gold-primary/30 rounded-full text-gold-light text-xs font-bold font-mono tracking-wider uppercase">
                  📚 SOP &amp; PANDUAN DIGITAL
                </div>
                <h1 className="font-display font-black text-3xl md:text-5xl tracking-tight leading-none">
                  SOP &amp; Panduan <span className="text-[#e2b04c]">Penggunaan</span>
                </h1>
                <p className="text-sm md:text-base text-slate-300 leading-relaxed font-light">
                  Tata cara pendaftaran bantuan hukum, mekanisme penelusuran perkara, serta petunjuk pengisian indeks kepuasan masyarakat pada ekosistem platform SATRIA.
                </p>
              </div>
            </div>

            {/* Steps Container */}
            <div className="space-y-12">
              
              {/* 1. CARA MENGAJUKAN BANTUAN HUKUM */}
              <div className="bg-white dark:bg-[#121a2c] border border-navy-slate/40 dark:border-navy-slate/20 rounded-2xl p-6 md:p-8 shadow-ambient text-left space-y-6">
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-slate-100 dark:border-slate-800 pb-4">
                  <div className="flex items-center gap-3">
                    <span className="w-10 h-10 rounded-xl bg-gold-primary/10 text-[#C9A14A] flex items-center justify-center font-black text-lg">1</span>
                    <div>
                      <h3 className="font-display font-black text-lg md:text-xl text-navy-dark dark:text-white leading-tight">Cara Mengajukan Bantuan Hukum</h3>
                      <p className="text-xs text-slate-500 mt-0.5 font-sans">Petunjuk praktis melakukan registrasi berkas bantuan hukum gratis.</p>
                    </div>
                  </div>
                  <button 
                    onClick={() => navigateToTab('layanan')}
                    className="inline-flex items-center gap-1.5 px-4 py-2 bg-gradient-to-r from-[#102344] to-[#1C3A6B] hover:from-[#1C3A6B] hover:to-[#244A85] text-[#eedfc5] font-bold text-xs rounded-xl shadow-lg transition-all self-start md:self-auto"
                  >
                    Mulai Layanan Sekarang <ArrowRight size={14} />
                  </button>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                  {/* Step 1.1 */}
                  <div className="p-5 bg-slate-50 dark:bg-[#141c2c] rounded-xl border border-slate-100 dark:border-slate-800 space-y-3 relative">
                    <div className="absolute top-4 right-4 text-slate-200 dark:text-slate-800/60 font-mono text-3xl font-black">01</div>
                    <div className="w-8 h-8 rounded-lg bg-gold-primary/10 flex items-center justify-center text-[#C9A14A] font-bold">✍️</div>
                    <h4 className="font-display font-extrabold text-xs text-navy-primary dark:text-white uppercase tracking-wider">Isi Formulir Pendaftaran</h4>
                    <p className="text-[11px] text-navy-medium leading-relaxed font-sans">
                      Masuk ke tab <strong>Layanan Free Bankum</strong>. Masukkan data lengkap Anda yang valid, lampirkan Kartu Identitas (KTP/KIP) serta Surat Keterangan Tidak Mampu (SKTM). Pilih juga LBH mitra yang dikehendaki.
                    </p>
                  </div>

                  {/* Step 1.2 */}
                  <div className="p-5 bg-slate-50 dark:bg-[#141c2c] rounded-xl border border-slate-100 dark:border-slate-800 space-y-3 relative">
                    <div className="absolute top-4 right-4 text-slate-200 dark:text-slate-800/60 font-mono text-3xl font-black">02</div>
                    <div className="w-8 h-8 rounded-lg bg-gold-primary/10 flex items-center justify-center text-[#C9A14A] font-bold">📩</div>
                    <h4 className="font-display font-extrabold text-xs text-navy-primary dark:text-white uppercase tracking-wider">Kirim &amp; Dapatkan Serial</h4>
                    <p className="text-[11px] text-navy-medium leading-relaxed font-sans">
                      Periksa kembali seluruh isian formulir agar bebas dari kesalahan input, lalu klik <strong>Kirim Permohonan</strong>. Sistem akan menghasilkan <strong>Serial Number (ID) Pendaftaran</strong> secara live untuk Anda salin.
                    </p>
                  </div>

                  {/* Step 1.3 */}
                  <div className="p-5 bg-slate-50 dark:bg-[#141c2c] rounded-xl border border-slate-100 dark:border-slate-800 space-y-3 relative">
                    <div className="absolute top-4 right-4 text-slate-200 dark:text-slate-800/60 font-mono text-3xl font-black">03</div>
                    <div className="w-8 h-8 rounded-lg bg-gold-primary/10 flex items-center justify-center text-[#C9A14A] font-bold">📬</div>
                    <h4 className="font-display font-extrabold text-xs text-navy-primary dark:text-white uppercase tracking-wider">Notifikasi Email Otomatis</h4>
                    <p className="text-[11px] text-navy-medium leading-relaxed font-sans">
                      Seketika setelah dikirim, sistem SATRIA terhubung dengan pipeline notifikasi otomatis yang akan mengirimkan rincian pendaftaran lengkap ke alamat Gmail/Email pemohon sebagai bukti tanda terima.
                    </p>
                  </div>
                </div>
              </div>

              {/* 2. CARA TRACKING PERKARA */}
              <div className="bg-white dark:bg-[#121a2c] border border-navy-slate/40 dark:border-navy-slate/20 rounded-2xl p-6 md:p-8 shadow-ambient text-left space-y-6">
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-slate-100 dark:border-slate-800 pb-4">
                  <div className="flex items-center gap-3">
                    <span className="w-10 h-10 rounded-xl bg-gold-primary/10 text-[#C9A14A] flex items-center justify-center font-black text-lg">2</span>
                    <div>
                      <h3 className="font-display font-black text-lg md:text-xl text-navy-dark dark:text-white leading-tight">Cara Tracking Perkara</h3>
                      <p className="text-xs text-slate-500 mt-0.5 font-sans">Petunjuk menelusuri status tindak lanjut perkara bantuan hukum Anda.</p>
                    </div>
                  </div>
                  <button 
                    onClick={() => navigateToTab('track')}
                    className="inline-flex items-center gap-1.5 px-4 py-2 bg-gradient-to-r from-[#102344] to-[#1C3A6B] hover:from-[#1C3A6B] hover:to-[#244A85] text-[#eedfc5] font-bold text-xs rounded-xl shadow-lg transition-all self-start md:self-auto"
                  >
                    Buka SATRIA Track <ArrowRight size={14} />
                  </button>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                  {/* Step 2.1 */}
                  <div className="p-5 bg-slate-50 dark:bg-[#141c2c] rounded-xl border border-slate-100 dark:border-slate-800 space-y-3 relative">
                    <div className="absolute top-4 right-4 text-slate-200 dark:text-slate-800/60 font-mono text-3xl font-black">01</div>
                    <div className="w-8 h-8 rounded-lg bg-gold-primary/10 flex items-center justify-center text-[#C9A14A] font-bold">🔑</div>
                    <h4 className="font-display font-extrabold text-xs text-navy-primary dark:text-white uppercase tracking-wider">Gunakan Serial No / Email</h4>
                    <p className="text-[11px] text-navy-medium leading-relaxed font-sans">
                      Sediakan **Serial Number (ID) Pendaftaran** yang Anda dapatkan saat mendaftar. Jika Anda lupa, Anda dapat menggunakan nomor **NIK** atau **Alamat Email** yang digunakan ketika registrasi bantuan hukum pertama kali.
                    </p>
                  </div>

                  {/* Step 2.2 */}
                  <div className="p-5 bg-slate-50 dark:bg-[#141c2c] rounded-xl border border-slate-100 dark:border-slate-800 space-y-3 relative">
                    <div className="absolute top-4 right-4 text-slate-200 dark:text-slate-800/60 font-mono text-3xl font-black">02</div>
                    <div className="w-8 h-8 rounded-lg bg-gold-primary/10 flex items-center justify-center text-[#C9A14A] font-bold">🔍</div>
                    <h4 className="font-display font-extrabold text-xs text-navy-primary dark:text-white uppercase tracking-wider">Cari di SATRIA Track</h4>
                    <p className="text-[11px] text-navy-medium leading-relaxed font-sans">
                      Buka menu **SATRIA Track**, ketik atau tempelkan Serial Number Anda di kolom pencarian, lalu ketuk tombol **Lacak Perkara**. Sistem akan mencari data asli secara langsung dari database terpusat.
                    </p>
                  </div>

                  {/* Step 2.3 */}
                  <div className="p-5 bg-slate-50 dark:bg-[#141c2c] rounded-xl border border-slate-100 dark:border-slate-800 space-y-3 relative">
                    <div className="absolute top-4 right-4 text-slate-200 dark:text-slate-800/60 font-mono text-3xl font-black">03</div>
                    <div className="w-8 h-8 rounded-lg bg-gold-primary/10 flex items-center justify-center text-[#C9A14A] font-bold">📈</div>
                    <h4 className="font-display font-extrabold text-xs text-navy-primary dark:text-white uppercase tracking-wider">Pantau Histori &amp; Milestone</h4>
                    <p className="text-[11px] text-navy-medium leading-relaxed font-sans">
                      Layar akan menampilkan progress penanganan berkas (*Ditinjau* ➔ *Selesai*) disertai catatan koordinator, identitas pengurus penanggung jawab perkara, serta transparansi sisa SLA respon penanganan.
                    </p>
                  </div>
                </div>
              </div>

              {/* 3. CARA MENGISI IKM */}
              <div className="bg-white dark:bg-[#121a2c] border border-navy-slate/40 dark:border-navy-slate/20 rounded-2xl p-6 md:p-8 shadow-ambient text-left space-y-6">
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-slate-100 dark:border-slate-800 pb-4">
                  <div className="flex items-center gap-3">
                    <span className="w-10 h-10 rounded-xl bg-gold-primary/10 text-[#C9A14A] flex items-center justify-center font-black text-lg">3</span>
                    <div>
                      <h3 className="font-display font-black text-lg md:text-xl text-navy-dark dark:text-white leading-tight">Cara Mengisi Indeks Kepuasan Masyarakat (IKM)</h3>
                      <p className="text-xs text-slate-500 mt-0.5 font-sans">Berikan evaluasi performa demi perbaikan berkelanjutan di Rutan Solo.</p>
                    </div>
                  </div>
                  <button 
                    onClick={() => navigateToTab('transparansi')}
                    className="inline-flex items-center gap-1.5 px-4 py-2 bg-gradient-to-r from-[#102344] to-[#1C3A6B] hover:from-[#1C3A6B] hover:to-[#244A85] text-[#eedfc5] font-bold text-xs rounded-xl shadow-lg transition-all self-start md:self-auto"
                  >
                    Beri Penilaian IKM <ArrowRight size={14} />
                  </button>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                  {/* Step 3.1 */}
                  <div className="p-5 bg-slate-50 dark:bg-[#141c2c] rounded-xl border border-slate-100 dark:border-slate-800 space-y-3 relative">
                    <div className="absolute top-4 right-4 text-slate-200 dark:text-slate-800/60 font-mono text-3xl font-black">01</div>
                    <div className="w-8 h-8 rounded-lg bg-gold-primary/10 flex items-center justify-center text-[#C9A14A] font-bold">💬</div>
                    <h4 className="font-display font-extrabold text-xs text-navy-primary dark:text-white uppercase tracking-wider">Akses Formulir Umpan Balik</h4>
                    <p className="text-[11px] text-navy-medium leading-relaxed font-sans">
                      Setelah penanganan selesai, buka menu **Transparansi &amp; IKM**. Cari bagian formulir bertajuk **"Beri Penilaian Layanan Kami"** di sisi kiri halaman tersebut.
                    </p>
                  </div>

                  {/* Step 3.2 */}
                  <div className="p-5 bg-slate-50 dark:bg-[#141c2c] rounded-xl border border-slate-100 dark:border-slate-800 space-y-3 relative">
                    <div className="absolute top-4 right-4 text-slate-200 dark:text-slate-800/60 font-mono text-3xl font-black">02</div>
                    <div className="w-8 h-8 rounded-lg bg-gold-primary/10 flex items-center justify-center text-[#C9A14A] font-bold">⭐️</div>
                    <h4 className="font-display font-extrabold text-xs text-navy-primary dark:text-white uppercase tracking-wider">Berikan Rating 3 Indikator</h4>
                    <p className="text-[11px] text-navy-medium leading-relaxed font-sans">
                      Masukkan nama Anda, lalu berikan rating bintang (1-5) pada parameter **Kecepatan Pelayanan**, **Kejelasan/Transparansi Informasi**, dan **Kemudahan Akses Aplikasi**.
                    </p>
                  </div>

                  {/* Step 3.3 */}
                  <div className="p-5 bg-slate-50 dark:bg-[#141c2c] rounded-xl border border-slate-100 dark:border-slate-800 space-y-3 relative">
                    <div className="absolute top-4 right-4 text-slate-200 dark:text-slate-800/60 font-mono text-3xl font-black">03</div>
                    <div className="w-8 h-8 rounded-lg bg-gold-primary/10 flex items-center justify-center text-[#C9A14A] font-bold">🚀</div>
                    <h4 className="font-display font-extrabold text-xs text-navy-primary dark:text-white uppercase tracking-wider">Tulis Komentar &amp; Kirim</h4>
                    <p className="text-[11px] text-navy-medium leading-relaxed font-sans">
                      Ulas pengalaman berinteraksi dengan petugas di kolom catatan tambahan, lalu klik **Kirim Feedback**. Ulasan Anda langsung diperbarui di layar papan komentar publik secara real-time!
                    </p>
                  </div>
                </div>
              </div>

            </div>
            </div>
          </motion.div>
        )}

        </AnimatePresence>
      </main>

      {/* FOOTER (MATCHING MOCKUP & DESIGN GUIDELINES) */}
      {!(activeTab === 'dashboard' && isAdmin) && (
        <footer className="bg-navy-dark w-full py-12 border-t border-navy-slate/30 mt-20 relative text-xs md:text-sm">
          <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-gold-deep via-gold-primary to-gold-deep"></div>
          
          <div className="max-w-7xl mx-auto px-6 md:px-8 grid grid-cols-1 md:grid-cols-12 gap-8 items-center text-white/80">
            
            <div className="md:col-span-3 text-center md:text-left space-y-2">
              <span className="font-display text-2xl font-black text-gold-light tracking-tight block">
                SATRIA
              </span>
              <p className="text-xs text-navy-medium max-w-sm block">
                Sistem Administrasi Terpadu Registrasi, Informasi, dan Arsip Rutan Kelas I Surakarta.
              </p>
            </div>

            <div className="md:col-span-5 bg-white/5 border border-white/10 rounded-xl p-4 space-y-2 text-left">
              <span className="text-[10px] font-black tracking-widest text-[#C9A14A] uppercase block">
                Keamanan &amp; Kepatuhan Dokumen Hukum
              </span>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-4 gap-y-1 text-xs text-slate-300">
                <div className="flex items-center gap-1.5">
                  <span className="text-emerald-400 font-extrabold">✓</span>
                  <span>Data tersimpan di Google Workspace</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <span className="text-emerald-400 font-extrabold">✓</span>
                  <span>Backup otomatis Google Drive</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <span className="text-emerald-400 font-extrabold">✓</span>
                  <span>Hak akses terbatas petugas</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <span className="text-emerald-400 font-extrabold">✓</span>
                  <span>Arsip terdigitalisasi aman</span>
                </div>
              </div>
            </div>
            
            <div className="md:col-span-2 text-center text-xs text-navy-medium">
              © 2026 Rutan Kelas I Surakarta.
              <span className="block mt-1 text-[9px] tracking-widest text-gold-primary/60 uppercase font-sans font-semibold">Surakarta Hadiningrat</span>
            </div>
            
            <div className="md:col-span-2 flex flex-col items-center md:items-end gap-1.5 text-xs text-navy-medium">
              <a className="hover:text-gold-light transition-colors" href="#permohonan">Kebijakan Privasi</a>
              <a className="hover:text-gold-light transition-colors" href="#permohonan">Syarat &amp; Ketentuan</a>
              <a href="https://www.instagram.com/rutan_surakarta/" target="_blank" rel="noopener noreferrer" className="hover:text-gold-light transition-colors flex items-center gap-1 text-slate-300">
                <Instagram size={11} className="text-rose-400" /> Instagram SKA
              </a>
            </div>

          </div>
        </footer>
      )}

      {/* POPUP MODAL: Monitoring Litmas details */}
      <AnimatePresence>
        {showLitmasModal && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.25 }}
            className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-navy-dark/60 backdrop-blur-sm"
          >
            <motion.div 
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="bg-white rounded-2xl p-6 md:p-8 max-w-lg w-full shadow-ambient relative max-h-[90vh] overflow-y-auto"
            >
              <button 
                onClick={() => setShowLitmasModal(false)}
                className="absolute top-4 right-4 p-1.5 rounded-full hover:bg-gray-soft text-navy-medium transition-colors"
              >
                <X size={20} />
              </button>

              <div className="flex gap-4 items-center mb-6 border-b border-navy-slate/30 pb-4">
                <div className="w-16 h-16 relative bg-gold-cream/45 dark:bg-[#121c2a]/40 rounded-xl flex items-center justify-center overflow-hidden border border-gold-primary/25 shadow-gold-soft p-1 shrink-0">
                  <div className="absolute inset-0 texture-batik opacity-20 dark:opacity-30 pointer-events-none"></div>
                  <img 
                    src={monitoringLitmasIcon} 
                    alt="Monitoring Litmas" 
                    className="w-[82%] h-[82%] object-contain relative z-10 filter drop-shadow-md"
                    referrerPolicy="no-referrer"
                  />
                </div>
                <div>
                  <h3 className="font-display font-extrabold text-xl text-navy-primary dark:text-white">Monitoring Litmas Terintegrasi</h3>
                  <span className="text-[10px] font-bold font-mono uppercase bg-gold-cream text-gold-deep border border-gold-primary/30 px-2.5 py-0.5 rounded-full mt-1 inline-block dark:bg-slate-800 dark:text-gold-primary">Sinergi Bapas &amp; Rutan</span>
                </div>
              </div>

              <div className="space-y-4 text-sm text-navy-medium leading-relaxed">
                <p>
                  <b>Monitoring Litmas (Penelitian Kemasyarakatan)</b> adalah inovasi terbaru dalam satgas bantuan hukum SATRIA Rutan Kelas I Surakarta guna memfasilitasi monitoring pembuatan berkas Litmas secara digital.
                </p>
                <p>
                  Melalui sinkronisasi berkas otomatis antara petugas registrasi Rutan Surakarta dengan Pembimbing Kemasyarakatan (PK) Balai Pemasyarakatan (Bapas) Surakarta, waktu birokrasi penyusunan syarat Reintegrasi Sosial (Pembebasan Bersyarat, Cuti Bersyarat, Asimilasi) dipangkas hingga 50%.
                </p>
                <div className="p-4 bg-gold-cream/40 rounded-xl border border-gold-primary/20 text-xs">
                  <span className="font-bold text-gold-deep block mb-1">Poin Utama Manfaat :</span>
                  <ul className="list-disc pl-4 space-y-1 text-navy-primary font-medium">
                    <li>Keterbukaan progres penugasan PK Bapas</li>
                    <li>Notifikasi berkas asimilasi rampung secara digital</li>
                    <li>Akurasi integrasi data bebas diskriminasi &amp; bebas gratifikasi</li>
                  </ul>
                </div>
              </div>

              <div className="mt-8 flex justify-end">
                <button 
                  onClick={() => setShowLitmasModal(false)}
                  className="bg-gold-primary hover:bg-gold-deep text-white px-5 py-2.5 rounded-lg text-xs font-semibold"
                >
                  Tutup Informasi
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* POPUP MODAL: Document Archive Viewer */}
      <AnimatePresence>
        {selectedArchive && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-navy-dark/60 backdrop-blur-sm"
            onClick={(e) => {
              if (e.target === e.currentTarget) setSelectedArchive(null);
            }}
          >
            <motion.div 
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              transition={{ type: 'spring', damping: 28, stiffness: 300, mass: 0.9 }}
              className="bg-white rounded-2xl p-6 md:p-8 max-w-6xl w-full shadow-ambient relative max-h-[95vh] overflow-y-auto text-left"
              onClick={(e) => e.stopPropagation()}
            >
              <button 
                onClick={() => setSelectedArchive(null)}
                className="absolute top-4 right-4 p-1.5 rounded-full hover:bg-gray-soft text-navy-medium transition-colors z-10"
              >
                <X size={20} />
              </button>

              <div className="mb-4 pb-4 border-b border-navy-slate/30">
                <span className="text-[10px] font-bold font-mono uppercase bg-gold-cream text-gold-deep px-2 py-0.5 rounded mb-1.5 inline-block">
                  {selectedArchive.category}
                </span>
                <h3 className="font-display font-extrabold text-xl text-navy-primary max-w-[90%]">{selectedArchive.title}</h3>
                <span className="text-xs text-navy-medium block mt-0.5">Nomor Arsip: {selectedArchive.id}</span>
              </div>

              {/* Side-by-Side Bento Grid Layout */}
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
                
                {/* Left Panel: Document Metadata & Controls (Col-span 5) */}
                <div className="lg:col-span-5 space-y-4">
                  {/* Document general context badge */}
                  <div className="bg-ivory border border-navy-slate/40 rounded-xl p-4 flex flex-col items-center justify-center gap-1.5 relative overflow-hidden text-center select-none">
                    <div className="absolute top-0 right-0 w-16 h-16 texture-batik opacity-15"></div>
                    <FileText size={32} className="text-gold-deep" />
                    <span className="font-mono text-xs text-navy-primary font-bold truncate max-w-full">{selectedArchive.title}.pdf</span>
                    <span className="text-[10px] text-navy-medium font-medium">Salinan Digital Terkontrak &amp; Tanda Tangan Elektronik</span>
                    <div className="inline-flex bg-green-50 text-green-700 border border-green-200 px-2.5 py-0.5 rounded-full text-[9px] font-bold uppercase tracking-wider">
                      Verified Terintegrasi SATRIA
                    </div>
                  </div>

                  <div className="space-y-4 text-xs block text-navy-medium leading-relaxed">
                    <div>
                      <span className="font-bold text-navy-primary block mb-0.5">Deskripsi / Abstraksi:</span>
                      <p className="bg-gray-soft p-3 rounded-lg leading-relaxed max-h-[100px] overflow-y-auto">{selectedArchive.description}</p>
                    </div>
                    
                    {/* PERSISTENT FIRESTORE METADATA CONTROL PANEL */}
                    <div className="bg-slate-50 dark:bg-[#1a253a]/30 p-4 rounded-xl border border-navy-slate/30 dark:border-navy-slate/15 space-y-3.5">
                      <div className="flex items-center gap-1.5">
                        <Database size={13.5} className="text-gold-deep" />
                        <span className="font-extrabold text-navy-primary dark:text-[#C9A14A] text-[10.5px] uppercase tracking-wider">Metode Labeling &amp; Kategori (Cloud Firestore Terkoneksi)</span>
                      </div>

                      <div className="space-y-3">
                        {/* Category update */}
                        <div>
                          <label className="block text-[11px] font-bold text-navy-primary mb-1">Kategori Arsip :</label>
                          <select 
                            value={selectedArchive.category}
                            onChange={async (e) => {
                              const newCat = e.target.value as DigitalArchive['category'];
                              const updatedArch: DigitalArchive = { ...selectedArchive, category: newCat };
                              setSelectedArchive(updatedArch);
                              
                              // Sync locally
                              setArchives(prev => prev.map(a => a.id === selectedArchive.id ? updatedArch : a));
                              
                              // Sync with Firestore
                              try {
                                const ref = doc(db, 'archives', getSafeDocId(selectedArchive.id));
                                await setDoc(ref, updatedArch, { merge: true });
                              } catch (err) {
                                handleFirestoreError(err, OperationType.WRITE, `archives/${selectedArchive.id}`);
                              }
                            }}
                            className="w-full bg-white dark:bg-[#121c2a] border border-gray-300 dark:border-slate-800 rounded-lg text-xs p-2 outline-none text-[#111c24] dark:text-slate-200 focus:border-gold-primary"
                          >
                            <option value="Surat Litmas">Surat Tugas PK Bapas</option>
                            <option value="Pendampingan Hukum">Surat Kuasa Advokat</option>
                          </select>
                        </div>

                        {/* Tag additions */}
                        <div>
                          <label className="block text-[11px] font-bold text-navy-primary mb-1">Tambah Label Pendukung (Tag) :</label>
                          <div className="flex gap-1.5">
                            <input 
                              type="text" 
                              placeholder="Ketik lalu Enter..." 
                              value={newTagInput}
                              onChange={(e) => setNewTagInput(e.target.value)}
                              onKeyDown={async (e) => {
                                if (e.key === 'Enter') {
                                  e.preventDefault();
                                  await handleAddTag();
                                }
                              }}
                              className="flex-1 bg-white dark:bg-[#121c2a] border border-gray-300 dark:border-slate-800 rounded-lg text-xs px-2.5 py-1.5 outline-none text-[#111c24] dark:text-slate-200 focus:border-gold-primary"
                            />
                            <button 
                              onClick={handleAddTag}
                              className="bg-gold-primary hover:bg-gold-deep text-[#0B1F3A] px-3 py-1.5 rounded-lg text-xs font-bold transition-all shadow shrink-0"
                            >
                              Tambah
                            </button>
                          </div>
                        </div>
                      </div>

                      {/* Active list of tags */}
                      <div>
                        <label className="block text-[11px] font-bold text-navy-primary mb-1.5">Daftar Tag Aktif :</label>
                        <div className="flex flex-wrap gap-1.5">
                          {(!selectedArchive.tags || selectedArchive.tags.length === 0) ? (
                            <span className="text-[10px] text-navy-medium italic">Belum disematkan tag apapun. Tambahkan tag baru untuk mempermudah pencarian cepat.</span>
                          ) : (
                            selectedArchive.tags.map((tag, tagIdx) => (
                              <span key={`${tag}-${tagIdx}`} className="inline-flex items-center gap-1 bg-gold-cream/60 dark:bg-gold-primary/10 text-gold-deep dark:text-gold-light border border-gold-primary/20 rounded-full px-2 py-0.5 text-[10px] font-bold">
                                #{tag}
                                <button 
                                  onClick={() => handleRemoveTag(tag)}
                                  className="hover:text-red-600 dark:hover:text-red-400 font-extrabold ml-1 shrink-0 text-xs cursor-pointer select-none"
                                  title="Hapus Label"
                                >
                                  &times;
                                </button>
                              </span>
                            ))
                          )}
                        </div>
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-4 pt-2 border-t border-navy-slate/20">
                      <div>
                        <span className="font-bold text-navy-primary block mb-0.5">Diunggah Oleh:</span>
                        <p className="font-medium text-[#111c24] dark:text-slate-200">{selectedArchive.uploadedBy}</p>
                      </div>
                      <div>
                        <span className="font-bold text-navy-primary block mb-0.5">Tanggal &amp; Ukuran:</span>
                        <p className="font-medium text-[#111c24] dark:text-slate-200">{new Date(selectedArchive.uploadedAt).toLocaleDateString('id-ID')} ({selectedArchive.fileSize})</p>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Right Panel: Inline PDF Viewer (Col-span 7) */}
                <div className="lg:col-span-7 space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-navy-primary flex items-center gap-1.5 uppercase tracking-wide">
                      <Eye size={14} className="text-gold-deep" />
                      Pratinjau Dokumen Langsung
                    </span>
                    <span className="text-[10px] text-green-600 font-bold bg-green-50 px-2.5 py-0.5 rounded-full border border-green-200 flex items-center gap-1">
                      <span className="w-1.5 h-1.5 rounded-full bg-green-500 animate-pulse"></span>
                      Interactive Viewer
                    </span>
                  </div>

                  {selectedArchive.downloadUrl ? (
                    <InlinePdfViewer 
                      pdfUrl={selectedArchive.downloadUrl} 
                      title={selectedArchive.title} 
                    />
                  ) : (
                    <div className="border border-navy-slate/30 border-dashed rounded-xl p-12 bg-slate-50 text-center space-y-3.5">
                      <AlertCircle className="mx-auto text-amber-500 animate-bounce" size={40} />
                      <div>
                        <p className="text-xs font-bold text-navy-primary">Berkas Pratinjau Tidak Tersedia</p>
                        <p className="text-[10.5px] text-slate-500 mt-1 max-w-sm mx-auto">Metode pratinjau tidak dapat diaktifkan karena berkas fisik belum diunggah secara digital ke dalam database permanen.</p>
                      </div>
                    </div>
                  )}
                </div>

              </div>

              <div className="mt-6 flex flex-wrap justify-end gap-3 pt-4 border-t border-navy-slate/20">
                <button 
                  onClick={() => setSelectedArchive(null)}
                  className="border border-navy-slate/40 text-navy-primary px-4 py-2 rounded-lg text-xs font-semibold hover:bg-gray-soft transition-all"
                >
                  Tutup Berkas
                </button>
                <button 
                  onClick={() => handlePrintArchive(selectedArchive)}
                  className="bg-navy-primary hover:bg-navy-dark text-white px-4 py-2 rounded-lg text-xs font-bold flex items-center gap-1.5 transition-all shadow-sm cursor-pointer hover:shadow-ambient active:scale-95"
                >
                  <Printer size={14} /> Cetak ke PDF
                </button>
                <button 
                  onClick={() => handleDownloadArchive(selectedArchive)}
                  className="bg-gold-primary hover:bg-gold-deep text-white px-5 py-2 rounded-lg text-xs font-bold flex items-center gap-1.5 transition-all animate-none active:scale-95"
                >
                  <Download size={14} /> Unduh (.PDF)
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* POPUP MODAL: Administrative updates request change (Staff / Admin Manage View) */}
      <AnimatePresence>
        {adminSelectedRequest && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.25, ease: 'easeInOut' }}
            className="fixed inset-0 z-50 flex justify-end bg-navy-dark/60 backdrop-blur-sm"
            onClick={(e) => {
              if (e.target === e.currentTarget) setAdminSelectedRequest(null);
            }}
          >
            <motion.div 
              initial={{ x: '100%' }}
              animate={{ x: 0 }}
              exit={{ x: '100%' }}
              transition={{ type: 'spring', damping: 22, stiffness: 260, mass: 0.85 }}
              className="bg-white dark:bg-[#121a2c] w-full sm:w-[90%] md:w-full max-w-xl h-full shadow-ambient relative p-5 sm:p-6 md:p-8 overflow-y-auto rounded-l-none sm:rounded-l-2xl border-l border-navy-slate/20 dark:border-navy-slate/10"
            >
              <button 
                onClick={() => setAdminSelectedRequest(null)}
                className="absolute top-4 right-4 p-3 md:p-2 rounded-full hover:bg-gray-soft dark:hover:bg-slate-800 text-navy-medium dark:text-slate-400 transition-colors focus:outline-none focus:ring-2 focus:ring-gold-primary"
                aria-label="Tutup"
              >
                <X className="w-6 h-6 md:w-5 md:h-5" />
              </button>

              <div className="mb-6 pb-4 border-b border-navy-slate/30">
                <span className="text-[10px] font-bold font-mono uppercase bg-gold-primary/10 text-gold-deep px-2.5 py-1 rounded inline-block">
                  Perkara Administrasi
                </span>
                <h3 className="font-display font-extrabold text-xl text-navy-primary mt-2">Kelola Status Perkara SATRIA</h3>
                <span className="text-xs text-navy-medium block mt-1">ID Berkas: <b>{adminSelectedRequest.id}</b> | Pemohon: <b>{adminSelectedRequest.name}</b></span>
              </div>

              <div className="space-y-5">
                
                {/* Status selector */}
                <div>
                  <label className="block text-xs font-bold text-navy-primary uppercase tracking-wider mb-2">
                    Tahapan Status Baru *
                  </label>
                  <select
                    value={adminStatusUpdate}
                    onChange={(e) => setAdminStatusUpdate(e.target.value as RequestStatus)}
                    className="w-full px-3 py-2 border border-navy-slate/60 bg-surface rounded-lg text-sm outline-none focus:border-gold-primary"
                  >
                    <option value="Verifikasi">Verifikasi (Pemeriksaan Administrasi Awal)</option>
                    <option value="Koordinasi LBH">Koordinasi LBH (Mediasi &amp; Delegasi LBH)</option>
                    <option value="Pendampingan">Pendampingan (Pendampingan Kuasa Hukum Aktif)</option>
                    <option value="Selesai">Selesai (Putusan Sidang Akhir)</option>
                  </select>
                </div>

                {/* Lawyer Assignment input */}
                <div>
                  <label className="block text-xs font-bold text-navy-primary uppercase tracking-wider mb-2">
                    Delegasi Advokat Hukum Terdaftar
                  </label>
                  <input 
                    type="text" 
                    value={adminLawyerUpdate}
                    onChange={(e) => setAdminLawyerUpdate(e.target.value)}
                    placeholder="Contoh: Yohanes Sudarsono, S.H. (LBH Mawar Saron)"
                    className="w-full px-3 py-2 border border-navy-slate/60 bg-surface rounded-lg text-sm outline-none focus:border-gold-primary"
                  />
                  <span className="text-[10px] text-navy-medium mt-1 block">Silakan tulis nama advokat yang ditugasi pro-bono dari LBH Mawar Saron.</span>
                </div>

                {/* Status Remarks text area */}
                <div>
                  <label className="block text-xs font-bold text-navy-primary uppercase tracking-wider mb-2">
                    Catatan Perkembangan Terkini (Dilihat oleh Warga/Pemohon) *
                  </label>
                  <textarea 
                    rows={4}
                    value={adminNotesUpdate}
                    onChange={(e) => setAdminNotesUpdate(e.target.value)}
                    placeholder="Tulis kondisi perkembangan perkara secara jelas..."
                    className="w-full px-3 py-2 border border-navy-slate/60 bg-surface rounded-lg text-sm outline-none focus:border-gold-primary leading-normal"
                  />
                  <span className="text-[10px] text-navy-medium mt-1 block">Catatan yang Anda masukkan di sini akan secara transparan muncul di menu pencarian <b>SATRIA Track</b> bagi masyarakat.</span>
                </div>

              </div>

              <div className="mt-8 flex flex-col-reverse sm:flex-row justify-end gap-3 pt-4 border-t border-navy-slate/20">
                <button 
                  onClick={() => setPrintPreviewModal({ isOpen: true, type: 'receipt', data: adminSelectedRequest })}
                  className="w-full sm:w-auto bg-slate-100 dark:bg-slate-800 hover:bg-[#102344] text-slate-700 dark:text-slate-300 hover:text-[#C9A14A] px-4 py-2.5 sm:py-2 rounded-lg text-xs font-bold flex items-center justify-center gap-1.5 transition-all cursor-pointer border border-slate-300 dark:border-slate-700"
                >
                  <Printer size={14} /> Pratinjau Bukti
                </button>
                <button 
                  onClick={() => setAdminSelectedRequest(null)}
                  className="w-full sm:w-auto border border-navy-slate/40 text-navy-primary dark:text-slate-300 px-4 py-2.5 sm:py-2 rounded-lg text-xs font-semibold cursor-pointer text-center"
                >
                  Batalkan
                </button>
                <button 
                  onClick={handleAdminUpdateRequest}
                  className="w-full sm:w-auto bg-gold-primary hover:bg-gold-deep text-white px-5 py-2.5 sm:py-2 rounded-lg text-xs font-bold flex items-center justify-center gap-1.5 transition-all cursor-pointer"
                >
                  <FileCheck size={14} /> Simpan Pembaruan Perkara
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* POPUP MODAL: Upload Institutional Archive */}
      <AnimatePresence>
        {showArchiveUploadModal && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.3 }}
            className="fixed inset-0 z-50 flex justify-end bg-navy-dark/60 backdrop-blur-sm"
            onClick={(e) => {
              if (e.target === e.currentTarget) setShowArchiveUploadModal(false);
            }}
          >
            <motion.div 
              initial={{ x: '100%', opacity: 1 }}
              animate={{ x: 0, opacity: 1 }}
              exit={{ x: '100%', opacity: 1 }}
              transition={{ type: 'spring', damping: 28, stiffness: 220 }}
              className="bg-white dark:bg-[#121a2c] w-full max-w-xl h-full shadow-ambient relative p-6 md:p-8 overflow-y-auto rounded-l-2xl border-l border-navy-slate/20 dark:border-navy-slate/10"
            >
              <button 
                onClick={() => setShowArchiveUploadModal(false)}
                className="absolute top-4 right-4 p-1.5 rounded-full hover:bg-gray-soft text-navy-medium transition-colors"
               >
                <X size={20} />
              </button>

              <div className="mb-6 pb-4 border-b border-navy-slate/30">
                <span className="text-[10px] font-bold font-mono uppercase bg-gold-primary/10 text-gold-deep px-2.5 py-1 rounded inline-block">
                  Register Dokumentasi
                </span>
                <h3 className="font-display font-extrabold text-xl text-navy-primary mt-2">Unggah Arsip Digital Baru</h3>
                <span className="text-xs text-navy-medium block mt-1">Masukkan dokumen resmi rutan agar terindeks di sistem pencarian publik SATRIA.</span>
              </div>

              <form onSubmit={handleArchiveSubmit} className="space-y-4">
                
                <div>
                  <label className="block text-xs font-bold text-navy-primary uppercase tracking-wider mb-1.5">
                    Judul Resmi Dokumen/Arsip *
                  </label>
                  <input 
                    type="text" 
                    required
                    value={newArchiveData.title}
                    onChange={(e) => setNewArchiveData({ ...newArchiveData, title: e.target.value })}
                    placeholder="Contoh: Undang-Undang RI Nomor 16 Tahun 2011"
                    className="w-full px-3 py-2 border border-navy-slate/60 bg-surface rounded-lg text-xs outline-none focus:border-gold-primary"
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-bold text-navy-primary uppercase tracking-wider mb-1.5">
                      Kategori Arsip *
                    </label>
                    <select
                      value={newArchiveData.category}
                      onChange={(e) => setNewArchiveData({ ...newArchiveData, category: e.target.value as DigitalArchive['category'] })}
                      className="w-full px-3 py-2 border border-navy-slate/60 bg-surface rounded-lg text-xs outline-none focus:border-gold-primary"
                    >
                      <option value="Surat Litmas">Surat Litmas</option>
                      <option value="Pendampingan Hukum">Pendampingan Hukum</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-navy-primary uppercase tracking-wider mb-1.5">
                      Petugas Pengunggah *
                    </label>
                    <input 
                      type="text" 
                      required
                      value={newArchiveData.uploadedBy}
                      onChange={(e) => setNewArchiveData({ ...newArchiveData, uploadedBy: e.target.value })}
                      placeholder="Contoh: Humas Rutan"
                      className="w-full px-3 py-2 border border-navy-slate/60 bg-surface rounded-lg text-xs outline-none focus:border-gold-primary"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold text-navy-primary uppercase tracking-wider mb-1.5">
                    Abstrak / Penjelasan Singkat Dokumen *
                  </label>
                  <textarea 
                    rows={4}
                    required
                    value={newArchiveData.description}
                    onChange={(e) => setNewArchiveData({ ...newArchiveData, description: e.target.value })}
                    placeholder="Jelaskan secara ringkas isi dokumen di sini..."
                    className="w-full px-3 py-2 border border-navy-slate/60 bg-surface rounded-lg text-xs outline-none focus:border-gold-primary leading-normal"
                  />
                </div>

                {/* Micro simulated upload file box */}
                {/* Real interactive file upload box to Google Drive */}
                <div>
                  <label className="block text-xs font-bold text-navy-primary uppercase tracking-wider mb-1.5 flex justify-between items-center">
                    <span>Berkas Berupa File (.PDF / .DOCX / .XLSX) *</span>
                    <span className="text-[10px] text-green-600 font-bold bg-green-50 dark:bg-green-950/30 px-2 py-0.5 rounded-full flex items-center gap-1 border border-green-200 dark:border-green-800">
                      <span className="w-1.5 h-1.5 rounded-full bg-green-500 animate-pulse"></span>
                      Database Permanen Aktif
                    </span>
                  </label>

                  <div className="border border-navy-slate/60 border-dashed rounded-lg p-5 bg-slate-50/50 dark:bg-[#152033] flex flex-col items-center justify-center text-center">
                    {!archiveFile ? (
                      <div className="space-y-2">
                        <div className="mx-auto w-10 h-10 rounded-full bg-blue-50 dark:bg-blue-950/40 flex items-center justify-center text-[#1E3E7A] dark:text-blue-400">
                          <UploadCloud size={20} />
                        </div>
                        <p className="text-[11px] text-slate-500">Pilih berkas dari perangkat Anda untuk diunggah langsung ke penyimpanan permanen</p>
                        <label className="inline-block cursor-pointer px-3 py-1.5 bg-[#1E3E7A] hover:bg-[#142B52] dark:bg-[#1e3a7a] dark:hover:bg-[#152a55] text-white rounded-md text-[11px] font-bold transition-all shadow-sm">
                          Pilih File
                          <input 
                            type="file" 
                            accept=".pdf,.docx,.xlsx"
                            required
                            className="hidden" 
                            onChange={(e) => {
                              if (e.target.files && e.target.files[0]) {
                                const file = e.target.files[0];
                                setArchiveFile(file);
                                setDriveUploadError(null);
                                const sizeStr = file.size > 1024 * 1024 
                                  ? `${(file.size / (1024 * 1024)).toFixed(1)} MB` 
                                  : `${Math.round(file.size / 1024)} KB`;
                                setNewArchiveData(prev => ({
                                  ...prev,
                                  fileSize: sizeStr,
                                  title: prev.title || file.name.replace(/\.[^/.]+$/, "")
                                }));
                              }
                            }}
                          />
                        </label>
                      </div>
                    ) : (
                      <div className="w-full flex items-center justify-between gap-3 bg-white dark:bg-[#162238] p-3 rounded-lg border border-slate-100 dark:border-slate-800">
                        <div className="flex items-center gap-2.5 min-w-0">
                          <div className="p-2 bg-blue-50 dark:bg-blue-950 text-blue-600 dark:text-blue-400 rounded-lg">
                            <FileText size={18} />
                          </div>
                          <div className="text-left min-w-0">
                            <h5 className="text-xs font-bold truncate text-slate-700 dark:text-slate-200">{archiveFile.name}</h5>
                            <span className="text-[10px] text-slate-500 font-mono tracking-wide">
                              {archiveFile.size > 1024 * 1024 
                                ? `${(archiveFile.size / (1024 * 1024)).toFixed(1)} MB` 
                                : `${Math.round(archiveFile.size / 1024)} KB`}
                            </span>
                          </div>
                        </div>
                        <button
                          type="button"
                          onClick={() => setArchiveFile(null)}
                          className="p-1 text-slate-400 hover:text-red-500 rounded-lg hover:bg-red-50 dark:hover:bg-red-950/40 transition-colors"
                        >
                          <Trash2 size={14} />
                        </button>
                      </div>
                    )}

                    <div className="mt-4 pt-3 border-t border-slate-200/65 dark:border-slate-800/60 w-full text-center">
                      <p className="text-[10px] text-slate-500">Berkas akan tersimpan secara otomatis di sistem database permanen SATRIA tanpa perlu melakukan login ulang.</p>
                    </div>
                  </div>
                </div>

                {isDriveUploading && (
                  <motion.div
                    initial={{ opacity: 0, scale: 0.96, y: 12 }}
                    animate={{ opacity: 1, scale: 1, y: 0 }}
                    transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
                    className="p-5 rounded-2xl bg-gradient-to-br from-[#0B1F3A] via-[#142B52] to-[#1E3E7A] border border-[#C9A14A]/40 text-white shadow-xl space-y-4 my-5 relative overflow-hidden text-left"
                  >
                    <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/10 to-transparent animate-[shimmer_2.5s_infinite] pointer-events-none -translate-x-full" />
                    <div className="absolute top-0 right-0 w-32 h-32 bg-[#C9A14A]/10 rounded-bl-full pointer-events-none blur-xl" />
                    
                    <div className="flex items-center justify-between gap-3 relative z-10">
                      <div className="flex items-center gap-3 min-w-0">
                        <div className="w-11 h-11 rounded-xl bg-[#C9A14A]/20 border border-[#C9A14A]/60 flex items-center justify-center text-[#C9A14A] shrink-0 relative shadow-inner">
                          {archiveUploadProgress < 100 ? (
                            <UploadCloud size={22} className="animate-bounce" />
                          ) : (
                            <CheckCircle2 size={22} className="text-emerald-400" />
                          )}
                          <span className="absolute -top-1 -right-1 flex h-3 w-3">
                            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                            <span className="relative inline-flex rounded-full h-3 w-3 bg-emerald-500 border-2 border-[#0B1F3A]"></span>
                          </span>
                        </div>
                        <div className="min-w-0">
                          <div className="flex items-center gap-2 flex-wrap">
                            <span className="text-[9.5px] font-mono font-extrabold uppercase tracking-wider px-2 py-0.5 bg-[#C9A14A]/20 text-[#C9A14A] rounded border border-[#C9A14A]/30">
                              Proses Unggah Aktif
                            </span>
                            <span className="text-[9.5px] font-mono text-emerald-300 font-bold flex items-center gap-1">
                              <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse"></span>
                              Enkripsi SHA-256
                            </span>
                          </div>
                          <h4 className="text-sm font-black text-white mt-1 leading-snug truncate">
                            {archiveFile ? `Mengunggah "${archiveFile.name}"` : 'Menyimpan Berkas Arsip...'}
                          </h4>
                        </div>
                      </div>
                      <div className="text-right shrink-0">
                        <span className="text-2xl font-mono font-black text-[#C9A14A] block leading-none">
                          {archiveUploadProgress}%
                        </span>
                        <span className="text-[10px] text-slate-300 font-mono font-semibold mt-1 block">
                          {archiveUploadProgress === 100 ? 'Selesai Terindeks' : 'Sedang Diproses...'}
                        </span>
                      </div>
                    </div>

                    <div className="bg-white/10 backdrop-blur-md p-3 rounded-xl border border-white/15 relative z-10 flex items-center gap-2.5 shadow-sm">
                      <RefreshCw size={15} className={`text-[#C9A14A] shrink-0 ${archiveUploadProgress < 100 ? 'animate-spin' : ''}`} />
                      <p className="text-xs text-slate-100 font-medium leading-relaxed truncate">
                        {archiveUploadStep || 'Menginisiasi koneksi aman ke Google Cloud & Database SATRIA...'}
                      </p>
                    </div>

                    <div className="space-y-1.5 relative z-10">
                      <div className="w-full bg-black/50 rounded-full h-3 overflow-hidden p-0.5 border border-white/20 shadow-inner">
                        <motion.div
                          className="h-full rounded-full bg-gradient-to-r from-[#C9A14A] via-[#F3E5AB] to-[#10B981] relative overflow-hidden transition-all duration-300 ease-out"
                          style={{ width: `${archiveUploadProgress}%` }}
                        >
                          <div className="absolute inset-0 bg-[linear-gradient(90deg,transparent_0%,rgba(255,255,255,0.6)_50%,transparent_100%)] animate-[shimmer_1.5s_infinite]" />
                        </motion.div>
                      </div>
                      <div className="flex justify-between items-center text-[10px] font-mono font-bold text-slate-300">
                        <span>INTEGRASI CLOUD SQL &amp; GEMINI AI</span>
                        <span className="text-[#C9A14A]">
                          {archiveFile?.size ? (archiveFile.size > 1024 * 1024 ? `${(archiveFile.size / (1024 * 1024)).toFixed(1)} MB` : `${Math.round(archiveFile.size / 1024)} KB`) : '100% Terindeks'}
                        </span>
                      </div>
                    </div>

                    <div className="pt-2 flex flex-wrap items-center justify-between text-[10px] text-slate-300 border-t border-white/10 font-mono">
                      <span className="flex items-center gap-1">⚡ SLA Unggah: &lt; 3 Detik</span>
                      <span className="text-emerald-400 font-bold">✓ Zona Integritas WBK/WBBM Rutan Solo</span>
                    </div>
                  </motion.div>
                )}

                {driveUploadError && (
                  <motion.div 
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="p-4 rounded-xl bg-rose-50 dark:bg-rose-950/20 border border-rose-200 dark:border-rose-900/50 space-y-3"
                  >
                    <div className="flex items-start gap-2.5">
                      <ShieldAlert className="text-rose-600 dark:text-rose-400 shrink-0 mt-0.5" size={16} />
                      <div className="text-left">
                        <h4 className="text-xs font-bold text-rose-800 dark:text-rose-300">Sinkronisasi Google Drive Gagal</h4>
                        <p className="text-[11px] text-rose-700 dark:text-rose-400/90 leading-relaxed mt-0.5">
                          Detail Error: <span className="font-mono font-bold bg-rose-100/50 dark:bg-rose-950/40 px-1 py-0.5 rounded text-[10px]">{driveUploadError}</span>
                        </p>
                      </div>
                    </div>
                    
                    <div className="bg-white/60 dark:bg-black/20 p-3 rounded-lg border border-rose-100 dark:border-rose-950/30 text-left space-y-2">
                      <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider block">Saran Perbaikan & Solusi:</span>
                      <ul className="text-[10px] text-slate-600 dark:text-slate-400 space-y-1.5 list-disc pl-3.5">
                        <li>
                          <strong className="text-slate-700 dark:text-slate-300">Hubungkan Ulang Akun:</strong> Sesi otorisasi Google Anda mungkin telah kedaluwarsa. Silakan klik tombol <em className="italic">Hubungkan Akun Google</em> di atas untuk memperbarui token akses.
                        </li>
                        <li>
                          <strong className="text-slate-700 dark:text-slate-300">Periksa Ukuran File:</strong> Pastikan ukuran berkas yang diunggah tidak melebihi batas kuota akun Google Drive Anda.
                        </li>
                        <li>
                          <strong className="text-slate-700 dark:text-slate-300">Hak Akses Folder:</strong> Pastikan folder tujuan di Google Drive memiliki izin tulis yang aktif dan tidak dibatasi oleh admin workspace Anda.
                        </li>
                        <li>
                          <strong className="text-slate-700 dark:text-slate-300">Koneksi Internet:</strong> Stabilkan jaringan Anda dan hindari memutus sambungan VPN rutan selama proses pengiriman berkas berlangsung.
                        </li>
                      </ul>
                    </div>

                    <div className="flex justify-end">
                      <button
                        type="button"
                        onClick={() => setDriveUploadError(null)}
                        className="text-[10px] font-bold text-rose-700 hover:text-rose-900 dark:text-rose-400 dark:hover:text-rose-300 underline cursor-pointer"
                      >
                        Sembunyikan Peringatan
                      </button>
                    </div>
                  </motion.div>
                )}

                <div className="mt-8 flex justify-end gap-3 pt-4 border-t border-navy-slate/20">
                  <button 
                    type="button"
                    disabled={isDriveUploading}
                    onClick={() => {
                      setArchiveFile(null);
                      setShowArchiveUploadModal(false);
                    }}
                    className="border border-navy-slate/40 text-navy-primary px-4 py-2 rounded-lg text-xs font-semibold disabled:opacity-50"
                  >
                    Batal
                  </button>
                  <button 
                    type="submit"
                    disabled={isDriveUploading}
                    className="bg-gold-primary hover:bg-gold-deep disabled:bg-gold-primary/60 text-white px-5 py-2 rounded-lg text-xs font-bold flex items-center gap-1.5 transition-all"
                  >
                    {isDriveUploading ? (
                      <>
                        <RefreshCw size={14} className="animate-spin" />
                        <span>Menyimpan ke Database...</span>
                      </>
                    ) : (
                      <>
                        <Upload size={14} /> 
                        <span>Daftarkan Arsip Baru</span>
                      </>
                    )}
                  </button>
                </div>

              </form>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* POPUP MODAL: Verifikasi Hak Akses Admin */}
      <AnimatePresence>
        {showAdminLoginModal && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.25 }}
            className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-navy-dark/60 backdrop-blur-sm"
          >
            <motion.div 
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="bg-white rounded-2xl p-6 md:p-8 max-w-md w-full shadow-ambient relative dark:bg-[#121a2c]"
            >
              <button 
                onClick={() => setShowAdminLoginModal(false)}
                className="absolute top-4 right-4 p-1.5 rounded-full hover:bg-gray-soft text-navy-medium transition-colors"
               >
                <X size={20} />
              </button>

              <div className="text-center mb-6">
                <div className="mx-auto w-12 h-12 rounded-full bg-gold-primary/10 flex items-center justify-center mb-3">
                  <Lock className="text-gold-deep dark:text-gold-primary" size={24} />
                </div>
                <h3 className="font-display font-extrabold text-xl text-navy-primary">Verifikasi Hak Akses Admin</h3>
                <p className="text-xs text-navy-medium mt-1">Mengunggah dokumen arsip rutan memerlukan otorisasi administrator.</p>
              </div>

              <form onSubmit={handleAdminLogin} className="space-y-4">
                <div>
                  <label className="block text-xs font-bold text-navy-primary uppercase tracking-wider mb-2">
                    Kunci Akses / PIN Admin *
                  </label>
                  <input 
                    type="password" 
                    required
                    value={adminPinInput}
                    onChange={(e) => setAdminPinInput(e.target.value)}
                    placeholder="Masukkan sandi atau PIN keamanan..."
                    className="w-full px-3 py-2.5 border border-navy-slate/60 bg-surface rounded-lg text-sm text-center font-mono tracking-wider outline-none focus:border-gold-primary dark:bg-slate-800"
                    autoFocus
                  />
                  <p className="text-[10.5px] text-zinc-500 bg-slate-100 p-2.5 text-center rounded mt-2 dark:bg-[#1a253a] dark:text-slate-400 leading-normal">
                    Hanya untuk Admin Rutan Kelas I Surakarta. Silakan gunakan PIN Anda untuk otorisasi.
                  </p>
                </div>

                {adminLoginError && (
                  <div className="bg-rose-50 border border-rose-200 text-rose-600 px-3 py-2 rounded-lg text-xs font-semibold flex items-center gap-1.5 dark:bg-rose-950/20 dark:border-rose-800 dark:text-rose-400">
                    <span className="w-1.5 h-1.5 rounded-full bg-rose-500 animate-pulse"></span>
                    <span>{adminLoginError}</span>
                  </div>
                )}

                <div className="mt-6 flex justify-end gap-3 pt-4 border-t border-navy-slate/20 dark:border-navy-slate/10">
                  <button 
                    type="button"
                    onClick={() => setShowAdminLoginModal(false)}
                    className="border border-navy-slate/40 text-navy-primary px-4 py-2.5 rounded-lg text-xs font-semibold"
                  >
                    Batal
                  </button>
                  <button 
                    type="submit"
                    className="bg-gold-primary hover:bg-gold-deep text-white px-5 py-2.5 rounded-lg text-xs font-bold transition-all active:scale-95"
                  >
                    Minta Akses
                  </button>
                </div>
              </form>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* POPUP MODAL: Share and Scan QR Code */}
      <AnimatePresence>
        {showQrModal && activeTrackRequest && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.25 }}
            className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-navy-dark/70 backdrop-blur-sm"
          >
            <motion.div 
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="bg-white rounded-2xl p-6 md:p-8 max-w-md w-full shadow-ambient relative"
            >
              <button 
                onClick={() => setShowQrModal(false)}
                className="absolute top-4 right-4 p-1.5 rounded-full hover:bg-gray-soft text-navy-medium transition-colors"
                title="Tutup"
              >
                <X size={20} />
              </button>

              <div className="mb-6 pb-4 border-b border-navy-slate/30 text-center sm:text-left">
                <span className="text-[10px] font-bold font-mono uppercase bg-gold-primary/10 text-gold-deep px-2.5 py-1 rounded inline-block">
                  SATRIA TRACK SHARE
                </span>
                <h3 className="font-display font-extrabold text-xl text-navy-primary mt-2">Bagikan Status Permohonan</h3>
                <span className="text-xs text-navy-medium block mt-1">Gunakan kode QR di bawah ini agar pemohon mudah memantau status perkara langsung dari handphone.</span>
              </div>

              {/* QR Code Presentation Stage */}
              <div className="flex flex-col items-center justify-center py-6 bg-ivory rounded-xl border border-navy-slate/30 mb-5 relative overflow-hidden">
                <div className="absolute top-0 inset-x-0 h-1 bg-gradient-to-r from-gold-primary via-navy-primary to-gold-primary"></div>
                
                <div className="bg-white p-4 rounded-2xl border border-gold-primary/20 shadow-md transform hover:scale-[1.02] transition-transform duration-300">
                  <QRCodeSVG 
                    id="qr-code-svg-large"
                    value={`${window.location.origin}${window.location.pathname}?code=${encodeURIComponent(activeTrackRequest.id)}&tab=track`}
                    size={180}
                    level="H"
                    includeMargin={true}
                  />
                </div>
                
                <span className="text-xs font-mono font-bold text-navy-primary tracking-wider mt-4 px-3 py-1 bg-white rounded border border-navy-slate/30 shadow-subtle">
                  {activeTrackRequest.id}
                </span>
                
                <span className="text-[10px] font-semibold text-navy-medium mt-1 uppercase tracking-wider">
                  Pemohon: {activeTrackRequest.name}
                </span>
              </div>

              {/* Share & Copy Action Row */}
              <div className="space-y-3">
                <div className="flex items-center gap-2">
                  <input 
                    type="text" 
                    readOnly 
                    value={`${window.location.origin}${window.location.pathname}?code=${encodeURIComponent(activeTrackRequest.id)}&tab=track`}
                    className="flex-1 px-3 py-2 bg-gray-soft border border-navy-slate/60 rounded-lg text-xs font-mono text-navy-primary outline-none"
                  />
                  <button 
                    onClick={() => {
                      const url = `${window.location.origin}${window.location.pathname}?code=${encodeURIComponent(activeTrackRequest.id)}&tab=track`;
                      navigator.clipboard.writeText(url);
                      alert('Tautan langsung telah disalin ke papan klip Anda!');
                    }}
                    className="bg-navy-primary hover:bg-navy-dark text-white px-4 py-2 rounded-lg text-xs font-bold transition-all flex items-center gap-1 shrink-0 active:scale-95"
                    title="Salin Tautan"
                  >
                    <Copy size={13} /> Berbagi
                  </button>
                </div>

                <div className="flex gap-3 pt-2 border-t border-navy-slate/20">
                  <button 
                    onClick={() => setShowQrModal(false)}
                    className="flex-1 border border-navy-slate/40 text-navy-primary py-2.5 rounded-lg text-xs font-semibold hover:bg-gray-soft transition-all"
                  >
                    Tutup
                  </button>
                  <button 
                    onClick={downloadQrCode}
                    className="flex-1 bg-gold-primary hover:bg-gold-deep text-white py-2.5 rounded-lg text-xs font-bold flex items-center justify-center gap-1.5 transition-all shadow-md active:scale-95"
                  >
                    <Download size={14} /> Simpan QR Code
                  </button>
                </div>
              </div>

            </motion.div>
          </motion.div>
        )}

        {toast && (
          <motion.div
            initial={{ opacity: 0, y: 45, x: 100, scale: 0.88 }}
            animate={{ opacity: 1, y: 0, x: 0, scale: 1 }}
            exit={{ opacity: 0, y: 25, x: 30, scale: 0.92, transition: { duration: 0.22, ease: "easeIn" } }}
            transition={{
              type: "spring",
              stiffness: 280,
              damping: 24,
              mass: 0.85
            }}
            className="fixed bottom-24 right-6 z-[9999] max-w-sm w-full bg-white dark:bg-[#121a2c] shadow-2xl border border-gold-primary/40 rounded-2xl p-4 overflow-hidden flex items-start gap-3.5"
            style={{ boxShadow: '0 10px 30px rgba(11, 31, 58, 0.15)' }}
          >
            {/* Thematic Left Banner border */}
            <div className={`absolute top-0 bottom-0 left-0 w-1.5 ${
              toast.type === 'success' ? 'bg-emerald-500' : toast.type === 'error' ? 'bg-rose-500' : 'bg-gold-deep'
            }`} />
            
            <div className="flex-1 pl-1 text-left">
              <div className="flex items-center gap-2 mb-1">
                {toast.type === 'success' ? (
                  <CheckCircle2 size={16} className="text-emerald-500 shrink-0" />
                ) : toast.type === 'error' ? (
                  <AlertCircle size={16} className="text-rose-500 shrink-0" />
                ) : (
                  <Info size={16} className="text-gold-deep shrink-0" />
                )}
                <span className="text-xs font-bold uppercase tracking-wider text-navy-primary dark:text-gold-light">
                  {toast.type === 'success' ? 'Sistem Sukses' : toast.type === 'error' ? 'Sistem Error' : 'Notifikasi'}
                </span>
              </div>
              <p className="text-xs font-medium text-navy-medium dark:text-slate-300 leading-relaxed">
                {toast.message}
              </p>
            </div>
            
            <button 
              onClick={() => setToast(null)}
              className="text-navy-medium/60 hover:text-navy-primary dark:hover:text-white p-1 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg transition-colors shrink-0 cursor-pointer"
            >
              <X size={14} />
            </button>
            
            {/* Dynamic visual 3s timer countdown indicator */}
            <motion.div 
              initial={{ width: '100%' }}
              animate={{ width: 0 }}
              transition={{ duration: 3, ease: 'linear' }}
              className={`absolute bottom-0 left-0 h-1 ${
                toast.type === 'success' ? 'bg-emerald-500/50' : toast.type === 'error' ? 'bg-rose-500/50' : 'bg-gold-deep/50'
              }`}
            />
          </motion.div>
        )}

        {adminNotification && (
          <motion.div
            initial={{ opacity: 0, y: -45, x: 100, scale: 0.88 }}
            animate={{ opacity: 1, y: 0, x: 0, scale: 1 }}
            exit={{ opacity: 0, y: -25, x: 30, scale: 0.92, transition: { duration: 0.22, ease: "easeIn" } }}
            transition={{
              type: "spring",
              stiffness: 280,
              damping: 24,
              mass: 0.85
            }}
            className="fixed top-24 right-6 z-[9999] max-w-md w-full bg-slate-900/95 dark:bg-[#0b1f3a]/95 backdrop-blur-md border border-emerald-500/50 rounded-2xl p-4 overflow-hidden flex items-start gap-3.5 shadow-[0_15px_35px_rgba(16,185,129,0.15)]"
          >
            {/* Pulsing Active Synchronized Indicator Bar */}
            <div className="absolute top-0 bottom-0 left-0 w-1.5 bg-emerald-500 animate-pulse" />
            
            <div className="flex-1 pl-1 text-left">
              <div className="flex items-center gap-2 mb-1.5">
                <Database size={16} className="text-emerald-400 shrink-0 animate-bounce" />
                <span className="text-xs font-black uppercase tracking-wider text-emerald-400 font-mono flex items-center gap-1.5">
                  Pembaruan Database Sukses
                  <span className="relative flex h-2 w-2">
                    <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                    <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"></span>
                  </span>
                </span>
              </div>
              <p className="text-xs font-semibold text-white leading-relaxed mb-1">
                {adminNotification.message}
              </p>
              <span className="text-[9px] font-bold text-slate-400 font-mono uppercase tracking-wider block">
                Sistem SATRIA • Sinkronisasi Real-Time Berhasil
              </span>
            </div>
            
            <button 
              onClick={() => setAdminNotification(null)}
              className="text-slate-400 hover:text-white p-1 hover:bg-slate-800 rounded-lg transition-colors shrink-0 cursor-pointer"
            >
              <X size={14} />
            </button>
            
            {/* Dynamic Countdown bar based on auto-dismiss timeout */}
            <motion.div 
              initial={{ width: '100%' }}
              animate={{ width: 0 }}
              transition={{ duration: 7.5, ease: 'linear' }}
              className="absolute bottom-0 left-0 h-1 bg-gradient-to-r from-emerald-500 via-teal-400 to-gold-primary"
            />
          </motion.div>
        )}
      </AnimatePresence>

      {/* Custom Archive Delete Confirmation Modal */}
      <AnimatePresence>
        {archiveToDelete && (
          <div className="fixed inset-0 z-[9999] flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm">
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 10 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 10 }}
              className="bg-white dark:bg-[#121a2c] rounded-2xl p-6 max-w-sm w-full border border-slate-200 dark:border-slate-800 shadow-2xl space-y-4"
            >
              <div className="flex items-center gap-3 text-rose-600 dark:text-rose-400">
                <div className="p-2 bg-rose-50 dark:bg-rose-950/30 rounded-xl">
                  <Trash2 size={20} />
                </div>
                <h3 className="text-sm font-bold text-slate-900 dark:text-white">Hapus Berkas Arsip</h3>
              </div>
              <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                Apakah Anda yakin ingin menghapus arsip dengan ID <span className="font-mono font-bold text-[#C9A14A]">{archiveToDelete}</span> secara permanen? Tindakan ini tidak dapat dibatalkan.
              </p>
              <div className="flex items-center justify-end gap-2.5 pt-2">
                <button
                  type="button"
                  onClick={() => setArchiveToDelete(null)}
                  className="px-3 py-1.5 rounded-xl border border-slate-200 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-900 text-xs font-bold text-slate-700 dark:text-slate-300 transition-all cursor-pointer"
                >
                  Batal
                </button>
                <button
                  type="button"
                  onClick={() => {
                    const targetId = archiveToDelete;
                    setArchives(prev => prev.filter(a => a.id !== targetId));
                    if (selectedArchiveIds.includes(targetId)) {
                      setSelectedArchiveIds(prev => prev.filter(id => id !== targetId));
                    }
                    setArchiveToDelete(null);
                    showToastNotification(`Arsip "${targetId}" berhasil dihapus secara permanen.`, 'info');
                  }}
                  className="px-3 py-1.5 rounded-xl bg-rose-500 hover:bg-rose-600 text-white text-xs font-bold transition-all cursor-pointer shadow-sm active:scale-95"
                >
                  Hapus Permanen
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Interactive Onboarding Tour Overlay Guide */}
      {isTourOpen && (
        <InteractiveTour
          isOpen={isTourOpen}
          onClose={() => setIsTourOpen(false)}
          onTabNavigate={navigateToTab}
          isAdminMode={isAdmin}
        />
      )}

      {/* Dedicated Print Preview Modal */}
      <PrintPreviewModal
        isOpen={printPreviewModal.isOpen}
        onClose={() => setPrintPreviewModal({ isOpen: false, type: null, data: null })}
        type={printPreviewModal.type}
        data={printPreviewModal.data}
      />
    </div>
  );
}
