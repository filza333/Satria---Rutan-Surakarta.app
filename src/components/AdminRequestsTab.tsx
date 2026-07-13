import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Search, 
  Download, 
  Clock, 
  Layers, 
  Gavel, 
  CheckCircle2,
  Printer
} from 'lucide-react';
import { LegalAidRequest, RequestStatus } from '../types';
import WorkspaceSyncPanel from './WorkspaceSyncPanel';

interface AdminRequestsTabProps {
  requests: LegalAidRequest[];
  isDashboardLoading: boolean;
  isSyncLoading?: boolean;
  onSyncLoadingChange?: (loading: boolean) => void;
  dashboardSearchText: string;
  setDashboardSearchText: (text: string) => void;
  dashboardFilterStatus: string;
  setDashboardFilterStatus: (status: string) => void;
  handleExportToExcel: () => void;
  handleImportRequests: (imported: LegalAidRequest[]) => void;
  handleArchiveDriveFile: (driveFileWebUrl: string, folderName?: string) => void;
  setAdminSelectedRequest: (req: LegalAidRequest | null) => void;
  setAdminStatusUpdate: (status: RequestStatus) => void;
  setAdminNotesUpdate: (notes: string) => void;
  setAdminLawyerUpdate: (lawyer: string) => void;
  recentlyUpdatedId: string | null;
  recentlyAddedId?: string | null;
  getStatusGlowColor: (status: RequestStatus) => string;
  onOpenPrintPreview?: (type: 'receipt' | 'audit_log' | 'archive', data: any) => void;
}

export default function AdminRequestsTab({
  requests,
  isDashboardLoading,
  isSyncLoading = false,
  onSyncLoadingChange,
  dashboardSearchText,
  setDashboardSearchText,
  dashboardFilterStatus,
  setDashboardFilterStatus,
  handleExportToExcel,
  handleImportRequests,
  handleArchiveDriveFile,
  setAdminSelectedRequest,
  setAdminStatusUpdate,
  setAdminNotesUpdate,
  setAdminLawyerUpdate,
  recentlyUpdatedId,
  recentlyAddedId,
  getStatusGlowColor,
  onOpenPrintPreview
}: AdminRequestsTabProps) {
  const [hoveredRequestId, setHoveredRequestId] = useState<string | null>(null);

  const filteredRequests = requests.filter(req => {
    const searchLower = dashboardSearchText.trim().toLowerCase();
    const matchText = !searchLower || 
                      (req.name || '').toLowerCase().includes(searchLower) || 
                      (req.id || '').toLowerCase().includes(searchLower) ||
                      (req.nik || '').toLowerCase().includes(searchLower) ||
                      (req.phone || '').toLowerCase().includes(searchLower) ||
                      (req.category || '').toLowerCase().includes(searchLower) ||
                      (req.assignedLawyer || '').toLowerCase().includes(searchLower);
    const matchStatus = dashboardFilterStatus === 'Semua' || req.status === dashboardFilterStatus;
    return matchText && matchStatus;
  });

  return (
    <div className="space-y-8 animate-fade-in text-left">
      
      {/* Google Sheets Sync panel at top */}
      <div className="bg-white dark:bg-[#0C152B] border border-slate-200 dark:border-slate-800 rounded-2xl p-6 shadow-sm">
        <WorkspaceSyncPanel 
          requests={requests}
          onImportRequests={handleImportRequests}
          onUploadCompleted={handleArchiveDriveFile}
          onSyncLoadingChange={onSyncLoadingChange}
        />
      </div>

      {/* Advanced search and responsive actions table */}
      <div className="bg-white dark:bg-[#0C152B] border border-slate-200 dark:border-slate-800 rounded-2xl shadow-sm overflow-hidden">
        <div className="p-6 border-b border-slate-200 dark:border-slate-800 flex flex-col md:flex-row justify-between items-stretch md:items-center gap-4">
          <div>
            <h3 className="text-base font-extrabold text-navy-primary dark:text-white">Verifikasi Permohonan BAKULAN GRATIS</h3>
            <p className="text-xs text-slate-500 mt-1">Ubah status, tunjuk kuasa hukum pendamping, dan set catatan rujukan secara terpusat.</p>
          </div>

          <div className="flex flex-wrap gap-2.5 items-center">
            <div className="relative">
              <span className="absolute left-3 top-2.5 text-slate-400">
                <Search size={14} />
              </span>
              <input 
                type="text" 
                value={dashboardSearchText}
                onChange={(e) => setDashboardSearchText(e.target.value)}
                placeholder="ID / Nama pemohon..."
                className="pl-9 pr-4 py-1.5 border border-slate-300 dark:border-slate-800 bg-slate-50 dark:bg-[#15233E] rounded-lg text-xs outline-none focus:border-[#C9A14A] focus:ring-1 focus:ring-[#C9A14A] w-48 font-medium text-navy-primary dark:text-slate-100"
              />
            </div>

            <select
              value={dashboardFilterStatus}
              onChange={(e) => setDashboardFilterStatus(e.target.value)}
              className="border border-slate-300 dark:border-slate-800 bg-slate-50 dark:bg-[#15233E] text-xs rounded-lg px-2.5 py-1.5 outline-none font-bold focus:border-[#C9A14A] text-navy-primary dark:text-slate-100 focus:ring-1 focus:ring-[#C9A14A]"
            >
              <option value="Semua">Semua Status</option>
              <option value="Verifikasi">Verifikasi</option>
              <option value="Koordinasi LBH">Koordinasi LBH</option>
              <option value="Pendampingan">Pendampingan</option>
              <option value="Selesai">Selesai</option>
            </select>

            <button
              onClick={handleExportToExcel}
              className="bg-[#102344] hover:bg-[#071328] dark:bg-slate-800 dark:hover:bg-slate-750 text-white px-3 py-1.5 rounded-lg text-xs font-bold flex items-center gap-1.5 transition-all shadow-sm cursor-pointer border border-[#C9A14A]/30 h-[34px]"
            >
              <Download size={13} className="text-[#C9A14A]" />
              <span>Ekspor Excel</span>
            </button>
          </div>
        </div>

        <div className="overflow-x-auto max-h-[600px] overflow-y-auto relative border border-slate-200 dark:border-slate-800/65 rounded-xl shadow-inner bg-white dark:bg-[#0b1322]">
          <table className="w-full text-left text-xs border-collapse">
            <thead className="sticky top-0 z-10 bg-slate-100 dark:bg-[#121f37] border-b-2 border-slate-200 dark:border-[#1a2b47] shadow-[0_2px_4px_rgba(0,0,0,0.05)]">
              <tr className="text-slate-600 dark:text-slate-300 uppercase font-black text-[10px]">
                <th className="p-4 bg-slate-100 dark:bg-[#121f37]">ID Berkas</th>
                <th className="p-4 bg-slate-100 dark:bg-[#121f37]">Nama Pemohon</th>
                <th className="p-4 bg-slate-100 dark:bg-[#121f37]">Kategori Kasus</th>
                <th className="p-4 bg-slate-100 dark:bg-[#121f37]">No. Telp</th>
                <th className="p-4 bg-slate-100 dark:bg-[#121f37]">Status</th>
                <th className="p-4 bg-slate-100 dark:bg-[#121f37]">Kuasa Hukum</th>
                <th className="p-4 text-center bg-slate-100 dark:bg-[#121f37]">Tindakan</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800/45">
              {isDashboardLoading || isSyncLoading ? (
                Array.from({ length: 4 }).map((_, idx) => (
                  <tr key={idx} className="animate-pulse border-b border-slate-100 dark:border-slate-800/45">
                    <td className="p-4"><div className="h-4 bg-slate-200 dark:bg-slate-700 rounded w-16"></div></td>
                    <td className="p-4">
                      <div className="h-4 bg-slate-200 dark:bg-slate-700 rounded w-32 mb-2"></div>
                      <div className="h-3 bg-slate-100 dark:bg-slate-800 rounded w-24"></div>
                    </td>
                    <td className="p-4"><div className="h-5 bg-amber-500/10 dark:bg-amber-950/20 rounded w-20"></div></td>
                    <td className="p-4"><div className="h-4 bg-slate-200 dark:bg-slate-700 rounded w-24"></div></td>
                    <td className="p-4"><div className="h-6 bg-slate-200 dark:bg-slate-700 rounded-full w-24"></div></td>
                    <td className="p-4"><div className="h-4 bg-slate-200 dark:bg-slate-700 rounded w-28"></div></td>
                    <td className="p-4 text-center"><div className="h-7 bg-slate-200 dark:bg-slate-700 rounded-lg w-16 mx-auto"></div></td>
                  </tr>
                ))
              ) : (
                <AnimatePresence mode="popLayout">
                  {filteredRequests.map((req, index) => {
                    const start = new Date(req.createdAt).getTime();
                    const end = req.status === 'Selesai' && req.updatedAt 
                      ? new Date(req.updatedAt).getTime() 
                      : Date.now();
                    const daysElapsed = Math.max(1, Math.floor((end - start) / (1000 * 3600 * 24)));
                    const isBreachedSla = req.status !== 'Selesai' && daysElapsed > 14;
                    const isNearingSlaLimit = req.status !== 'Selesai' && daysElapsed >= 10 && daysElapsed <= 14;
  
                    const isRecentlyUpdatedRow = recentlyUpdatedId === req.id;
                    const isRecentlyAddedRow = recentlyAddedId === req.id || (Date.now() - start < 15000);
                    const isDynamicEvent = isRecentlyUpdatedRow || isRecentlyAddedRow;

                    return (
                      <motion.tr 
                        layout
                        key={`${req.id}-${index}`} 
                        initial={
                          isRecentlyAddedRow
                            ? { opacity: 0, x: -45, y: -20, scale: 0.9, backgroundColor: "rgba(16, 185, 129, 0.45)" }
                            : isRecentlyUpdatedRow
                              ? { opacity: 0, scale: 0.93, backgroundColor: "rgba(59, 130, 246, 0.45)" }
                              : { opacity: 0, y: 15, scale: 0.98 }
                        }
                        animate={
                          isRecentlyAddedRow
                            ? { 
                                opacity: 1, 
                                x: 0, 
                                y: 0, 
                                scale: [0.9, 1.025, 0.99, 1], 
                                backgroundColor: ["rgba(16, 185, 129, 0.45)", "rgba(16, 185, 129, 0.18)", "rgba(16, 185, 129, 0)"] 
                              }
                            : isRecentlyUpdatedRow
                              ? { 
                                  opacity: 1, 
                                  scale: [0.93, 1.02, 0.99, 1], 
                                  backgroundColor: ["rgba(59, 130, 246, 0.45)", "rgba(201, 161, 74, 0.35)", "rgba(59, 130, 246, 0.1)", "rgba(0, 0, 0, 0)"] 
                                }
                              : { opacity: 1, y: 0, scale: 1, backgroundColor: "rgba(0, 0, 0, 0)" }
                        }
                        exit={{ opacity: 0, y: -15, scale: 0.96 }}
                        transition={{ 
                          duration: isDynamicEvent ? 0.85 : 0.35, 
                          ease: [0.16, 1, 0.3, 1],
                          delay: isDynamicEvent ? 0 : Math.min(index * 0.04, 0.35)
                        }}
                        className={`transition-all duration-300 border-b border-slate-100 dark:border-slate-800/40 ${
                          isRecentlyAddedRow
                            ? '!bg-emerald-50/85 dark:!bg-emerald-950/45 !border-l-4 !border-l-emerald-500 shadow-md relative z-20'
                            : isRecentlyUpdatedRow
                              ? '!bg-blue-50/85 dark:!bg-blue-950/45 !border-l-4 !border-l-blue-500 shadow-md relative z-20'
                              : isBreachedSla
                                ? 'animate-sla-breached relative'
                                : isNearingSlaLimit 
                                  ? 'animate-pulse-orange border-left-orange-sla relative' 
                                  : index % 2 === 0
                                    ? 'bg-white dark:bg-[#0c1424] hover:bg-gold-cream/40 dark:hover:bg-[#1a2c48]'
                                    : 'bg-slate-100/75 dark:bg-[#121d30] hover:bg-gold-cream/40 dark:hover:bg-[#1a2c48]'
                        }`}
                      >
                        <td 
                          className="p-4 font-mono font-bold text-[#1E3E7A] dark:text-cyan-400 relative cursor-pointer"
                          onMouseEnter={() => setHoveredRequestId(req.id)}
                          onMouseLeave={() => setHoveredRequestId(null)}
                        >
                          <div className="flex items-center gap-1.5 flex-wrap">
                            <span>{req.id}</span>
                            {isRecentlyAddedRow && (
                              <motion.span 
                                initial={{ scale: 0, rotate: -15 }}
                                animate={{ scale: [1, 1.15, 1], rotate: 0 }}
                                transition={{ repeat: Infinity, duration: 1.4, ease: "easeInOut" }}
                                className="px-2 py-0.5 bg-gradient-to-r from-emerald-500 to-teal-600 text-white text-[9px] font-sans font-black rounded-full shadow-sm uppercase tracking-wider inline-flex items-center gap-1 border border-emerald-300"
                              >
                                <span className="w-1.5 h-1.5 rounded-full bg-white animate-ping"></span>
                                ✨ BARU
                              </motion.span>
                            )}
                            {isRecentlyUpdatedRow && (
                              <motion.span 
                                initial={{ scale: 0, rotate: 15 }}
                                animate={{ scale: [1, 1.15, 1], rotate: 0 }}
                                transition={{ repeat: Infinity, duration: 1.4, ease: "easeInOut" }}
                                className="px-2 py-0.5 bg-gradient-to-r from-blue-600 to-indigo-600 text-white text-[9px] font-sans font-black rounded-full shadow-sm uppercase tracking-wider inline-flex items-center gap-1 border border-blue-300"
                              >
                                <span className="w-1.5 h-1.5 rounded-full bg-white animate-ping"></span>
                                ⚡ DIPERBARUI
                              </motion.span>
                            )}
                          </div>
                          {hoveredRequestId === req.id && (
                            <div className="absolute left-4 bottom-full mb-2 z-40 w-64 bg-[#0B1C38] text-white p-4 rounded-xl border border-[#C9A14A]/40 shadow-xl pointer-events-none text-[11px] leading-relaxed">
                              <div className="font-bold border-b border-slate-700 pb-1 mb-2">Kronologi Perkara:</div>
                              <div className="italic text-slate-300 font-sans">"{req.chronology || 'Tidak ada catatan kronologi.'}"</div>
                            </div>
                          )}
                        </td>
                        <td className="p-4">
                          <div className="font-bold text-navy-primary dark:text-white">{req.name}</div>
                          <div className="text-[10px] text-slate-500 font-medium mt-0.5">NIK: {req.nik}</div>
                        </td>
                        <td className="p-4">
                          <span className="px-2 py-0.5 bg-[#FFF5E6] dark:bg-amber-950/20 text-[#D48200] rounded text-[10px] font-bold font-mono">
                            {req.category}
                          </span>
                        </td>
                        <td className="p-4 font-mono font-medium text-slate-600 dark:text-slate-400">{req.phone}</td>
                        <td className="p-4">
                          <motion.span
                            animate={
                              recentlyUpdatedId === req.id
                                ? {
                                    scale: [1, 1.14, 0.94, 1.06, 1],
                                    opacity: [0.8, 1, 0.8, 1],
                                    boxShadow: [
                                      `0 0 0 0px rgba(${getStatusGlowColor(req.status)}, 0)`,
                                      `0 0 0 14px rgba(${getStatusGlowColor(req.status)}, 0.45)`,
                                      `0 0 0 28px rgba(${getStatusGlowColor(req.status)}, 0.25)`,
                                      `0 0 0 0px rgba(${getStatusGlowColor(req.status)}, 0)`
                                    ]
                                  }
                                : { 
                                    scale: 1, 
                                    opacity: 1, 
                                    boxShadow: `0 0 0 0px rgba(${getStatusGlowColor(req.status)}, 0)` 
                                  }
                            }
                            transition={
                              recentlyUpdatedId === req.id
                                ? {
                                    duration: 1.15,
                                    repeat: Infinity,
                                    repeatType: "loop",
                                    ease: "easeInOut"
                                  }
                                : {
                                    duration: 0.5,
                                    ease: "easeOut"
                                  }
                            }
                            className={`px-3 py-1.5 rounded-full text-[10px] font-bold inline-flex items-center gap-1.5 border transition-all duration-500 shadow-sm relative overflow-hidden ${
                              req.status === 'Verifikasi' ? 'bg-green-50 text-green-700 border-green-200 dark:bg-green-950/20 dark:text-green-400' :
                              req.status === 'Koordinasi LBH' ? 'bg-blue-50 text-blue-700 border-blue-200 dark:bg-blue-950/20 dark:text-blue-400' :
                              req.status === 'Pendampingan' ? 'bg-amber-50 text-amber-700 border-amber-200 dark:bg-amber-950/20 dark:text-amber-400' :
                              'bg-purple-50 text-purple-700 border-purple-200 dark:bg-purple-950/20 dark:text-purple-400'
                            }`}
                          >
                            <AnimatePresence mode="wait">
                              <motion.div
                                key={req.status}
                                initial={{ y: 8, opacity: 0, scale: 0.85 }}
                                animate={{ y: 0, opacity: 1, scale: 1 }}
                                exit={{ y: -8, opacity: 0, scale: 0.85 }}
                                transition={{ type: "spring", stiffness: 450, damping: 24 }}
                                className="flex items-center gap-1.5 h-full shrink-0"
                              >
                                {req.status === 'Verifikasi' && (
                                  <motion.div
                                    animate={{ rotate: 360 }}
                                    transition={{ repeat: Infinity, duration: 8, ease: "linear" }}
                                    className="shrink-0 flex items-center justify-center text-green-600 dark:text-green-400"
                                  >
                                    <Clock size={11} />
                                  </motion.div>
                                )}
                                {req.status === 'Koordinasi LBH' && (
                                  <motion.div
                                    animate={{ y: [0, -1, 0, 1, 0] }}
                                    transition={{ repeat: Infinity, duration: 2.5, ease: "easeInOut" }}
                                    className="shrink-0 flex items-center justify-center text-blue-600 dark:text-blue-400"
                                  >
                                    <Layers size={11} />
                                  </motion.div>
                                )}
                                {req.status === 'Pendampingan' && (
                                  <motion.div
                                    animate={{ rotate: [-8, 8, -8] }}
                                    transition={{ repeat: Infinity, duration: 3, ease: "easeInOut" }}
                                    className="shrink-0 flex items-center justify-center text-amber-600 dark:text-amber-400"
                                  >
                                    <Gavel size={11} />
                                  </motion.div>
                                )}
                                {req.status === 'Selesai' && (
                                  <motion.div
                                    initial={{ scale: 0.5 }}
                                    animate={{ scale: [1, 1.25, 1] }}
                                    transition={{ type: "tween", duration: 0.5, ease: "easeOut" }}
                                    className="shrink-0 text-purple-600 dark:text-purple-400 flex items-center justify-center"
                                  >
                                    <CheckCircle2 size={11} />
                                  </motion.div>
                                )}
                                
                                <span className="tracking-wider text-[10px] uppercase font-extrabold">{req.status}</span>
                              </motion.div>
                            </AnimatePresence>
         
                            {/* Ripple effect line when status changes */}
                            {recentlyUpdatedId === req.id && (
                              <motion.span
                                initial={{ left: '-100%', opacity: 0.5 }}
                                animate={{ left: '100%' }}
                                transition={{ duration: 0.75, ease: "easeInOut", repeat: 1 }}
                                className="absolute inset-0 bg-white/40 block w-1/3 skew-x-12 filter blur-[2px]"
                              />
                            )}
                          </motion.span>
                        </td>
                        <td className="p-4 font-bold text-slate-700 dark:text-slate-300 truncate max-w-[140px]">{req.assignedLawyer || 'Belum Ditunjuk'}</td>
                        <td className="p-4 text-center">
                          <div className="flex items-center justify-center gap-1.5">
                            <button
                              onClick={() => {
                                setAdminSelectedRequest(req);
                                setAdminStatusUpdate(req.status);
                                setAdminNotesUpdate(req.statusRemarks || '');
                                setAdminLawyerUpdate(req.assignedLawyer || '');
                              }}
                              className="bg-[#C9A14A]/10 hover:bg-[#C9A14A] text-[#C9A14A] hover:text-white px-3 py-1.5 rounded-lg font-black text-[10px] transition-all cursor-pointer"
                            >
                              Kelola
                            </button>
                            {onOpenPrintPreview && (
                              <button
                                onClick={() => onOpenPrintPreview('receipt', req)}
                                title="Pratinjau & Cetak Bukti Pendaftaran"
                                className="bg-slate-100 dark:bg-slate-800 hover:bg-[#102344] text-slate-600 dark:text-slate-300 hover:text-[#C9A14A] p-1.5 rounded-lg transition-all cursor-pointer border border-slate-200 dark:border-slate-700"
                              >
                                <Printer size={13} />
                              </button>
                            )}
                          </div>
                        </td>
                      </motion.tr>
                    );
                  })}
                </AnimatePresence>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
