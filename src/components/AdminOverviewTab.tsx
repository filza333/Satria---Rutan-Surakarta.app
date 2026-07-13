import React from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Database, 
  Download, 
  X, 
  User, 
  Gavel, 
  Heart, 
  Star, 
  FolderOpen, 
  TrendingUp, 
  Activity, 
  Award,
  ArrowUpRight,
  ShieldAlert,
  Printer
} from 'lucide-react';
import { 
  LineChart, 
  Line, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  Legend, 
  ResponsiveContainer 
} from 'recharts';
import { LegalAidRequest } from '../types';
import { generateAuditPdf } from '../utils/pdfGenerator';

interface AdminOverviewTabProps {
  totalRequests: number;
  statusCounts: {
    Verifikasi: number;
    'Koordinasi LBH': number;
    Pendampingan: number;
    Selesai: number;
  };
  backupReminderDismissed: boolean;
  setBackupReminderDismissed: React.Dispatch<React.SetStateAction<boolean>>;
  handleLocalBackupDownload: () => void;
  theme: string;
  auditLogs: any[];
  onNavigateTab: (tab: string, filterStatus?: string) => void;
  requests?: LegalAidRequest[];
  onOpenPrintPreview?: (type: 'receipt' | 'audit_log' | 'archive', data: any) => void;
  ikmEntries?: any[];
}

export default function AdminOverviewTab({
  totalRequests,
  statusCounts,
  backupReminderDismissed,
  setBackupReminderDismissed,
  handleLocalBackupDownload,
  theme,
  auditLogs,
  onNavigateTab,
  requests = [],
  onOpenPrintPreview,
  ikmEntries = []
}: AdminOverviewTabProps) {
  
  // Line Chart Trend Data dynamically plotted based on requests
  const months = ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des'];
  const lineChartData2025 = months.map((m, idx) => {
    const matchingRequests = (requests || []).filter(req => {
      const date = new Date(req.createdAt);
      return date.getMonth() === idx;
    });
    const litmasCount = matchingRequests.filter(r => r.status === 'Selesai').length;
    const advokatCount = matchingRequests.filter(r => r.status === 'Pendampingan' || r.status === 'Koordinasi LBH').length;
    const bakulanCount = matchingRequests.filter(r => r.status === 'Verifikasi').length;
    return {
      month: m,
      'Litmas Bapas': litmasCount,
      'Pendampingan Advokat': advokatCount,
      'Bakulan Gratis': bakulanCount
    };
  });

  const todayDay = new Date().getDay();
  const isMonday = todayDay === 1;
  const showReminder = isMonday && !backupReminderDismissed;

  // Real-time SLA Tracking Calculations
  const activeRequests = requests || [];
  
  const nearingSlaCount = activeRequests.filter(req => {
    if (req.status === 'Selesai') return false;
    const start = new Date(req.createdAt).getTime();
    const daysElapsed = Math.max(1, Math.floor((Date.now() - start) / (1000 * 3600 * 24)));
    return daysElapsed >= 10 && daysElapsed <= 14;
  }).length;

  const breachedSlaCount = activeRequests.filter(req => {
    if (req.status === 'Selesai') return false;
    const start = new Date(req.createdAt).getTime();
    const daysElapsed = Math.max(1, Math.floor((Date.now() - start) / (1000 * 3600 * 24)));
    return daysElapsed > 14;
  }).length;

  // Fully dynamic card values synchronized with backend
  const litmasSelesaiCount = statusCounts.Selesai || activeRequests.filter(r => r.status === 'Selesai').length || 0;
  const pendampinganHukumCount = statusCounts.Pendampingan || activeRequests.filter(r => r.status === 'Pendampingan').length || 0;
  const permohonanVerifikasiCount = statusCounts.Verifikasi || activeRequests.filter(r => r.status === 'Verifikasi').length || 0;

  // Calculate average IKM rating dynamically
  const totalIkmCount = ikmEntries.length;
  let avgIkm = 0;
  if (totalIkmCount > 0) {
    const sum = ikmEntries.reduce((acc, curr) => {
      const entryAvg = (curr.serviceSpeed + curr.transparency + curr.usability + curr.friendliness) / 4;
      return acc + entryAvg;
    }, 0);
    avgIkm = Number((sum / totalIkmCount).toFixed(1));
  }

  return (
    <div className="space-y-8 animate-fade-in text-left">
      
      {/* BACKUP MANUAL ROUTINE ALERTS (MONDAYS REMINDER) */}
      <AnimatePresence>
        {showReminder && (
          <motion.div
            id="monday-backup-warning-banner"
            initial={{ opacity: 0, y: -15, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -10, scale: 0.95 }}
            className="p-5 rounded-2xl bg-gradient-to-r from-amber-50 to-orange-50 border border-amber-200 shadow-sm dark:from-[#352512] dark:to-[#381e05] dark:border-amber-800/40 flex flex-col sm:flex-row sm:items-center justify-between gap-6"
          >
            <div className="flex items-start gap-4">
              <div className="p-3 bg-amber-100 dark:bg-amber-950/60 text-amber-700 dark:text-amber-400 rounded-xl shrink-0 animate-pulse">
                <Database size={22} className="stroke-[2.5px]" />
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <h4 className="text-sm font-black text-amber-900 dark:text-amber-300 flex items-center gap-2 leading-tight">
                    Peringatan Backup Data Pengajuan Rutin — Hari Senin
                  </h4>
                </div>
                <p className="text-xs text-amber-805 dark:text-amber-400/90 mt-1.5 leading-relaxed max-w-3xl">
                  Hari ini adalah <strong>hari Senin</strong>. Untuk menjaga koordinasi bantuan hukum tetap aman dan memitigasi risiko kegagalan sistem, mohon lakukan backup data register pengajuan bantuan hukum (pro bono) secara manual ke ruang penyimpanan eksternal.
                </p>
                <span className="text-[10px] text-amber-600 dark:text-amber-500 font-bold mt-2 block font-mono">
                  * File ekspor akan diunduh dengan aman dalam format standar JSON yang siap diimpor kapan saja.
                </span>
              </div>
            </div>

            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5 shrink-0">
              <button
                id="download-backup-button"
                onClick={handleLocalBackupDownload}
                className="px-4 py-2.5 bg-amber-600 hover:bg-amber-700 text-white dark:bg-amber-550 dark:hover:bg-amber-650 rounded-xl text-xs font-black transition-all flex items-center justify-center gap-2 shadow-sm active:scale-95 cursor-pointer border-none"
              >
                <Download size={14} className="stroke-[2.5px] text-white" />
                <span>Ekspor Backup JSON</span>
              </button>
              
              <button
                id="dismiss-backup-warning-button"
                onClick={() => setBackupReminderDismissed(true)}
                className="px-3 py-2.5 bg-transparent text-amber-800 hover:bg-amber-100 dark:text-amber-300 dark:hover:bg-amber-950/20 rounded-xl text-xs font-bold transition-all flex items-center justify-center gap-1 active:scale-95 cursor-pointer border-none"
                title="Tutup Peringatan Hari Ini"
              >
                <X size={14} />
                <span>Sembunyikan</span>
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* SLA ALERTS SYSTEM FOR COORDINATOR */}
      {(breachedSlaCount > 0 || nearingSlaCount > 0) ? (
        <motion.div
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          className="p-5 rounded-2xl bg-rose-50/75 dark:bg-[#2C1414] border border-rose-200 dark:border-rose-950 shadow-sm flex flex-col md:flex-row items-start md:items-center justify-between gap-5"
        >
          <div className="flex items-start gap-4">
            <div className="p-3 bg-rose-100 dark:bg-rose-900/40 text-rose-700 dark:text-rose-400 rounded-xl shrink-0">
              <ShieldAlert size={22} className="animate-bounce" />
            </div>
            <div>
              <h4 className="text-sm font-black text-rose-900 dark:text-rose-300 uppercase tracking-wider flex items-center gap-2">
                Peringatan Kepatuhan SLA Layanan SATRIA
              </h4>
              <p className="text-xs text-rose-800 dark:text-rose-400 mt-1 leading-relaxed max-w-3xl font-medium">
                Sistem mendeteksi <strong className="font-extrabold text-rose-700 dark:text-rose-300">{breachedSlaCount} permohonan melewati batas 14 hari</strong> dan <strong className="font-extrabold text-amber-700 dark:text-amber-400">{nearingSlaCount} permohonan mendekati batas SLA</strong>. Mohon segera ambil tindakan dan berkoordinasi dengan LBH Mawar Saron untuk mempercepat proses.
              </p>
            </div>
          </div>
          <button
            onClick={() => onNavigateTab('bakulan_gratis', 'Semua')}
            className="px-4 py-2.5 bg-rose-600 hover:bg-rose-700 text-white text-xs font-extrabold rounded-lg transition-all active:scale-95 border-none cursor-pointer shrink-0"
          >
            Tinjau Berkas Sekarang
          </button>
        </motion.div>
      ) : (
        <div className="p-4 rounded-xl bg-emerald-500/5 dark:bg-emerald-500/5 border border-emerald-500/25 flex items-center gap-3">
          <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
          <span className="text-xs text-emerald-805 dark:text-emerald-400 font-bold">Seluruh permohonan aktif saat ini berada dalam batas kepatuhan SLA (100% On-Time).</span>
        </div>
      )}

      {/* STATISTICAL NUMERICAL KPI CARDS WITH HOVERSPRING */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* CARD 1: LITMAS SELESAI */}
        <motion.div 
          whileHover={{ y: -4, scale: 1.02 }}
          className="bg-white dark:bg-[#0C152B] border border-slate-200 dark:border-slate-800 rounded-2xl p-5 shadow-sm hover:shadow-md transition-all flex items-center gap-4 cursor-pointer"
          onClick={() => onNavigateTab('bakulan_gratis', 'Selesai')}
        >
          <div className="w-12 h-12 rounded-full bg-[#E2EAFF] dark:bg-[#1a2d4d] text-[#1E3E7A] dark:text-blue-400 flex items-center justify-center shrink-0">
            <User size={22} />
          </div>
          <div className="flex-1 min-w-0">
            <span className="text-[10px] font-black text-slate-400 dark:text-slate-500 uppercase tracking-widest block">LITMAS SELESAI</span>
            <div className="flex items-baseline gap-2 mt-0.5">
              <span className="text-2xl font-black text-[#1E3E7A] dark:text-white">{litmasSelesaiCount}</span>
              <span className="text-[10px] font-bold text-green-600 bg-green-50 dark:bg-green-950/20 dark:text-green-400 px-1.5 py-0.5 rounded font-mono">+17%</span>
            </div>
            <span className="text-[10px] text-slate-500 block mt-1 truncate">Selesai bulan ini</span>
          </div>
        </motion.div>

        {/* CARD 2: PENDAMPINGAN HUKUM */}
        <motion.div 
          whileHover={{ y: -4, scale: 1.02 }}
          className="bg-white dark:bg-[#0C152B] border border-slate-200 dark:border-slate-800 rounded-2xl p-5 shadow-sm hover:shadow-md transition-all flex items-center gap-4 cursor-pointer"
          onClick={() => onNavigateTab('bakulan_gratis', 'Pendampingan')}
        >
          <div className="w-12 h-12 rounded-full bg-[#FFF5E6] dark:bg-[#3d311d] text-[#D48200] dark:text-amber-400 flex items-center justify-center shrink-0">
            <Gavel size={22} />
          </div>
          <div className="flex-1 min-w-0">
            <span className="text-[10px] font-black text-slate-400 dark:text-slate-500 uppercase tracking-widest block">PENDAMPINGAN HUKUM</span>
            <div className="flex items-baseline gap-2 mt-0.5">
              <span className="text-2xl font-black text-[#D48200] dark:text-white">{pendampinganHukumCount}</span>
              <span className="text-[10px] font-bold text-green-600 bg-green-50 dark:bg-green-950/20 dark:text-green-400 px-1.5 py-0.5 rounded font-mono">+9%</span>
            </div>
            <span className="text-[10px] text-slate-500 block mt-1 truncate">Kasus aktif berjalan</span>
          </div>
        </motion.div>

        {/* CARD 3: PERMOHONAN BAKULAN */}
        <motion.div 
          whileHover={{ y: -4, scale: 1.02 }}
          className="bg-white dark:bg-[#0C152B] border border-slate-200 dark:border-slate-800 rounded-2xl p-5 shadow-sm hover:shadow-md transition-all flex items-center gap-4 cursor-pointer"
          onClick={() => onNavigateTab('bakulan_gratis', 'Verifikasi')}
        >
          <div className="w-12 h-12 rounded-full bg-[#E6F9F5] dark:bg-[#112f2a] text-[#009E7A] dark:text-emerald-400 flex items-center justify-center shrink-0">
            <Heart size={22} />
          </div>
          <div className="flex-1 min-w-0">
            <span className="text-[10px] font-black text-slate-400 dark:text-slate-500 uppercase tracking-widest block">PERMOHONAN BAKULAN</span>
            <div className="flex items-baseline gap-2 mt-0.5">
              <span className="text-2xl font-black text-[#009E7A] dark:text-white">{permohonanVerifikasiCount}</span>
              <span className="text-[10px] font-bold text-green-600 bg-green-50 dark:bg-green-950/20 dark:text-green-400 px-1.5 py-0.5 rounded font-mono">+6%</span>
            </div>
            <span className="text-[10px] text-slate-500 block mt-1 truncate">Menunggu verifikasi</span>
          </div>
        </motion.div>

        {/* CARD 4: INDEKS KEPUASAN */}
        <motion.div 
          whileHover={{ y: -4, scale: 1.02 }}
          className="bg-white dark:bg-[#0C152B] border border-slate-200 dark:border-slate-800 rounded-2xl p-5 shadow-sm hover:shadow-md transition-all flex items-center gap-4 cursor-pointer"
          onClick={() => onNavigateTab('survei')}
        >
          <div className="w-12 h-12 rounded-full bg-[#FDF9E2] dark:bg-[#3b3a1a] text-[#B59110] dark:text-yellow-400 flex items-center justify-center shrink-0">
            <Star size={22} className="fill-yellow-400 stroke-yellow-500" />
          </div>
          <div className="flex-1 min-w-0">
            <span className="text-[10px] font-black text-slate-400 dark:text-slate-500 uppercase tracking-widest block">INDEKS KEPUASAN</span>
            <div className="flex items-baseline gap-2 mt-0.5">
              <span className="text-2xl font-black text-[#B59110] dark:text-white">
                {avgIkm > 0 ? `${avgIkm} / 5` : '0.0 / 5'}
              </span>
              {avgIkm > 0 ? (
                <span className="text-[10px] font-bold text-green-600 bg-green-50 dark:bg-green-950/20 dark:text-green-400 px-1.5 py-0.5 rounded font-mono">+{((avgIkm / 5) * 100).toFixed(0)}%</span>
              ) : (
                <span className="text-[10px] font-bold text-slate-500 bg-slate-50 dark:bg-slate-900 dark:text-slate-400 px-1.5 py-0.5 rounded font-mono">0.0</span>
              )}
            </div>
            <span className="text-[10px] text-slate-500 block mt-1 truncate">{totalIkmCount} responden mandiri</span>
          </div>
        </motion.div>
      </div>

      {/* QUICK ACCESS ACTION SHORTCUT TO DIGITAL ARCHIVE (ARSIP DIGITAL) */}
      <div className="p-5 bg-gradient-to-r from-blue-50/50 to-[#E2EAFF]/30 dark:from-[#0d1b35] dark:to-[#14233f] border border-[#C9A14A]/25 dark:border-[#C9A14A]/10 rounded-2xl flex flex-col md:flex-row items-center justify-between gap-5 shadow-sm">
        <div className="flex items-start gap-4">
          <div className="p-3 bg-white dark:bg-[#162238] border border-[#C9A14A]/30 text-[#C9A14A] rounded-xl shrink-0 shadow-subtle">
            <FolderOpen size={20} className="animate-pulse" />
          </div>
          <div className="flex-1">
            <h4 className="text-xs font-black text-[#1E3E7A] dark:text-amber-100 uppercase tracking-widest">Akses Cepat Arsip Digital SATRIA</h4>
            <p className="text-xs text-slate-600 dark:text-slate-400 mt-1 leading-relaxed">
              Butuh memverifikasi dokumen pelengkap bantuan hukum (Masyarakat Miskin / Pro Bono) dengan cepat? Lompat langsung dari Dasbor Koordinator ini untuk meninjau database Surat Kuasa Advokat, Surat Ketetapan Litmas Bapas, maupun dokumen pendukung lainnya.
            </p>
          </div>
        </div>
        <button
          onClick={() => onNavigateTab('arsip', 'Semua')}
          className="px-5 py-2.5 bg-gradient-to-r from-[#1E3E7A] to-[#142B52] dark:from-[#1b3e7a] dark:to-[#102344] hover:from-[#142B52] hover:to-[#0B1C38] dark:hover:from-[#102344] dark:hover:to-[#071328] text-white hover:text-white rounded-xl text-xs font-black flex items-center gap-2.5 transition-all shadow-sm active:scale-95 cursor-pointer border border-[#C9A14A]/45 hover:border-[#C9A14A]/85 shrink-0 select-none"
          type="button"
        >
          <FolderOpen size={13} className="text-[#C9A14A]" />
          <span>Buka Arsip Digital</span>
          <ArrowUpRight size={13} className="text-[#C9A14A]" />
        </button>
      </div>

      {/* MAIN CONTENT GRID: TREND LAYANAN & LOG AKTIVITAS OPERATOR */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        
        {/* MONTHLY LINE CHART TREN */}
        <div className="lg:col-span-8 bg-white dark:bg-[#0C152B] border border-slate-200 dark:border-slate-800 rounded-2xl p-6 shadow-sm flex flex-col justify-between">
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-6">
            <div>
              <h3 className="text-sm font-bold text-navy-primary dark:text-white uppercase tracking-wider flex items-center gap-2">
                <TrendingUp size={16} className="text-[#C9A14A]" />
                Trend Volume Layanan Bulanan
              </h3>
              <p className="text-xs text-slate-500 mt-1">Laporan volume layanan sepanjang tahun kerja berjalan.</p>
            </div>
            <div className="p-1 px-3 bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl font-mono text-[9px] font-black tracking-wider text-[#C9A14A]">
              SI-MONITOR / 2025
            </div>
          </div>

          <div className="w-full h-[220px]">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart
                data={lineChartData2025}
                margin={{ top: 10, right: 10, left: -25, bottom: 5 }}
              >
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke={theme === 'dark' ? '#182542' : '#E8EEF5'} />
                <XAxis 
                  dataKey="month" 
                  tick={{ fill: theme === 'dark' ? '#94a3b8' : '#535d7e', fontSize: 10 }}
                  axisLine={false}
                  tickLine={false}
                />
                <YAxis 
                  tick={{ fill: theme === 'dark' ? '#94a3b8' : '#535d7e', fontSize: 10 }}
                  axisLine={false}
                  tickLine={false}
                  allowDecimals={false}
                />
                <Tooltip 
                  contentStyle={{ 
                    backgroundColor: theme === 'dark' ? '#0e172a' : '#fff', 
                    borderRadius: '12px', 
                    border: '1px solid #C9A14A', 
                    fontSize: '11px',
                    textAlign: 'left'
                  }}
                />
                <Legend verticalAlign="bottom" height={24} iconType="circle" iconSize={6} wrapperStyle={{ fontSize: 10, pt: 8 }} />
                <Line type="monotone" dataKey="Litmas Bapas" stroke="#1E3E7A" strokeWidth={2.5} dot={{ r: 3 }} activeDot={{ r: 5 }} />
                <Line type="monotone" dataKey="Pendampingan Advokat" stroke="#D48200" strokeWidth={2.5} dot={{ r: 3 }} activeDot={{ r: 5 }} />
                <Line type="monotone" dataKey="Bakulan Gratis" stroke="#009E7A" strokeWidth={2.5} dot={{ r: 3 }} activeDot={{ r: 5 }} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* AKTIVITAS TERAKHIR SYSTEM LOGS */}
        <div className="lg:col-span-4 bg-white dark:bg-[#0C152B] border border-slate-200 dark:border-slate-800 rounded-2xl p-6 shadow-sm flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between pb-2 border-b border-slate-100 dark:border-slate-800 mb-4">
              <h3 className="text-sm font-bold text-navy-primary dark:text-white uppercase tracking-wider flex items-center gap-2">
                <Activity size={16} className="text-[#C9A14A]" />
                Aktivitas Operator
              </h3>
              <button
                onClick={() => {
                  if (onOpenPrintPreview) {
                    onOpenPrintPreview('audit_log', auditLogs || []);
                  } else {
                    generateAuditPdf(auditLogs || []);
                  }
                }}
                title="Cetak Laporan Audit Trail Lengkap (.PDF)"
                className="px-2.5 py-1 bg-[#102344] hover:bg-[#1C3A6B] text-[#C9A14A] hover:text-white rounded-lg text-[10px] font-bold flex items-center gap-1.5 transition-all shadow-subtle border border-[#C9A14A]/30 cursor-pointer active:scale-95"
              >
                <Printer size={12} />
                <span>Cetak Laporan</span>
              </button>
            </div>

            <div className="space-y-3.5 max-h-80 overflow-y-auto pr-1">
              {auditLogs.slice(0, 4).length === 0 ? (
                <div className="text-center py-12 text-xs text-slate-400 dark:text-slate-500">
                  Belum ada aktivitas operator yang tercatat.
                </div>
              ) : (
                auditLogs.slice(0, 10).map((log, idx) => {
                  const actor = log.email || 'Petugas SATRIA';
                  const timeStr = (log.timestamp || log.created_at)
                    ? new Date(log.timestamp || log.created_at).toLocaleString('id-ID', { day: '2-digit', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit', second: '2-digit' }) + ' WIB'
                    : '';
                  return (
                    <div key={`${log.id || 'log'}-${idx}`} className="flex gap-2.5 text-xs text-left pb-2 border-b border-slate-100 dark:border-slate-800/60 last:border-0 last:pb-0">
                      <span className="w-2 h-2 rounded-full bg-[#C9A14A] mt-1.5 flex-shrink-0"></span>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-baseline justify-between gap-1">
                          <span className="font-bold text-navy-primary dark:text-white block leading-snug truncate">{log.action || log.actionType || 'Aktivitas Petugas'}</span>
                          {timeStr && <span className="text-[9px] text-slate-400 font-mono flex-shrink-0">{timeStr}</span>}
                        </div>
                        <span className="text-[10px] font-semibold text-[#C9A14A] block">{actor} {log.role ? `[${log.role}]` : ''}</span>
                        <p className="text-[10px] text-slate-600 dark:text-slate-300 block leading-tight mt-0.5 break-words" title={log.details}>{log.details}</p>
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          </div>
          
          <div className="mt-4 pt-3 border-t border-slate-100 dark:border-slate-800 text-[10px] text-slate-400 dark:text-slate-500 flex justify-between items-center">
            <span>Sistem Otomatis Terintegrasi</span>
            <span className="font-bold text-emerald-600 dark:text-emerald-450 flex items-center gap-1">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse inline-block"></span>
              AKTIF
            </span>
          </div>
        </div>

      </div>

      {/* STUDI DAMPAK INTEGRASI SATRIA */}
      <div className="bg-white dark:bg-[#0C152B] border border-slate-200 dark:border-slate-800 rounded-2xl p-6 shadow-sm">
        <div className="flex items-center gap-2.5 mb-5 pb-3 border-b border-slate-100 dark:border-slate-800/40">
          <div className="p-1.5 bg-[#FDF9E2] dark:bg-[#201d12] rounded-lg">
            <Award size={18} className="text-[#C9A14A]" />
          </div>
          <div>
            <h3 className="text-sm font-bold text-navy-primary dark:text-white uppercase tracking-wider">
              Studi Dampak Integrasi SATRIA
            </h3>
            <p className="text-[11px] text-slate-500">Transformasi alur bantuan hukum sebelum dan setelah implementasi platform.</p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {/* BEFORE CONTAINER */}
          <div className="p-4 bg-rose-50/20 dark:bg-rose-950/5 border border-rose-100 dark:border-rose-950/20 rounded-xl">
            <div className="flex items-center gap-2 mb-3 border-b border-rose-100 dark:border-rose-950/25 pb-2">
              <span className="text-rose-500 text-[10px] font-black font-mono px-2 py-0.5 bg-rose-50 dark:bg-rose-950/25 rounded uppercase tracking-wider">
                SEBELUM SATRIA
              </span>
            </div>
            <ul className="grid grid-cols-1 sm:grid-cols-2 gap-x-4 gap-y-2 text-xs text-slate-650 dark:text-slate-400 font-medium leading-relaxed text-left">
              <li className="flex items-center gap-2">
                <span className="text-rose-500">✕</span>
                <span>Arsip manual &amp; sulit dicari</span>
              </li>
              <li className="flex items-center gap-2">
                <span className="text-rose-500">✕</span>
                <span>Rekap data manual</span>
              </li>
              <li className="flex items-center gap-2">
                <span className="text-rose-500">✕</span>
                <span>Status lewat telepon</span>
              </li>
              <li className="flex items-center gap-2">
                <span className="text-rose-500">✕</span>
                <span>Data layanan terfragmentasi</span>
              </li>
            </ul>
          </div>

          {/* AFTER CONTAINER */}
          <div className="p-4 bg-emerald-50/20 dark:bg-[#112f2a]/5 border border-emerald-150 dark:border-emerald-950/25 rounded-xl">
            <div className="flex items-center gap-2 mb-3 border-b border-emerald-100 dark:border-emerald-950/25 pb-2">
              <span className="text-emerald-600 dark:text-emerald-400 text-[10px] font-black font-mono px-2 py-0.5 bg-emerald-50 dark:bg-emerald-950/25 rounded uppercase tracking-wider">
                SESUDAH SATRIA
              </span>
            </div>
            <ul className="grid grid-cols-1 sm:grid-cols-2 gap-x-4 gap-y-2 text-xs text-navy-primary dark:text-slate-200 font-bold leading-relaxed text-left">
              <li className="flex items-center gap-2">
                <span className="text-emerald-600 dark:text-emerald-400">✓</span>
                <span>Arsip digital &amp; terstruktur</span>
              </li>
              <li className="flex items-center gap-2">
                <span className="text-emerald-600 dark:text-emerald-400">✓</span>
                <span>Sinkron otomatis Sheets</span>
              </li>
              <li className="flex items-center gap-2">
                <span className="text-emerald-600 dark:text-emerald-400">✓</span>
                <span>Keluarga melacak mandiri</span>
              </li>
              <li className="flex items-center gap-2">
                <span className="text-emerald-600 dark:text-emerald-400">✓</span>
                <span>Data terintegrasi satu pintu</span>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-4 text-center text-[10.5px] italic text-[#C9A14A] font-medium bg-[#FFFDF0] dark:bg-[#1C1A14] py-2 px-4 rounded-lg">
          "SATRIA mewujudkan layanan bantuan hukum rutan yang transparan, cepat, berintegritas tinggi, dan berorientasi pada masyarakat."
        </div>
      </div>

    </div>
  );
}
