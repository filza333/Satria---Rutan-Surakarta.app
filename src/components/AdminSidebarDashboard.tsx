import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Gavel, 
  FolderOpen, 
  Activity, 
  LayoutDashboard, 
  User, 
  Briefcase, 
  Heart, 
  FileText, 
  FileCheck, 
  Calendar, 
  Database, 
  Award,
  Lock,
  Menu,
  X,
  ArrowLeft,
  LogOut
} from 'lucide-react';
import { LegalAidRequest, DigitalArchive, RequestStatus } from '../types';
import AdminOverviewTab from './AdminOverviewTab';
import AdminRequestsTab from './AdminRequestsTab';
import AdminArchivesTab from './AdminArchivesTab';
import DampakSatriaTab from './DampakSatriaTab';
import SurveiIKMTab from './SurveiIKMTab';

const wayangAvatar = new URL('../assets/images/wayang_character_avatar_1781514022969.jpg', import.meta.url).href;

interface AdminSidebarDashboardProps {
  satriaNavbarLogo?: string;
  requests: LegalAidRequest[];
  setRequests: React.Dispatch<React.SetStateAction<LegalAidRequest[]>>;
  totalRequests: number;
  statusCounts: {
    Verifikasi: number;
    'Koordinasi LBH': number;
    Pendampingan: number;
    Selesai: number;
  };
  getPercentage: (count: number) => number;
  currentTime: string;
  theme: string;
  setTheme: (theme: string) => void;
  isAdmin: boolean;
  setIsAdmin: (isAdmin: boolean) => void;
  
  // Search & Filter
  dashboardSearchText: string;
  setDashboardSearchText: (text: string) => void;
  dashboardFilterStatus: string;
  setDashboardFilterStatus: (status: string) => void;
  handleExportToExcel: () => void;
  isDashboardLoading: boolean;
  
  // Archive Digital
  archives: DigitalArchive[];
  setArchives: React.Dispatch<React.SetStateAction<DigitalArchive[]>>;
  archiveFilterCat: string;
  setArchiveFilterCat: (cat: string) => void;
  archiveSearchText: string;
  setArchiveSearchText: (text: string) => void;
  
  // Custom Modals / Selection
  setAdminSelectedRequest: (req: LegalAidRequest | null) => void;
  setAdminStatusUpdate: (status: RequestStatus) => void;
  setAdminNotesUpdate: (notes: string) => void;
  setAdminLawyerUpdate: (lawyer: string) => void;
  recentlyUpdatedId: string | null;
  recentlyAddedId?: string | null;
  getStatusGlowColor: (status: RequestStatus) => string;
  
  // Sheet sync handles
  handleImportRequests: (imported: LegalAidRequest[]) => void;
  handleArchiveDriveFile: (driveFileWebUrl: string) => void;
  
  // Email logs
  emailLogs: any[];
  setSelectedMailLog: (log: any) => void;
  auditLogs: any[];
  adminPin: string;
  setAdminPin: (pin: string) => void;
  logActivityOnServer: (action: string, details: string) => Promise<void>;
  sessionUser?: any;
  onOpenPrintPreview?: (type: 'receipt' | 'audit_log' | 'archive', data: any) => void;
  ikmEntries?: any[];
  setActiveTab?: (tab: string) => void;
}

export default function AdminSidebarDashboard({
  satriaNavbarLogo,
  requests,
  totalRequests,
  statusCounts,
  currentTime,
  theme,
  setTheme,
  isAdmin,
  setIsAdmin,
  dashboardSearchText,
  setDashboardSearchText,
  dashboardFilterStatus,
  setDashboardFilterStatus,
  handleExportToExcel,
  isDashboardLoading,
  archives,
  archiveFilterCat,
  setArchiveFilterCat,
  archiveSearchText,
  setArchiveSearchText,
  setAdminSelectedRequest,
  setAdminStatusUpdate,
  setAdminNotesUpdate,
  setAdminLawyerUpdate,
  recentlyUpdatedId,
  recentlyAddedId,
  getStatusGlowColor,
  handleImportRequests,
  handleArchiveDriveFile,
  auditLogs,
  adminPin,
  setAdminPin,
  logActivityOnServer,
  sessionUser,
  onOpenPrintPreview,
  ikmEntries,
  setActiveTab
}: AdminSidebarDashboardProps) {
  const actorName = sessionUser ? (sessionUser.name || sessionUser.email) : (isAdmin ? 'Admin Koordinator (PIN Akses)' : 'Petugas SATRIA');

  // Navigation State
  const [sidebarTab, setSidebarTab] = useState<string>('dashboard');
  const [mobileMenuOpen, setMobileMenuOpen] = useState<boolean>(false);
  
  // Workspace/Google Sync Loading Tracker state
  const [isWorkspaceSyncing, setIsWorkspaceSyncing] = useState<boolean>(false);
  
  // States for Monday Backup warning
  const [backupReminderDismissed, setBackupReminderDismissed] = useState<boolean>(false);

  // States for custom logout confirmation dialog
  const [showLogoutConfirm, setShowLogoutConfirm] = useState<boolean>(false);

  // States for changing Admin PIN
  const [currentPin, setCurrentPin] = useState<string>('');
  const [newPin, setNewPin] = useState<string>('');
  const [confirmNewPin, setConfirmNewPin] = useState<string>('');
  const [pinChangeError, setPinChangeError] = useState<string>('');
  const [pinChangeSuccess, setPinChangeSuccess] = useState<string>('');

  const handlePinChangeSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setPinChangeError('');
    setPinChangeSuccess('');

    if (!currentPin.trim() || !newPin.trim() || !confirmNewPin.trim()) {
      setPinChangeError('Semua kolom wajib diisi.');
      return;
    }

    if (currentPin.trim() !== adminPin) {
      setPinChangeError('PIN Akses Admin saat ini tidak cocok.');
      return;
    }

    if (newPin.trim().length < 4) {
      setPinChangeError('PIN baru harus berisi minimal 4 karakter.');
      return;
    }

    if (newPin.trim() === currentPin.trim()) {
      setPinChangeError('PIN baru tidak boleh sama dengan PIN saat ini.');
      return;
    }

    if (newPin.trim() !== confirmNewPin.trim()) {
      setPinChangeError('Konfirmasi PIN baru tidak sesuai.');
      return;
    }

    try {
      const updatedPin = newPin.trim();
      setAdminPin(updatedPin);
      localStorage.setItem('satria_custom_admin_pin', updatedPin);
      
      await logActivityOnServer('Ubah PIN Admin', 'Berhasil memperbarui PIN akses administrasi koordinator.');
      
      setPinChangeSuccess('Sandi PIN Akses Admin berhasil diperbarui!');
      setCurrentPin('');
      setNewPin('');
      setConfirmNewPin('');
    } catch (err) {
      setPinChangeError('Gagal memperbarui PIN. Silakan coba lagi.');
    }
  };

  const handleLocalBackupDownload = () => {
    try {
      const today = new Date().toISOString().split('T')[0];
      const backupData = {
        application: "SATRIA SURAKARTA (ADMIN MANUAL BACKUP)",
        author: "Admin Koordinator",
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
      
      alert(`Cadangan manual berhasil dibuat! Sebanyak ${requests.length} berkas permohonan bantuan hukum disalin dengan aman.`);
    } catch (error) {
      console.error("Backup download error", error);
      alert("Gagal melakukan unduh cadangan.");
    }
  };

  const handleNavigateTab = (tab: string, filterStatus?: string) => {
    setSidebarTab(tab);
    if (filterStatus) {
      setDashboardFilterStatus(filterStatus);
    }
    setMobileMenuOpen(false);
  };

  const selectArchiveDoc = (categoryDocs: string) => {
    setArchiveFilterCat(categoryDocs);
    setSidebarTab('arsip');
    setMobileMenuOpen(false);
  };

  const renderSidebarContent = () => (
    <>
      <div className="flex flex-col flex-1 overflow-y-auto">
        {/* Brand header with Gold wayang logo */}
        <div className="p-6 border-b border-[#142B52] dark:border-navy-slate/20 flex items-center gap-3.5">
          <div className="w-11 h-11 rounded-full bg-white flex items-center justify-center p-1 border-2 border-[#C9A14A] overflow-hidden">
            <img 
              src={satriaNavbarLogo || "https://lh3.googleusercontent.com/aida-public/AB6AXuAaX4-5D2ONMe6PsEpFD6T7wzllIEZwKu9adxPzO2eygbFOSDa0Ag8ePdXZlKqWKAYIDCRZwGOI28cqqauktx0wdtP-LhLPe-A09Ujto0jPSnhtAaeuPAzEyeKKM0J3sHXgPd_ZNkblktJLqKWYh7IxDNWyoV-vtFR7QbTB482rZ2Rp751_Buoyo6p7BvdCFMhYt6esxke9wVU-GsFOuTnj-UwF3zlZWAPoa7_3B73k1SJlGg1A6QyYnwremow-B2tSrRI4TRm_2tcs"} 
              alt="SATRIA Emblem" 
              className="w-full h-full object-contain"
              referrerPolicy="no-referrer"
            />
          </div>
          <div>
            <span className="font-display text-xl font-black text-[#C9A14A] tracking-wider block">SATRIA</span>
            <span className="text-[9px] font-semibold text-slate-400 dark:text-slate-500 leading-tight block">Sistem Administrasi Terpadu<br/>Registrasi, Informasi &amp; Arsip</span>
          </div>
        </div>

        {/* Sidebar Menu Scroll Area */}
        <nav className="p-4 space-y-6 flex-1 text-xs">
          {/* Nav Item: Main Dashboard */}
          <div>
            <button
              onClick={() => handleNavigateTab('dashboard')}
              className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl font-bold border-none cursor-pointer relative overflow-hidden bg-transparent transition-colors duration-200 ${
                sidebarTab === 'dashboard' 
                  ? 'text-white' 
                  : 'text-slate-400 hover:text-white hover:bg-[#102344]'
              }`}
            >
              {sidebarTab === 'dashboard' && (
                <motion.div
                  layoutId="sidebarActiveBg"
                  className="absolute inset-0 bg-[#142B52] border-l-4 border-[#C9A14A] z-0"
                  transition={{ type: "spring", stiffness: 355, damping: 28 }}
                  style={{ borderRadius: 'inherit' }}
                />
              )}
              <div className="flex items-center gap-3 relative z-10">
                <LayoutDashboard size={15} className={sidebarTab === 'dashboard' ? 'text-[#C9A14A]' : ''} />
                <span className="uppercase tracking-wider">Dashboard Utama</span>
              </div>
            </button>
          </div>

          {/* Menu Group 1: DATA LAYANAN */}
          <div className="space-y-1.5">
            <span className="px-4 text-[10px] font-black text-slate-500 uppercase tracking-widest block mb-2">DATA LAYANAN</span>
            <button
              onClick={() => handleNavigateTab('bakulan_gratis', 'Koordinasi LBH')}
              className={`w-full flex items-center justify-between px-4 py-2.5 rounded-lg border-none cursor-pointer bg-transparent relative overflow-hidden transition-colors duration-200 ${
                sidebarTab === 'bakulan_gratis' && dashboardFilterStatus === 'Koordinasi LBH' 
                  ? 'text-white font-bold' 
                  : 'text-slate-400 hover:text-white hover:bg-[#102344]'
              }`}
            >
              {sidebarTab === 'bakulan_gratis' && dashboardFilterStatus === 'Koordinasi LBH' && (
                <motion.div
                  layoutId="sidebarActiveBg"
                  className="absolute inset-0 bg-[#142B52] border-l-4 border-[#C9A14A] z-0"
                  transition={{ type: "spring", stiffness: 355, damping: 28 }}
                  style={{ borderRadius: 'inherit' }}
                />
              )}
              <div className="flex items-center gap-3 relative z-10">
                <User size={14} className="text-[#C9A14A]" />
                <span>PK Bapas (Litmas)</span>
              </div>
              <span className="font-mono text-[9px] font-bold bg-[#1d3c6d] text-[#C9A14A] px-1.5 py-0.5 rounded-full relative z-10">{statusCounts['Koordinasi LBH']}</span>
            </button>
            
            <button
              onClick={() => handleNavigateTab('bakulan_gratis', 'Pendampingan')}
              className={`w-full flex items-center justify-between px-4 py-2.5 rounded-lg border-none cursor-pointer bg-transparent relative overflow-hidden transition-colors duration-200 ${
                sidebarTab === 'bakulan_gratis' && dashboardFilterStatus === 'Pendampingan' 
                  ? 'text-white font-bold' 
                  : 'text-slate-400 hover:text-white hover:bg-[#102344]'
              }`}
            >
              {sidebarTab === 'bakulan_gratis' && dashboardFilterStatus === 'Pendampingan' && (
                <motion.div
                  layoutId="sidebarActiveBg"
                  className="absolute inset-0 bg-[#142B52] border-l-4 border-[#C9A14A] z-0"
                  transition={{ type: "spring", stiffness: 355, damping: 28 }}
                  style={{ borderRadius: 'inherit' }}
                />
              )}
              <div className="flex items-center gap-3 relative z-10">
                <Briefcase size={14} className="text-[#C9A14A]" />
                <span>Pendampingan Advokat</span>
              </div>
              <span className="font-mono text-[9px] font-bold bg-[#1d3c6d] text-[#C9A14A] px-1.5 py-0.5 rounded-full relative z-10">{statusCounts.Pendampingan}</span>
            </button>

            <button
              onClick={() => handleNavigateTab('bakulan_gratis', 'Semua')}
              className={`w-full flex items-center justify-between px-4 py-2.5 rounded-lg border-none cursor-pointer bg-transparent relative overflow-hidden transition-colors duration-200 ${
                sidebarTab === 'bakulan_gratis' && dashboardFilterStatus === 'Semua' 
                  ? 'text-white font-bold' 
                  : 'text-slate-400 hover:text-white hover:bg-[#102344]'
              }`}
            >
              {sidebarTab === 'bakulan_gratis' && dashboardFilterStatus === 'Semua' && (
                <motion.div
                  layoutId="sidebarActiveBg"
                  className="absolute inset-0 bg-[#142B52] border-l-4 border-[#C9A14A] z-0"
                  transition={{ type: "spring", stiffness: 355, damping: 28 }}
                  style={{ borderRadius: 'inherit' }}
                />
              )}
              <div className="flex items-center gap-3 relative z-10">
                <Heart size={14} className="text-[#C9A14A] animate-pulse" />
                <span>BAKULAN GRATIS</span>
              </div>
              <span className="font-mono text-[9px] font-bold bg-amber-500 text-slate-900 px-1.5 py-0.5 rounded-full relative z-10">{totalRequests}</span>
            </button>
          </div>

          {/* Menu Group 2: ARSIP DIGITAL */}
          <div className="space-y-1.5">
            <span className="px-4 text-[10px] font-black text-slate-500 uppercase tracking-widest block mb-2">ARSIP DIGITAL</span>
            <button
              onClick={() => selectArchiveDoc('Arsip Litmas')}
              className={`w-full flex items-center gap-3 px-4 py-2.5 rounded-lg border-none cursor-pointer bg-transparent relative overflow-hidden transition-colors duration-200 ${
                sidebarTab === 'arsip' && archiveFilterCat === 'Arsip Litmas' 
                  ? 'text-white font-bold' 
                  : 'text-slate-400 hover:text-white hover:bg-[#102344]'
              }`}
            >
              {sidebarTab === 'arsip' && archiveFilterCat === 'Arsip Litmas' && (
                <motion.div
                  layoutId="sidebarActiveBg"
                  className="absolute inset-0 bg-[#142B52] border-l-4 border-[#C9A14A] z-0"
                  transition={{ type: "spring", stiffness: 355, damping: 28 }}
                  style={{ borderRadius: 'inherit' }}
                />
              )}
              <div className="flex items-center gap-3 relative z-10">
                <FileText size={14} className="text-slate-400" />
                <span>Surat Tugas PK Bapas</span>
              </div>
            </button>
            <button
              onClick={() => selectArchiveDoc('Dokumen Hukum')}
              className={`w-full flex items-center gap-3 px-4 py-2.5 rounded-lg border-none cursor-pointer bg-transparent relative overflow-hidden transition-colors duration-200 ${
                sidebarTab === 'arsip' && archiveFilterCat === 'Dokumen Hukum' 
                  ? 'text-white font-bold' 
                  : 'text-slate-400 hover:text-white hover:bg-[#102344]'
              }`}
            >
              {sidebarTab === 'arsip' && archiveFilterCat === 'Dokumen Hukum' && (
                <motion.div
                  layoutId="sidebarActiveBg"
                  className="absolute inset-0 bg-[#142B52] border-l-4 border-[#C9A14A] z-0"
                  transition={{ type: "spring", stiffness: 355, damping: 28 }}
                  style={{ borderRadius: 'inherit' }}
                />
              )}
              <div className="flex items-center gap-3 relative z-10">
                <FileCheck size={14} className="text-slate-400" />
                <span>Surat Kuasa Advokat</span>
              </div>
            </button>
            <button
              onClick={() => selectArchiveDoc('Semua')}
              className={`w-full flex items-center gap-3 px-4 py-2.5 rounded-lg border-none cursor-pointer bg-transparent relative overflow-hidden transition-colors duration-200 ${
                sidebarTab === 'arsip' && archiveFilterCat === 'Semua' 
                  ? 'text-white font-bold' 
                  : 'text-slate-400 hover:text-white hover:bg-[#102344]'
              }`}
            >
              {sidebarTab === 'arsip' && archiveFilterCat === 'Semua' && (
                <motion.div
                  layoutId="sidebarActiveBg"
                  className="absolute inset-0 bg-[#142B52] border-l-4 border-[#C9A14A] z-0"
                  transition={{ type: "spring", stiffness: 355, damping: 28 }}
                  style={{ borderRadius: 'inherit' }}
                />
              )}
              <div className="flex items-center gap-3 relative z-10">
                <FolderOpen size={14} className="text-slate-400" />
                <span>Dokumen Lainnya</span>
              </div>
            </button>
          </div>

          {/* Menu Group 3: PELAPORAN */}
          <div className="space-y-1.5">
            <span className="px-4 text-[10px] font-black text-slate-500 uppercase tracking-widest block mb-2">PELAPORAN &amp; MONITOR</span>
            <button
              onClick={() => handleNavigateTab('survei')}
              className={`w-full flex items-center gap-3 px-4 py-2.5 rounded-lg border-none cursor-pointer bg-transparent relative overflow-hidden transition-colors duration-200 ${
                sidebarTab === 'survei' 
                  ? 'text-white font-bold' 
                  : 'text-slate-400 hover:text-white hover:bg-[#102344]'
              }`}
            >
              {sidebarTab === 'survei' && (
                <motion.div
                  layoutId="sidebarActiveBg"
                  className="absolute inset-0 bg-[#142B52] border-l-4 border-[#C9A14A] z-0"
                  transition={{ type: "spring", stiffness: 355, damping: 28 }}
                  style={{ borderRadius: 'inherit' }}
                />
              )}
              <div className="flex items-center gap-3 relative z-10">
                <Award size={14} className="text-[#C9A14A]" />
                <span>Survei Kepuasan</span>
              </div>
            </button>
            <button
              onClick={() => handleNavigateTab('dampak_satria')}
              className={`w-full flex items-center gap-3 px-4 py-2.5 rounded-lg border-none cursor-pointer bg-transparent relative overflow-hidden transition-colors duration-200 ${
                sidebarTab === 'dampak_satria' 
                  ? 'text-white font-bold' 
                  : 'text-slate-400 hover:text-white hover:bg-[#102344]'
              }`}
            >
              {sidebarTab === 'dampak_satria' && (
                <motion.div
                  layoutId="sidebarActiveBg"
                  className="absolute inset-0 bg-[#142B52] border-l-4 border-[#C9A14A] z-0"
                  transition={{ type: "spring", stiffness: 355, damping: 28 }}
                  style={{ borderRadius: 'inherit' }}
                />
              )}
              <div className="flex items-center gap-3 relative z-10">
                <Activity size={14} className="text-emerald-500 animate-pulse" />
                <span>Dampak SATRIA</span>
              </div>
            </button>
          </div>

          {/* Menu Group 4: PENGATURAN */}
          <div className="space-y-1.5">
            <span className="px-4 text-[10px] font-black text-slate-500 uppercase tracking-widest block mb-2">PENGATURAN</span>
            <button
              onClick={() => handleNavigateTab('pengaturan')}
              className={`w-full flex items-center gap-3 px-4 py-2.5 rounded-lg border-none cursor-pointer bg-transparent relative overflow-hidden transition-colors duration-200 ${
                sidebarTab === 'pengaturan' 
                  ? 'text-white font-bold' 
                  : 'text-slate-400 hover:text-white hover:bg-[#102344]'
              }`}
            >
              {sidebarTab === 'pengaturan' && (
                <motion.div
                  layoutId="sidebarActiveBg"
                  className="absolute inset-0 bg-[#142B52] border-l-4 border-[#C9A14A] z-0"
                  transition={{ type: "spring", stiffness: 355, damping: 28 }}
                  style={{ borderRadius: 'inherit' }}
                />
              )}
              <div className="flex items-center gap-3 relative z-10">
                <Database size={14} className="text-slate-400" />
                <span>Google Sync &amp; Akun</span>
              </div>
            </button>
          </div>

          {/* Menu Group 5: KONTROL SESI (Khusus Mobile) */}
          <div className="md:hidden pt-4 border-t border-[#142B52]/40 space-y-2">
            <span className="px-4 text-[10px] font-black text-slate-500 uppercase tracking-widest block mb-1">KONTROL SESI</span>
            
            {setActiveTab && (
              <button
                type="button"
                onClick={() => {
                  setMobileMenuOpen(false);
                  setActiveTab('home');
                }}
                className="w-full flex items-center gap-3 px-4 py-2.5 rounded-xl text-slate-300 hover:text-white hover:bg-[#1a2e4f]/50 border border-transparent hover:border-[#C9A14A]/20 transition-all cursor-pointer text-left bg-transparent"
              >
                <ArrowLeft size={14} className="text-[#C9A14A]" />
                <span className="font-bold">Kembali ke Dashboard</span>
              </button>
            )}

            <button
              type="button"
              onClick={() => {
                setMobileMenuOpen(false);
                setShowLogoutConfirm(true);
              }}
              className="w-full flex items-center gap-3 px-4 py-2.5 rounded-xl text-rose-400 hover:text-rose-300 hover:bg-rose-950/20 border border-transparent hover:border-rose-900/30 transition-all cursor-pointer text-left bg-transparent"
            >
              <LogOut size={14} className="text-rose-400" />
              <span className="font-bold">Keluar Sesi Admin</span>
            </button>
          </div>
        </nav>
      </div>

      {/* Corporate Quote Only */}
      <div className="p-4 border-t border-[#142B52] dark:border-navy-slate/20 bg-[#09162D] dark:bg-[#03070E]">
        <div className="p-3 bg-gradient-to-br from-[#102344] to-[#122A4F] border border-[#C9A14A]/25 rounded-xl text-center">
          <p className="text-[10px] font-serif italic text-[#C9A14A] leading-relaxed">
            "Satria melayani dengan Integritas, Mengayomi dengan Kearifan."
          </p>
        </div>
      </div>
    </>
  );

  return (
    <div className="min-h-screen w-full bg-[#F4F6FA] dark:bg-[#070E1F] flex flex-col md:flex-row text-left font-sans text-[#102344] dark:text-slate-100 transition-colors duration-300">
      
      {/* Custom Exit Confirmation Modal */}
      <AnimatePresence>
        {showLogoutConfirm && (
          <div className="fixed inset-0 z-[9999] flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm">
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 10 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 10 }}
              className="bg-white dark:bg-[#0c152b] rounded-2xl p-6 max-w-sm w-full border border-slate-200 dark:border-slate-800 shadow-2xl space-y-4"
            >
              <div className="flex items-center gap-3 text-rose-600 dark:text-rose-400">
                <div className="p-2 bg-rose-50 dark:bg-rose-950/30 rounded-xl">
                  <Lock size={20} />
                </div>
                <h3 className="text-sm font-bold text-slate-900 dark:text-white">Keluar Sesi Admin</h3>
              </div>
              <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                Apakah Anda yakin ingin keluar dari Sesi Admin Koordinator? Anda akan membutuhkan PIN akses kembali untuk masuk.
              </p>
              <div className="flex items-center justify-end gap-2.5 pt-2">
                <button
                  type="button"
                  onClick={() => setShowLogoutConfirm(false)}
                  className="px-3 py-1.5 rounded-xl border border-slate-200 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-900 text-xs font-bold text-slate-700 dark:text-slate-300 transition-all cursor-pointer"
                >
                  Batal
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setShowLogoutConfirm(false);
                    setIsAdmin(false);
                  }}
                  className="px-3 py-1.5 rounded-xl bg-rose-500 hover:bg-rose-600 text-white text-xs font-bold transition-all cursor-pointer shadow-sm active:scale-95"
                >
                  Ya, Keluar
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
      
      {/* MOBILE HEADER RESPONSIVE CONTAINER */}
      <header className="md:hidden w-full bg-[#102344] text-white p-4 flex items-center justify-between border-b border-[#C9A14A]/30 z-50 gap-2">
        <div className="flex items-center gap-2 shrink-0">
          <div className="w-8 h-8 rounded-full bg-white flex items-center justify-center p-0.5 border border-[#C9A14A] overflow-hidden">
            <img 
              src={satriaNavbarLogo || "https://lh3.googleusercontent.com/aida-public/AB6AXuAaX4-5D2ONMe6PsEpFD6T7wzllIEZwKu9adxPzO2eygbFOSDa0Ag8ePdXZlKqWKAYIDCRZwGOI28cqqauktx0wdtP-LhLPe-A09Ujto0jPSnhtAaeuPAzEyeKKM0J3sHXgPd_ZNkblktJLqKWYh7IxDNWyoV-vtFR7QbTB482rZ2Rp751_Buoyo6p7BvdCFMhYt6esxke9wVU-GsFOuTnj-UwF3zlZWAPoa7_3B73k1SJlGg1A6QyYnwremow-B2tSrRI4TRm_2tcs"} 
              alt="SATRIA Emblem" 
              className="w-full h-full object-contain"
              referrerPolicy="no-referrer"
            />
          </div>
          <span className="font-display font-black text-[#C9A14A] tracking-wider text-sm min-[370px]:text-base">
            SATRIA <span className="hidden min-[390px]:inline">KOORDINATOR</span>
          </span>
        </div>
        
        <div className="flex items-center gap-2">
          {/* Mobile Quick Action: Kembali ke Dashboard */}
          {setActiveTab && (
            <button
              onClick={() => setActiveTab('home')}
              className="flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-[#1a2e4f] hover:bg-[#142B52] border border-[#C9A14A]/30 text-[11px] font-black text-[#C9A14A] active:scale-95 transition-all cursor-pointer shadow-sm"
              title="Kembali ke Dashboard Utama"
            >
              <ArrowLeft size={13} />
              <span className="hidden min-[350px]:inline">Kembali</span>
            </button>
          )}

          {/* Mobile Quick Action: Keluar Sesi Admin */}
          <button
            onClick={() => setShowLogoutConfirm(true)}
            className="flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-[#2D1622]/40 hover:bg-rose-900/30 border border-rose-900/20 text-[11px] font-black text-rose-400 active:scale-95 transition-all cursor-pointer shadow-sm"
            title="Keluar Sesi Admin"
          >
            <LogOut size={13} />
            <span className="hidden min-[350px]:inline">Keluar</span>
          </button>

          <button 
            onClick={() => setMobileMenuOpen(prev => !prev)}
            className="p-2 text-white bg-[#1a2e4f] hover:bg-[#142B52] rounded-lg border border-[#C9A14A]/30 cursor-pointer flex items-center justify-center"
          >
            {mobileMenuOpen ? <X size={18} /> : <Menu size={18} />}
          </button>
        </div>
      </header>

      {/* MOBILE NAVIGATION DRAWER OVERLAY */}
      <AnimatePresence>
        {mobileMenuOpen && (
          <>
            {/* Dark background overlay backdrop with click event to dismiss */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 0.6 }}
              exit={{ opacity: 0 }}
              onClick={() => setMobileMenuOpen(false)}
              className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-40 md:hidden"
            />
            
            {/* Sliding menu drawer panel */}
            <motion.div 
              initial={{ opacity: 0, x: -280 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -280 }}
              transition={{ type: "spring", bounce: 0, duration: 0.35 }}
              className="fixed inset-y-0 left-0 w-64 bg-[#102344] text-white z-50 flex flex-col justify-between shadow-2xl md:hidden"
            >
              {renderSidebarContent()}
            </motion.div>
          </>
        )}
      </AnimatePresence>

      {/* DESKTOP SIDEBAR PANEL CONTAINER */}
      <aside className="hidden md:flex w-64 bg-[#102344] text-white flex-col shrink-0 border-r border-[#C9A14A]/30 relative shadow-xl z-20">
        {renderSidebarContent()}
      </aside>

      {/* REGISTRATION & ARCHIVE MAIN WORKSPACE */}
      <div className="flex-1 flex flex-col overflow-hidden min-w-0">
        
        {/* DESKTOP HEADER & IDENTITY BAR CONTROL */}
        <header className="hidden md:flex h-16 bg-white dark:bg-[#0C152B] border-b border-slate-200 dark:border-slate-800 items-center justify-between px-8 shrink-0 relative z-10 transition-colors">
          <div className="flex items-center gap-3">
            <span className="text-[10px] font-black text-slate-400 dark:text-slate-500 font-mono tracking-widest uppercase bg-slate-100 dark:bg-[#121c2a] px-2.5 py-1 rounded-md">
              Halaman Aktif
            </span>
            <span className="text-xs font-black text-[#1E3E7A] dark:text-amber-100 uppercase tracking-widest">
              {sidebarTab === 'dashboard' ? 'Koordinasi Bantuan Hukum' : sidebarTab === 'bakulan_gratis' ? 'BAKULAN GRATIS' : sidebarTab.replace('_', ' ')}
            </span>
          </div>

          <div className="flex items-center gap-4">
            {/* Notification bell badge ornament */}
            <div className="relative p-2 bg-slate-100 dark:bg-slate-800 text-slate-650 dark:text-slate-300 rounded-full hover:bg-slate-200 transition-all cursor-pointer">
              <span className="absolute top-0 right-0 w-2.5 h-2.5 rounded-full bg-red-500 border-2 border-white ring-1 ring-red-301 animate-pulse"></span>
              <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9" />
              </svg>
            </div>

            <div className="h-8 w-px bg-slate-200 dark:bg-slate-800"></div>

            {/* Back to Home Dashboard without Logging out */}
            {setActiveTab && (
              <button
                onClick={() => {
                  setActiveTab('home');
                }}
                className="flex items-center gap-2.5 px-3 py-1.5 rounded-xl bg-slate-50 hover:bg-blue-50 dark:bg-[#121c2a] dark:hover:bg-blue-950/20 border border-slate-200 dark:border-slate-800 hover:border-blue-300 dark:hover:border-blue-900 transition-all cursor-pointer text-left active:scale-95 group"
                title="Kembali ke Dashboard Utama"
              >
                <div className="w-8 h-8 rounded-full bg-gradient-to-tr from-[#1B3E7A] to-[#C9A14A] p-0.5 border border-[#C9A14A]/40 flex items-center justify-center overflow-hidden shrink-0 group-hover:from-blue-500 group-hover:to-blue-600">
                  <ArrowLeft size={16} className="text-[#C9A14A] group-hover:text-white transition-colors" />
                </div>
                <div className="hidden sm:flex flex-col">
                  <span className="text-xs font-bold text-navy-primary dark:text-white group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors leading-none">
                    Kembali ke Dashboard
                  </span>
                  <span className="text-[9px] font-mono font-bold text-[#C9A14A] group-hover:text-blue-500 uppercase tracking-wider mt-0.5 transition-colors">
                    Sesi Admin Aktif
                  </span>
                </div>
              </button>
            )}

            {/* Admin Avatar Identity Clickable Log Out Button */}
            <button
              onClick={() => {
                setShowLogoutConfirm(true);
              }}
              className="flex items-center gap-2.5 px-3 py-1.5 rounded-xl bg-slate-50 hover:bg-rose-50 dark:bg-[#121c2a] dark:hover:bg-rose-950/20 border border-slate-200 dark:border-slate-800 hover:border-rose-300 dark:hover:border-rose-900 transition-all cursor-pointer text-left active:scale-95 group"
              title="Klik untuk Keluar Sesi Admin Koordinator"
            >
              <div className="w-8 h-8 rounded-full bg-gradient-to-tr from-[#1B3E7A] to-[#C9A14A] p-0.5 border border-[#C9A14A]/40 flex items-center justify-center overflow-hidden shrink-0 group-hover:from-rose-500 group-hover:to-rose-600">
                <img 
                  src={wayangAvatar} 
                  alt="Ikon Tokoh Wayang" 
                  className="w-full h-full object-cover rounded-full"
                  referrerPolicy="no-referrer"
                />
              </div>
              <div className="hidden sm:flex flex-col">
                <span className="text-xs font-bold text-navy-primary dark:text-white group-hover:text-rose-600 dark:group-hover:text-rose-400 transition-colors leading-none flex items-center gap-1">
                  Admin Koordinator
                  <Lock size={10} className="text-[#C9A14A] group-hover:text-rose-500 transition-colors shrink-0" />
                </span>
                <span className="text-[9px] font-mono font-bold text-[#C9A14A] group-hover:text-rose-500 uppercase tracking-wider mt-0.5 transition-colors">
                  Klik untuk Keluar
                </span>
              </div>
            </button>
          </div>
        </header>

        {/* WORKSPACE SECTION SCROLLABLE TAB PANEL */}
        <div className="p-5 md:p-8 space-y-8 overflow-y-auto flex-1 font-sans">
          <AnimatePresence mode="wait">
            {/* TAB 1: DASHBOARD MAIN */}
            {sidebarTab === 'dashboard' && (
              <motion.div
                key="dashboard"
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                transition={{ duration: 0.2, ease: "easeOut" }}
              >
                <AdminOverviewTab 
                  totalRequests={totalRequests}
                  statusCounts={statusCounts}
                  backupReminderDismissed={backupReminderDismissed}
                  setBackupReminderDismissed={setBackupReminderDismissed}
                  handleLocalBackupDownload={handleLocalBackupDownload}
                  theme={theme}
                  auditLogs={auditLogs}
                  onNavigateTab={handleNavigateTab}
                  requests={requests}
                  onOpenPrintPreview={onOpenPrintPreview}
                  ikmEntries={ikmEntries}
                />
              </motion.div>
            )}

            {/* TAB 2: BAKULAN GRATIS REPLICATED VERIFICATION TABLE */}
            {sidebarTab === 'bakulan_gratis' && (
              <motion.div
                key="bakulan_gratis"
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                transition={{ duration: 0.2, ease: "easeOut" }}
              >
                <AdminRequestsTab 
                  requests={requests}
                  isDashboardLoading={isDashboardLoading}
                  isSyncLoading={isWorkspaceSyncing}
                  onSyncLoadingChange={setIsWorkspaceSyncing}
                  dashboardSearchText={dashboardSearchText}
                  setDashboardSearchText={setDashboardSearchText}
                  dashboardFilterStatus={dashboardFilterStatus}
                  setDashboardFilterStatus={setDashboardFilterStatus}
                  handleExportToExcel={handleExportToExcel}
                  handleImportRequests={handleImportRequests}
                  handleArchiveDriveFile={handleArchiveDriveFile}
                  setAdminSelectedRequest={setAdminSelectedRequest}
                  setAdminStatusUpdate={setAdminStatusUpdate}
                  setAdminNotesUpdate={setAdminNotesUpdate}
                  setAdminLawyerUpdate={setAdminLawyerUpdate}
                  recentlyUpdatedId={recentlyUpdatedId}
                  recentlyAddedId={recentlyAddedId}
                  getStatusGlowColor={getStatusGlowColor}
                  onOpenPrintPreview={onOpenPrintPreview}
                />
              </motion.div>
            )}

            {/* TAB 3: CUSTOM LBH & BAPAS COORDINATION */}
            {sidebarTab === 'pk_bapas' && (
              <motion.div
                key="pk_bapas"
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                transition={{ duration: 0.2, ease: "easeOut" }}
                className="space-y-8 text-left"
              >
                <div className="bg-[#102344] text-white p-8 rounded-2xl border border-[#C9A14A]/30 flex flex-col md:flex-row justify-between items-center gap-6">
                  <div className="space-y-2">
                    <span className="text-[10px] font-black tracking-widest text-[#C9A14A] uppercase font-mono">BAPAS CLASS I SURAKARTA</span>
                    <h3 className="text-2xl font-extrabold">Integrasi Penelitian Kemasyarakatan (Litmas)</h3>
                    <p className="text-xs text-slate-300 max-w-xl">
                      Melalui koordinasi intensifikasi rujukan Bapas Surakarta, data dan laporan wajib lapor serta berkas sidang pendampingan klien anak diintegrasikan langsung dalam satu dashboard.
                    </p>
                  </div>
                  <div className="w-24 h-24 bg-white p-2.5 rounded-full flex items-center justify-center shrink-0 border-2 border-[#C9A14A] shadow-lg animate-pulse">
                    <User size={48} className="text-[#102344]" />
                  </div>
                </div>

                 {/* Statistics & Litmas List */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                  <div className="bg-white p-5 rounded-xl border border-slate-200 dark:border-slate-800 text-center">
                    <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest block">Litmas Selesai</span>
                    <span className="text-4xl font-black text-emerald-600 block mt-2">{statusCounts.Selesai}</span>
                    <p className="text-[10px] text-slate-500 mt-1">Realisasi Surat Tugas Litmas Anak &amp; Dewasa</p>
                  </div>
                  <div className="bg-white p-5 rounded-xl border border-slate-200 dark:border-slate-800 text-center">
                    <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest block">Litmas Berjalan</span>
                    <span className="text-4xl font-black text-amber-500 block mt-2">{statusCounts.Pendampingan}</span>
                    <p className="text-[10px] text-slate-500 mt-1">Sedang proses wawancara oleh PK Bapas</p>
                  </div>
                  <div className="bg-white p-5 rounded-xl border border-slate-200 dark:border-slate-800 text-center">
                    <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest block">Rekomendasi Diversi</span>
                    <span className="text-4xl font-black text-[#1E3E7A] block mt-2">{statusCounts.Selesai > 0 ? '91%' : '0%'}</span>
                    <p className="text-[10px] text-slate-500 mt-1">Sukses RJ Restorative Justice Anak di Kota Solo</p>
                  </div>
                </div>
              </motion.div>
            )}

            {sidebarTab === 'advokat' && (
              <motion.div
                key="advokat"
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                transition={{ duration: 0.2, ease: "easeOut" }}
                className="space-y-8 text-left"
              >
                <div className="bg-white dark:bg-[#0C152B] border border-[#C9A14A]/30 p-8 rounded-2xl shadow-sm text-center flex flex-col items-center gap-4">
                  <div className="w-20 h-20 bg-[#FFF5E6] text-[#D48200] rounded-full flex items-center justify-center border-2 border-[#C9A14A]">
                    <Gavel size={38} />
                  </div>
                  <h3 className="text-2xl font-black text-navy-primary dark:text-white">Kuasa Hukum Rujukan: LBH Mawar Saron</h3>
                  <p className="text-sm text-slate-500 max-w-lg leading-relaxed">
                    SATRIA Rutan Kelas I Surakarta bersinergi erat bersama Pengacara Pro Bono dari LBH Mawar Saron untuk menjamin hak-hak pembelaan pidana secara cuma-cuma bagi warga binaan miskin/marjinitas.
                  </p>
                  <div className="h-0.5 w-24 bg-[#C9A14A]"></div>
                  <span className="text-xs text-[#C9A14A] font-bold font-mono">MITRA KERJA SAMA RESMI INDONESIA</span>
                </div>
              </motion.div>
            )}

            {/* TAB 4: INTEGRATED ARCHIVES REDIRECT SYSTEM */}
            {sidebarTab === 'arsip' && (
              <motion.div
                key="arsip"
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                transition={{ duration: 0.2, ease: "easeOut" }}
              >
                <AdminArchivesTab 
                  archives={archives}
                  archiveFilterCat={archiveFilterCat}
                  setArchiveFilterCat={setArchiveFilterCat}
                  archiveSearchText={archiveSearchText}
                  setArchiveSearchText={setArchiveSearchText}
                  isSyncing={isWorkspaceSyncing}
                  logActivityOnServer={logActivityOnServer}
                  officerName={actorName}
                  onOpenPrintPreview={onOpenPrintPreview}
                />
              </motion.div>
            )}

            {/* TAB 5: SURVEI KEPUASAN */}
            {sidebarTab === 'survei' && (
              <motion.div
                key="survei"
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                transition={{ duration: 0.2, ease: "easeOut" }}
                className="space-y-8 text-left"
              >
                <SurveiIKMTab requests={requests} totalRequests={totalRequests} />
              </motion.div>
            )}

            {/* TAB 7: EXTRA STUDI DAMPAK DETAIL VIEW */}
            {sidebarTab === 'dampak_satria' && (
              <motion.div
                key="dampak_satria"
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                transition={{ duration: 0.2, ease: "easeOut" }}
                className="space-y-8 text-left"
              >
                <DampakSatriaTab totalRequests={totalRequests} totalArchives={archives?.length || 0} />
              </motion.div>
            )}

            {/* TAB 8: SETTINGS & ACCOUNT ENGINE */}
            {sidebarTab === 'pengaturan' && (
              <motion.div
                key="pengaturan"
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                transition={{ duration: 0.2, ease: "easeOut" }}
                className="space-y-6 text-left"
              >
                <div className="bg-white dark:bg-[#0C152B] border border-slate-200 dark:border-slate-800 p-6 rounded-2xl shadow-sm space-y-4">
                  <h3 className="text-base font-black text-navy-primary dark:text-white pb-3 border-b border-slate-100 dark:border-slate-800">Manajemen Akun Koordinator</h3>
                  <div className="space-y-2 text-xs">
                    <p className="text-slate-500 font-medium">Lakukan penggantian sandi PIN administrasi, sinkronisasi rujukan LBH Mawar Saron, dan kelola database pelaporan.</p>
                  </div>
                  <div className="pt-2 flex flex-wrap gap-3">
                    <button
                      onClick={() => {
                        localStorage.removeItem('satria_requests');
                        localStorage.removeItem('satria_archives');
                        localStorage.removeItem('satria_is_admin');
                        alert('Cache database offline berhasil dibersihkan! Silakan muat ulang halaman.');
                        window.location.reload();
                      }}
                      className="p-3 bg-red-650 hover:bg-rose-700 text-white rounded-xl text-xs font-bold active:scale-95 transition-all text-center border-none cursor-pointer"
                    >
                      Bersihkan Cache Lokal &amp; Muat Ulang
                    </button>
                  </div>
                </div>

                {/* Form Penggantian PIN / Sandi Admin */}
                <div className="bg-white dark:bg-[#0C152B] border border-slate-200 dark:border-slate-800 p-6 rounded-2xl shadow-sm space-y-5">
                  <div className="flex items-center gap-2 pb-3 border-b border-slate-100 dark:border-slate-800">
                    <Lock className="text-gold-primary" size={18} />
                    <h3 className="text-base font-black text-navy-primary dark:text-white">Ubah PIN/Sandi Akses Admin</h3>
                  </div>

                  <form onSubmit={handlePinChangeSubmit} className="space-y-4 max-w-md">
                    {pinChangeError && (
                      <div className="p-3 bg-red-500/10 border border-red-500/30 rounded-xl text-red-500 text-xs font-semibold">
                        {pinChangeError}
                      </div>
                    )}

                    {pinChangeSuccess && (
                      <div className="p-3 bg-green-500/10 border border-green-500/30 rounded-xl text-green-500 text-xs font-semibold">
                        {pinChangeSuccess}
                      </div>
                    )}

                    <div className="space-y-1.5">
                      <label className="block text-xs font-bold text-navy-medium dark:text-slate-300">
                        PIN Akses Saat Ini
                      </label>
                      <input
                        type="password"
                        placeholder="Masukkan PIN admin saat ini"
                        value={currentPin}
                        onChange={(e) => setCurrentPin(e.target.value)}
                        className="w-full px-3.5 py-2 text-xs border border-slate-200 dark:border-slate-800 rounded-xl bg-slate-50 dark:bg-slate-900 text-navy-primary dark:text-white focus:outline-none focus:ring-1 focus:ring-gold-primary focus:border-gold-primary"
                        required
                      />
                    </div>

                    <div className="space-y-1.5">
                      <label className="block text-xs font-bold text-navy-medium dark:text-slate-300">
                        PIN Akses Baru
                      </label>
                      <input
                        type="password"
                        placeholder="Minimal 4 karakter"
                        value={newPin}
                        onChange={(e) => setNewPin(e.target.value)}
                        className="w-full px-3.5 py-2 text-xs border border-slate-200 dark:border-slate-800 rounded-xl bg-slate-50 dark:bg-slate-900 text-navy-primary dark:text-white focus:outline-none focus:ring-1 focus:ring-gold-primary focus:border-gold-primary"
                        required
                      />
                    </div>

                    <div className="space-y-1.5">
                      <label className="block text-xs font-bold text-navy-medium dark:text-slate-300">
                        Konfirmasi PIN Baru
                      </label>
                      <input
                        type="password"
                        placeholder="Ulangi PIN baru"
                        value={confirmNewPin}
                        onChange={(e) => setConfirmNewPin(e.target.value)}
                        className="w-full px-3.5 py-2 text-xs border border-slate-200 dark:border-slate-800 rounded-xl bg-slate-50 dark:bg-slate-900 text-navy-primary dark:text-white focus:outline-none focus:ring-1 focus:ring-gold-primary focus:border-gold-primary"
                        required
                      />
                    </div>

                    <div className="pt-2">
                      <button
                        type="submit"
                        className="w-full sm:w-auto px-5 py-2.5 bg-gold-primary hover:bg-[#e0b85a] text-slate-950 font-black text-xs rounded-xl shadow-md transition-all active:scale-95 cursor-pointer border-none"
                      >
                        Simpan Perubahan PIN
                      </button>
                    </div>
                  </form>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </div>
  );
}
