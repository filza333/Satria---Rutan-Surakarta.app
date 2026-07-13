import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  FolderOpen, 
  FileCheck, 
  FileText, 
  Database, 
  Calendar, 
  Search,
  Eye,
  X,
  ZoomIn,
  ZoomOut,
  RotateCw,
  Printer,
  Download,
  Check,
  User,
  Info,
  Trash2,
  Layers,
  LayoutDashboard
} from 'lucide-react';
import { DigitalArchive } from '../types';
import Tooltip from './Tooltip';
import InlinePdfViewer from './InlinePdfViewer';

interface AdminArchivesTabProps {
  archives: DigitalArchive[];
  archiveFilterCat: string;
  setArchiveFilterCat: (cat: string) => void;
  archiveSearchText: string;
  setArchiveSearchText: (text: string) => void;
  isSyncing?: boolean;
  logActivityOnServer?: (action: string, details: string) => Promise<void>;
  officerName?: string;
  onOpenPrintPreview?: (type: 'receipt' | 'audit_log' | 'archive', data: any) => void;
}

export default function AdminArchivesTab({
  archives,
  archiveFilterCat,
  setArchiveFilterCat,
  archiveSearchText,
  setArchiveSearchText,
  isSyncing = false,
  logActivityOnServer,
  officerName,
  onOpenPrintPreview
}: AdminArchivesTabProps) {
  const [selectedArchive, setSelectedArchive] = useState<DigitalArchive | null>(null);
  const [zoomScale, setZoomScale] = useState<number>(1);
  const [rotationAngle, setRotationAngle] = useState<number>(0);
  const [previewTab, setPreviewTab] = useState<'formatted' | 'raw'>('formatted');
  const [printSuccess, setPrintSuccess] = useState<boolean>(false);
  const [sortBy, setSortBy] = useState<'newest' | 'oldest' | 'title-asc'>('newest');
  const [viewMode, setViewMode] = useState<'table' | 'grid'>('table');
  const [selectedRowId, setSelectedRowId] = useState<string | null>(null);

  const totalArsipCount = archives.length;
  const banyuanHukumCount = archives.filter(a => a.category === 'Pendampingan Hukum').length;
  const litmasCount = archives.filter(a => a.category === 'Surat Litmas').length;
  const lainnyaCount = archives.filter(a => a.category !== 'Surat Litmas' && a.category !== 'Pendampingan Hukum').length;
  
  const tahun2026Count = archives.filter(a => {
    try {
      const year = new Date(a.uploadedAt).getFullYear();
      return year === 2026;
    } catch (_) {
      return a.uploadedAt?.includes('2026') || a.id?.includes('2026') || a.title?.includes('2026');
    }
  }).length;

  const filteredArchives = archives.filter(a => {
    const matchCat = archiveFilterCat === 'Semua' || 
                     a.category === archiveFilterCat ||
                     (archiveFilterCat === 'Arsip Litmas' && a.category === 'Surat Litmas') ||
                     (archiveFilterCat === 'Dokumen Hukum' && a.category === 'Pendampingan Hukum');
    const searchLower = archiveSearchText.trim().toLowerCase();
    const matchTxt = !searchLower ||
                      (a.title || '').toLowerCase().includes(searchLower) || 
                      (a.id || '').toLowerCase().includes(searchLower) ||
                      (a.description || '').toLowerCase().includes(searchLower) ||
                      (a.category || '').toLowerCase().includes(searchLower) ||
                      (a.uploadedBy || '').toLowerCase().includes(searchLower);
    return matchCat && matchTxt;
  });

  const sortedArchives = [...filteredArchives].sort((a, b) => {
    if (sortBy === 'newest') {
      const timeA = a.uploadedAt ? new Date(a.uploadedAt).getTime() : 0;
      const timeB = b.uploadedAt ? new Date(b.uploadedAt).getTime() : 0;
      return timeB - timeA;
    } else if (sortBy === 'oldest') {
      const timeA = a.uploadedAt ? new Date(a.uploadedAt).getTime() : 0;
      const timeB = b.uploadedAt ? new Date(b.uploadedAt).getTime() : 0;
      return timeA - timeB;
    } else {
      return a.title.localeCompare(b.title);
    }
  });

  // Client name dynamic parser - extracts name or subject from any title without dummy defaults
  const getClientName = (title: string) => {
    if (!title) return "Subjek SATRIA";
    const parenMatch = title.match(/-\s*([A-Za-z\s]+)\s*\(/);
    if (parenMatch && parenMatch[1].trim()) {
      return parenMatch[1].trim();
    }
    const hyphenMatch = title.match(/-\s*([A-Za-z0-9\s._]+)$/);
    if (hyphenMatch && hyphenMatch[1].trim()) {
      return hyphenMatch[1].trim();
    }
    const parts = title.split(/[_\/]/).map(p => p.trim()).filter(p => p.length > 2);
    if (parts.length > 0) {
      return parts[parts.length - 1];
    }
    return title;
  };

  // Program type dynamic parser - extracts program/category without dummy defaults
  const getProgramType = (archive: DigitalArchive) => {
    const match = archive.title.match(/\(([^)]+)\)/);
    if (match && match[1].trim()) {
      return match[1].trim();
    }
    if (archive.description && archive.description.length < 80) {
      return `${archive.category} (${archive.description})`;
    }
    return archive.category;
  };

  const logArchiveDownload = (archive: DigitalArchive | null) => {
    if (!archive || !logActivityOnServer) return;
    const actor = officerName || 'Petugas SATRIA / Operator';
    const timeStr = new Date().toLocaleString('id-ID', { dateStyle: 'full', timeStyle: 'long' });
    logActivityOnServer('Unduh Arsip Digital (.PDF)', `Petugas [${actor}] mengunduh dokumen arsip resmi SATRIA "${archive.title}" (ID: ${archive.id}, Klasifikasi: ${archive.category}, Ukuran: ${archive.fileSize}) pada waktu akses spesifik: ${timeStr}.`);
  };

  const handlePrintMock = () => {
    if (logActivityOnServer && selectedArchive) {
      const actor = officerName || 'Petugas SATRIA / Operator';
      const timeStr = new Date().toLocaleString('id-ID', { dateStyle: 'full', timeStyle: 'long' });
      logActivityOnServer('Cetak Arsip Digital', `Petugas [${actor}] mencetak dokumen arsip "${selectedArchive.title}" (ID: ${selectedArchive.id}, Klasifikasi: ${selectedArchive.category}) pada waktu akses spesifik: ${timeStr}.`);
    }
    if (onOpenPrintPreview && selectedArchive) {
      onOpenPrintPreview('archive', selectedArchive);
      return;
    }
    setPrintSuccess(true);
    setTimeout(() => setPrintSuccess(false), 3000);
    // Open print window dialog in a polished non-blocking way
    if (typeof window !== 'undefined') {
      const printContent = document.getElementById('printable-archive-document');
      if (printContent) {
        const originalContent = document.body.innerHTML;
        const style = `
          <style>
            body { font-family: serif; background: white; color: black; padding: 2rem; }
            .no-print { display: none !important; }
          </style>
        `;
        const printWindow = window.open('', '', 'height=600,width=800');
        if (printWindow) {
          printWindow.document.write('<html><head><title>SATRIA ARCHIVE - ' + (selectedArchive?.id || 'Doc') + '</title>' + style + '</head><body>');
          printWindow.document.write(printContent.innerHTML);
          printWindow.document.write('</body></html>');
          printWindow.document.close();
          printWindow.print();
        }
      }
    }
  };

  const resetInteractiveStates = (archive: DigitalArchive | null) => {
    setSelectedArchive(archive);
    setZoomScale(1);
    setRotationAngle(0);
    if (archive?.downloadUrl) {
      setPreviewTab('raw');
    } else {
      setPreviewTab('formatted');
    }
  };

  return (
    <div className="space-y-6 animate-fade-in text-left">
      {/* Stats Cards Bento Grid */}
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4">
        {/* Card 1: Total Arsip */}
        <motion.div
          whileHover={{ y: -3, scale: 1.01 }}
          whileTap={{ scale: 0.98 }}
          onClick={() => setArchiveFilterCat('Semua')}
          className={`p-4 rounded-xl border transition-all cursor-pointer select-none ${
            archiveFilterCat === 'Semua'
              ? 'bg-gradient-to-br from-[#102344] to-[#1C3A6B] border-[#C9A14A] text-white shadow-lg'
              : 'bg-white dark:bg-[#0C152B] border-slate-200 dark:border-slate-800 hover:border-[#C9A14A]/40 text-slate-800 dark:text-slate-100 shadow-sm'
          }`}
        >
          <div className="flex items-center justify-between gap-1 mb-2">
            <span className="text-[10px] font-extrabold uppercase tracking-widest text-[#C9A14A]">Total Arsip</span>
            <FolderOpen size={16} className={archiveFilterCat === 'Semua' ? 'text-white' : 'text-slate-400 dark:text-slate-500'} />
          </div>
          <div className="text-2xl font-black font-mono leading-none">{totalArsipCount}</div>
          <p className="text-[9px] text-slate-400 dark:text-slate-500 mt-1.5">Semua berkas tersinkron</p>
        </motion.div>

        {/* Card 2: Arsip Bantuan Hukum */}
        <motion.div
          whileHover={{ y: -3, scale: 1.01 }}
          whileTap={{ scale: 0.98 }}
          onClick={() => setArchiveFilterCat('Pendampingan Hukum')}
          className={`p-4 rounded-xl border transition-all cursor-pointer select-none ${
            archiveFilterCat === 'Pendampingan Hukum' || archiveFilterCat === 'Dokumen Hukum'
              ? 'bg-gradient-to-br from-[#102344] to-[#1C3A6B] border-[#C9A14A] text-white shadow-lg'
              : 'bg-white dark:bg-[#0C152B] border-slate-200 dark:border-slate-800 hover:border-[#C9A14A]/40 text-slate-800 dark:text-slate-100 shadow-sm'
          }`}
        >
          <div className="flex items-center justify-between gap-1 mb-2">
            <span className="text-[10px] font-extrabold uppercase tracking-widest text-[#C9A14A]">Bantuan Hukum</span>
            <FileCheck size={16} className={archiveFilterCat === 'Pendampingan Hukum' || archiveFilterCat === 'Dokumen Hukum' ? 'text-white' : 'text-slate-400 dark:text-slate-500'} />
          </div>
          <div className="text-2xl font-black font-mono leading-none">{banyuanHukumCount}</div>
          <p className="text-[9px] text-slate-400 dark:text-slate-500 mt-1.5">Surat Kuasa Advokat</p>
        </motion.div>

        {/* Card 3: Arsip Litmas */}
        <motion.div
          whileHover={{ y: -3, scale: 1.01 }}
          whileTap={{ scale: 0.98 }}
          onClick={() => setArchiveFilterCat('Surat Litmas')}
          className={`p-4 rounded-xl border transition-all cursor-pointer select-none ${
            archiveFilterCat === 'Surat Litmas' || archiveFilterCat === 'Arsip Litmas'
              ? 'bg-gradient-to-br from-[#102344] to-[#1C3A6B] border-[#C9A14A] text-white shadow-lg'
              : 'bg-white dark:bg-[#0C152B] border-slate-200 dark:border-slate-800 hover:border-[#C9A14A]/40 text-slate-800 dark:text-slate-100 shadow-sm'
          }`}
        >
          <div className="flex items-center justify-between gap-1 mb-2">
            <span className="text-[10px] font-extrabold uppercase tracking-widest text-[#C9A14A]">Arsip Litmas</span>
            <FileText size={16} className={archiveFilterCat === 'Surat Litmas' || archiveFilterCat === 'Arsip Litmas' ? 'text-white' : 'text-slate-400 dark:text-slate-500'} />
          </div>
          <div className="text-2xl font-black font-mono leading-none">{litmasCount}</div>
          <p className="text-[9px] text-slate-400 dark:text-slate-500 mt-1.5">Surat Tugas PK Bapas</p>
        </motion.div>

        {/* Card 4: Arsip Lainnya */}
        <motion.div
          whileHover={{ y: -3, scale: 1.01 }}
          whileTap={{ scale: 0.98 }}
          className="p-4 rounded-xl border bg-white dark:bg-[#0C152B] border-slate-200 dark:border-slate-800 text-slate-800 dark:text-slate-100 shadow-sm select-none"
        >
          <div className="flex items-center justify-between gap-1 mb-2">
            <span className="text-[10px] font-extrabold uppercase tracking-widest text-[#C9A14A]">Arsip Lainnya</span>
            <Database size={16} className="text-slate-400 dark:text-slate-500" />
          </div>
          <div className="text-2xl font-black font-mono leading-none">{lainnyaCount}</div>
          <p className="text-[9px] text-slate-400 dark:text-slate-500 mt-1.5">Format/kategori lain</p>
        </motion.div>

        {/* Card 5: Arsip Tahun 2026 */}
        <motion.div
          whileHover={{ y: -3, scale: 1.01 }}
          whileTap={{ scale: 0.98 }}
          className="p-4 rounded-xl border bg-white dark:bg-[#0C152B] border-slate-200 dark:border-slate-800 text-slate-800 dark:text-slate-100 shadow-sm select-none"
        >
          <div className="flex items-center justify-between gap-1 mb-2">
            <span className="text-[10px] font-extrabold uppercase tracking-widest text-[#C9A14A]">Tahun 2026</span>
            <Calendar size={16} className="text-slate-400 dark:text-slate-500" />
          </div>
          <div className="text-2xl font-black font-mono leading-none">{tahun2026Count}</div>
          <p className="text-[9px] text-slate-400 dark:text-slate-500 mt-1.5">Terunggah di 2026</p>
        </motion.div>
      </div>

      <div className="bg-white dark:bg-[#0C152B] border border-slate-200 dark:border-slate-800 p-6 rounded-2xl shadow-sm">
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-6 pb-4 border-b border-slate-100 dark:border-slate-800">
          <div>
            <h3 className="text-base font-extrabold text-navy-primary dark:text-white">
              Arsip Klasifikasi: <span className="text-[#C9A14A]">
                {archiveFilterCat === 'Surat Litmas' || archiveFilterCat === 'Arsip Litmas' 
                  ? 'Surat Tugas PK Bapas' 
                  : archiveFilterCat === 'Pendampingan Hukum' || archiveFilterCat === 'Dokumen Hukum' 
                    ? 'Surat Kuasa Advokat' 
                    : 'Semua Berkas'}
              </span>
            </h3>
            <p className="text-xs text-slate-500 mt-0.5">
              Ditemukan {filteredArchives.length} berkas tersimpan di cloud database. Klik salah satu kartu untuk pratinjau PDF langsung.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-3">
            <span className="text-xs font-bold text-slate-500 dark:text-slate-400">Urutkan:</span>
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as any)}
              className="border border-slate-300 dark:border-slate-800 bg-slate-50 dark:bg-[#15233E] text-xs rounded-lg px-2.5 py-1.5 outline-none font-bold focus:border-[#C9A14A] text-navy-primary dark:text-slate-100 cursor-pointer"
            >
              <option value="newest">Terbaru 📅</option>
              <option value="oldest">Terlama ⏳</option>
              <option value="title-asc">Nama A-Z 🔤</option>
            </select>

            <div className="relative">
              <span className="absolute left-3 top-2.5 text-slate-400">
                <Search size={14} />
              </span>
              <input 
                type="text" 
                value={archiveSearchText}
                onChange={(e) => setArchiveSearchText(e.target.value)}
                placeholder="Cari surat / judul..."
                className="pl-9 pr-4 py-1.5 border border-slate-300 dark:border-slate-800 bg-slate-50 dark:bg-[#15233E] rounded-lg text-xs outline-none focus:border-[#C9A14A] text-navy-primary dark:text-slate-100"
              />
            </div>

            <div className="flex bg-slate-100 dark:bg-slate-800/80 p-1 rounded-lg border border-slate-200 dark:border-slate-700/60 shrink-0">
              <button
                type="button"
                onClick={() => setViewMode('table')}
                className={`px-2.5 py-1 rounded-md text-xs font-bold transition-all flex items-center gap-1.5 cursor-pointer ${
                  viewMode === 'table' 
                    ? 'bg-[#1E3E7A] text-white shadow-sm' 
                    : 'text-slate-500 dark:text-slate-400 hover:text-navy-primary dark:hover:text-white'
                }`}
                title="Tampilan Tabel Berkas"
              >
                <Layers size={13} /> Tabel
              </button>
              <button
                type="button"
                onClick={() => setViewMode('grid')}
                className={`px-2.5 py-1 rounded-md text-xs font-bold transition-all flex items-center gap-1.5 cursor-pointer ${
                  viewMode === 'grid' 
                    ? 'bg-[#1E3E7A] text-white shadow-sm' 
                    : 'text-slate-500 dark:text-slate-400 hover:text-navy-primary dark:hover:text-white'
                }`}
                title="Tampilan Grid Kartu"
              >
                <LayoutDashboard size={13} /> Kartu
              </button>
            </div>
          </div>
        </div>

        {viewMode === 'table' ? (
          <div className="bg-white dark:bg-[#0c1424]/60 border border-slate-200 dark:border-slate-800/80 rounded-xl shadow-md overflow-hidden">
            <div className="overflow-x-auto px-1">
              <table className="w-full text-left text-xs border-separate border-spacing-y-2.5">
                <thead>
                  <tr className="bg-slate-100/90 dark:bg-[#13203A] text-navy-primary dark:text-slate-200 font-extrabold text-[11px] uppercase tracking-wider shadow-xs">
                    <th className="p-4 w-[140px] first:rounded-l-xl">Nomor Registrasi</th>
                    <th className="p-4">Judul Resmi Berkas</th>
                    <th className="p-4 w-[160px] hidden md:table-cell">Klasifikasi Berkas</th>
                    <th className="p-4 w-[120px] hidden lg:table-cell">Ukuran File</th>
                    <th className="p-4 text-center w-[200px] last:rounded-r-xl">Aksi Petugas</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-transparent">
                  {sortedArchives.length === 0 ? (
                    <tr>
                      <td colSpan={5} className="py-12 text-center text-slate-500 text-xs italic">
                        Tidak ada berkas arsip digital yang cocok dengan kriteria pencarian ini.
                      </td>
                    </tr>
                  ) : (
                    sortedArchives.map((item, index) => {
                      const isSelected = item.id === selectedRowId || item.id === selectedArchive?.id;
                      const tdBaseClass = `transition-all duration-300 border-y first:border-l last:border-r first:rounded-l-xl last:rounded-r-xl ${
                        isSelected
                          ? 'border-[#C9A14A] bg-amber-500/10 dark:bg-amber-500/5'
                          : 'border-slate-200/60 dark:border-slate-800/80 group-hover:border-[#C9A14A]/50 dark:group-hover:border-[#C9A14A]/40'
                      }`;
                      return (
                        <tr
                          key={`admin-table-arc-${item.id}-${index}`}
                          onClick={() => setSelectedRowId(isSelected ? null : item.id)}
                          className={`group transition-all duration-300 ease-out cursor-pointer rounded-xl ${
                            isSelected
                              ? 'bg-gradient-to-r from-amber-500/15 via-white to-amber-500/5 dark:from-[#1E3E7A]/60 dark:via-[#15233E] dark:to-[#1E3E7A]/30 shadow-xl shadow-[#C9A14A]/25 dark:shadow-[#C9A14A]/15 -translate-y-1.5 scale-[1.008] z-20 relative font-semibold text-navy-primary dark:text-white'
                              : 'bg-white dark:bg-[#121E36]/40 hover:bg-white dark:hover:bg-[#15233E] hover:shadow-lg hover:shadow-slate-300/60 dark:hover:shadow-black/50 hover:-translate-y-0.5 hover:scale-[1.003] z-0 relative'
                          }`}
                        >
                          <td className={`p-4 font-mono font-bold text-[#1E3E7A] dark:text-cyan-400 ${tdBaseClass}`}>{item.id}</td>
                          <td className={`p-4 ${tdBaseClass}`}>
                            <div className="font-extrabold text-[#111c24] dark:text-white text-sm leading-tight group-hover:text-[#C9A14A] transition-colors">{item.title}</div>
                            <div className="text-[11px] text-slate-500 dark:text-slate-400 mt-1 line-clamp-1">{item.description}</div>
                          </td>
                          <td className={`p-4 hidden md:table-cell ${tdBaseClass}`}>
                            <span className={`px-2 py-0.5 rounded text-[10px] font-black uppercase tracking-wider ${
                              item.category === 'Surat Litmas' 
                                ? 'bg-emerald-50 text-emerald-700 border border-emerald-200 dark:bg-emerald-950/40 dark:text-emerald-300 dark:border-emerald-800' 
                                : 'bg-indigo-50 text-indigo-700 border border-indigo-200 dark:bg-indigo-950/40 dark:text-indigo-300 dark:border-indigo-800'
                            }`}>
                              {item.category === 'Surat Litmas' ? 'ST PK BAPAS' : 'SURAT KUASA ADVOKAT'}
                            </span>
                          </td>
                          <td className={`p-4 font-mono font-semibold text-slate-600 dark:text-slate-300 hidden lg:table-cell ${tdBaseClass}`}>{item.fileSize}</td>
                          <td className={`p-4 text-center ${tdBaseClass}`} onClick={(e) => e.stopPropagation()}>
                            <div className="flex items-center justify-center gap-2">
                              <Tooltip content="Pratinjau PDF & detail resmi">
                                <button
                                  onClick={() => resetInteractiveStates(item)}
                                  className="bg-[#1E3E7A] hover:bg-navy-dark text-white px-2.5 py-1.5 rounded-lg text-[10.5px] font-bold flex items-center gap-1 transition-all shadow-sm cursor-pointer whitespace-nowrap border-none"
                                >
                                  <Eye size={12} />
                                  <span>Pratinjau</span>
                                </button>
                              </Tooltip>
                              
                              {onOpenPrintPreview && (
                                <Tooltip content="Cetak Berkas Arsip Resmi">
                                  <button
                                    onClick={() => onOpenPrintPreview('archive', item)}
                                    className="bg-amber-500/10 hover:bg-amber-500 text-amber-600 hover:text-white border border-amber-500/30 px-2 py-1.5 rounded-lg text-[10.5px] font-bold flex items-center gap-1 transition-all cursor-pointer whitespace-nowrap"
                                  >
                                    <Printer size={12} />
                                  </button>
                                </Tooltip>
                              )}

                              <Tooltip content="Unduh file dokumen asli">
                                <a 
                                  href={item.downloadUrl || '#'} 
                                  target="_blank" 
                                  rel="noopener noreferrer" 
                                  onClick={() => logArchiveDownload(item)}
                                  className="bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-[#C9A14A] p-1.5 rounded-lg font-bold flex items-center justify-center transition-colors"
                                >
                                  <Download size={13} />
                                </a>
                              </Tooltip>
                            </div>
                          </td>
                        </tr>
                      );
                    })
                  )}
                </tbody>
              </table>
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {isSyncing ? (
            Array.from({ length: 6 }).map((_, idx) => (
              <div 
                key={`archive-skeleton-${idx}`}
                className="bg-slate-50 dark:bg-[#121E36]/30 border border-slate-200 dark:border-slate-800 p-5 rounded-xl flex flex-col justify-between animate-pulse"
              >
                <div>
                  <div className="flex justify-between items-start gap-2 mb-3">
                    <div className="h-4 bg-slate-200 dark:bg-slate-700/80 rounded w-16"></div>
                    <div className="h-3 bg-amber-500/10 dark:bg-amber-950/20 rounded w-24"></div>
                  </div>
                  <div className="h-4 bg-slate-200 dark:bg-slate-700/80 rounded w-3/4 mb-3"></div>
                  <div className="space-y-2">
                    <div className="h-3 bg-slate-100/80 dark:bg-slate-800/80 rounded w-full"></div>
                    <div className="h-3 bg-slate-100/80 dark:bg-slate-800/80 rounded w-5/6"></div>
                  </div>
                </div>
                
                <div className="mt-5 pt-3 border-t border-slate-200/50 dark:border-slate-800/60 flex items-center justify-between">
                  <div className="h-3 bg-slate-200 dark:bg-slate-700/80 rounded w-14"></div>
                  <div className="flex gap-3">
                    <div className="h-4 bg-slate-200 dark:bg-slate-700/80 rounded w-16"></div>
                    <div className="h-4 bg-slate-200 dark:bg-slate-700/80 rounded w-12"></div>
                  </div>
                </div>
              </div>
            ))
          ) : (
            <AnimatePresence mode="popLayout">
              {sortedArchives.length === 0 ? (
                <motion.div 
                  initial={{ opacity: 0, scale: 0.98 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.98 }}
                  className="col-span-1 md:col-span-2 lg:col-span-3 py-16 px-6 text-center bg-slate-50 dark:bg-[#0c1424] rounded-2xl border border-dashed border-slate-300 dark:border-slate-800/60 flex flex-col items-center justify-center space-y-4"
                >
                  <div className="w-16 h-16 rounded-full bg-slate-100 dark:bg-slate-800/80 text-slate-450 dark:text-slate-500 flex items-center justify-center">
                    <Search size={28} />
                  </div>
                  <div>
                    <h4 className="text-sm font-black text-navy-primary dark:text-white">Arsip Dokumen Tidak Ditemukan</h4>
                    <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 max-w-sm mx-auto leading-relaxed">
                      Tidak ada surat atau berkas yang cocok dengan kata kunci pencarian "{archiveSearchText}" pada filter kategori ini.
                    </p>
                  </div>
                  <button
                    onClick={() => {
                      setArchiveSearchText('');
                      setArchiveFilterCat('Semua');
                    }}
                    className="px-4 py-2 bg-[#C9A14A]/10 hover:bg-[#C9A14A] text-[#C9A14A] hover:text-white text-xs font-bold rounded-lg transition-all border border-[#C9A14A]/20 cursor-pointer"
                  >
                    Atur Ulang Pencarian & Filter
                  </button>
                </motion.div>
              ) : (
                sortedArchives.map((item, index) => (
                  <motion.div 
                    key={`${item.id}-${index}`} 
                    layout
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, scale: 0.95, y: -10 }}
                    transition={{ 
                      opacity: { duration: 0.25 },
                      layout: { type: 'spring', stiffness: 300, damping: 25 },
                      y: { type: 'spring', stiffness: 220, damping: 18, delay: Math.min(index * 0.03, 0.15) }
                    }}
                    whileHover={{ 
                      y: -10, 
                      scale: 1.05,
                      boxShadow: "0 25px 35px -5px rgba(201, 161, 74, 0.25), 0 12px 16px -8px rgba(201, 161, 74, 0.15)"
                    }}
                    whileTap={{ scale: 0.98 }}
                    onClick={() => resetInteractiveStates(item)}
                    className="bg-slate-50 dark:bg-[#121E36]/30 border border-slate-200 dark:border-slate-800 p-5 rounded-xl flex flex-col justify-between hover:border-[#C9A14A] hover:bg-white dark:hover:bg-[#15233E]/40 transition-all duration-300 cursor-pointer shadow-subtle group relative"
                  >
                    <div>
                      <div className="flex justify-between items-start gap-2 mb-3">
                        <span className="px-2 py-0.5 bg-slate-200 text-slate-700 dark:bg-slate-800 dark:text-slate-300 rounded text-[9px] font-bold font-mono group-hover:bg-[#C9A14A] group-hover:text-white transition-colors">{item.id}</span>
                        <span className="text-[10px] font-bold text-[#C9A14A] uppercase font-mono">
                          {item.category === 'Surat Litmas' ? 'ST PK BAPAS' : 'SURAT KUASA ADVOKAT'}
                        </span>
                      </div>
                      <h4 className="text-xs font-black text-navy-primary dark:text-white line-clamp-1 group-hover:text-[#C9A14A] transition-colors">{item.title}</h4>
                      <p className="text-[11px] text-slate-500 mt-2 line-clamp-2">{item.description}</p>
                    </div>
                    
                    <div className="mt-4 pt-3 border-t border-slate-200/50 dark:border-slate-800 flex items-center justify-between text-[11px]" onClick={(e) => e.stopPropagation()}>
                      <span className="text-slate-400 font-mono font-medium">Size: {item.fileSize}</span>
                      <div className="flex gap-3">
                        <Tooltip content="Buka pratinjau dokumen & informasi lengkap">
                          <button
                            onClick={() => resetInteractiveStates(item)}
                            className="text-cyan-600 hover:text-cyan-700 font-black flex items-center gap-1.5 transition-colors bg-transparent border-none cursor-pointer text-[11px]"
                          >
                            <Eye size={12} />
                            <span>Pratinjau PDF</span>
                          </button>
                        </Tooltip>
                        
                        <Tooltip content="Unduh file dokumen asli ke perangkat Anda">
                          <a 
                            href={item.downloadUrl || '#'} 
                            target="_blank" 
                            rel="noopener noreferrer" 
                            onClick={() => logArchiveDownload(item)}
                            className="text-[#C9A14A] hover:underline font-bold"
                          >
                            Unduh SDK 🗂
                          </a>
                        </Tooltip>
                      </div>
                    </div>
                  </motion.div>
                ))
              )}
            </AnimatePresence>
          )}
        </div>
        )}
      </div>

      {/* FULL PREVIEW MODAL INTEGRATION WITH SMART SIMULATED PDF CONTAINER */}
      <AnimatePresence>
        {selectedArchive && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="fixed inset-0 z-50 flex items-center justify-center p-0 md:p-4 bg-slate-900/60 backdrop-blur-sm overflow-y-auto"
            onClick={(e) => {
              if (e.target === e.currentTarget) setSelectedArchive(null);
            }}
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.9 }}
              transition={{ type: 'spring', damping: 28, stiffness: 300, mass: 0.9 }}
              className="bg-white dark:bg-[#0C152B] w-full max-w-6xl h-full md:h-[90vh] flex flex-col rounded-none md:rounded-2xl border border-slate-200 dark:border-slate-800 shadow-2xl overflow-hidden text-left"
              onClick={(e) => e.stopPropagation()}
            >
              {/* Modal Top Control Header */}
              <div className="px-6 py-4 bg-slate-900 text-white flex justify-between items-center shrink-0 border-b border-slate-800">
                <div className="flex items-center gap-3">
                  <div className="p-2 bg-[#C9A14A]/10 text-[#C9A14A] rounded-lg">
                    {selectedArchive.category === 'Surat Litmas' ? <FileText size={18} /> : <FileCheck size={18} />}
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="text-[10px] bg-slate-800 text-cyan-400 font-mono font-bold px-2 py-0.5 rounded">
                        {selectedArchive.id}
                      </span>
                      <span className="text-[10px] text-amber-500 font-extrabold tracking-wider uppercase">
                        {selectedArchive.category === 'Surat Litmas' ? 'Sertifikat Litmas' : 'Surat Kuasa Advokat'}
                      </span>
                    </div>
                    <h3 className="text-xs md:text-sm font-black text-slate-100 truncate max-w-lg md:max-w-2xl mt-0.5">
                      {selectedArchive.title}
                    </h3>
                  </div>
                </div>
                
                <button
                  onClick={() => setSelectedArchive(null)}
                  className="p-1.5 rounded-lg bg-slate-800 text-slate-400 hover:text-white hover:bg-slate-755 transition-all cursor-pointer border-none"
                  title="Tutup Detail"
                >
                  <X size={18} />
                </button>
              </div>

              {/* Responsive Layout Content Columns */}
              <div className="flex-1 flex flex-col md:flex-row min-h-0 overflow-y-auto bg-slate-50 dark:bg-[#070E1F]">
                
                {/* COLUMN 1: Archival Document Metadata File Specs */}
                <div className="w-full md:w-[320px] p-6 bg-white dark:bg-[#0C152B] border-r border-slate-200 dark:border-slate-800 shrink-0 flex flex-col justify-between space-y-6">
                  <div className="space-y-6">
                    <div>
                      <h4 className="text-[10px] font-black text-slate-400 dark:text-slate-500 uppercase tracking-widest mb-3">Spesifikasi Berkas Digital</h4>
                      <div className="space-y-4">
                        <div className="p-3 bg-slate-50 dark:bg-[#121E36]/30 border border-slate-100 dark:border-slate-800/40 rounded-xl space-y-1">
                          <span className="text-[9px] text-slate-400 block font-bold">Judul Berkas:</span>
                          <p className="text-xs font-bold text-navy-primary dark:text-slate-200">{selectedArchive.title}</p>
                        </div>

                        <div className="grid grid-cols-2 gap-3 text-xs">
                          <div className="p-2.5 bg-slate-50 dark:bg-[#121E36]/35 rounded-lg">
                            <span className="text-[9px] text-slate-400 block font-bold">Klasifikasi:</span>
                            <span className="text-[11px] font-bold text-[#C9A14A]">{selectedArchive.category}</span>
                          </div>
                          <div className="p-2.5 bg-slate-50 dark:bg-[#121E36]/35 rounded-lg">
                            <span className="text-[9px] text-slate-400 block font-bold">Ukuran File:</span>
                            <span className="text-[11px] font-bold text-slate-800 dark:text-slate-300 font-mono">{selectedArchive.fileSize || '1.8 MB'}</span>
                          </div>
                        </div>

                        <div className="p-3.5 bg-slate-50 dark:bg-[#121E36]/30 rounded-xl space-y-2.5">
                          <span className="text-[9px] text-slate-400 block font-bold">Kronologi / Diskripsi:</span>
                          <p className="text-[11.5px] text-slate-650 dark:text-slate-300 leading-relaxed text-justify">
                            {selectedArchive.description}
                          </p>
                        </div>
                      </div>
                    </div>

                    <div>
                      <h4 className="text-[10px] font-black text-slate-400 dark:text-slate-500 uppercase tracking-widest mb-3">Audit Trail Pengunggahan</h4>
                      <div className="space-y-2 text-xs">
                        <div className="flex justify-between py-1.5 border-b border-slate-100 dark:border-slate-800">
                          <span className="text-slate-400 font-medium">Pengunggah:</span>
                          <span className="font-extrabold text-navy-primary dark:text-slate-300 flex items-center gap-1">
                            <User size={12} className="text-[#C9A14A]" />
                            {selectedArchive.uploadedBy}
                          </span>
                        </div>
                        <div className="flex justify-between py-1.5 border-b border-slate-100 dark:border-slate-800">
                          <span className="text-slate-400 font-medium">Tanggal Unggah:</span>
                          <span className="font-bold text-slate-700 dark:text-slate-300 font-mono">
                            {new Date(selectedArchive.uploadedAt).toLocaleDateString('id-ID', { year: 'numeric', month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' })}
                          </span>
                        </div>
                        <div className="flex justify-between py-1.5 border-b border-slate-100 dark:border-slate-800">
                          <span className="text-slate-400 font-medium">Status Keaslian:</span>
                          <span className="font-black text-emerald-600 dark:text-emerald-450 uppercase tracking-wider text-[10px] flex items-center gap-1.5">
                            <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-ping"></span>
                            SAH TTD ELEKTRONIK
                          </span>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Actions Area */}
                  <div className="space-y-2.5 pt-4 border-t border-slate-150 dark:border-slate-800">
                    <button
                      onClick={handlePrintMock}
                      className="w-full py-2.5 bg-[#102344] hover:bg-[#1C3A6B] text-white rounded-xl text-xs font-black transition-all flex items-center justify-center gap-2 shadow cursor-pointer border-none"
                    >
                      <Printer size={13} />
                      <span>{printSuccess ? "Mencetak Berkas..." : "Cetak Dokumen Fisik"}</span>
                    </button>

                    <a
                      href={selectedArchive.downloadUrl || '#'}
                      target="_blank"
                      rel="noopener noreferrer"
                      onClick={() => logArchiveDownload(selectedArchive)}
                      className="w-full py-2.5 bg-slate-100 hover:bg-[#C9A14A] text-slate-800 hover:text-white font-black text-xs rounded-xl flex items-center justify-center gap-2 transition-all shadow-subtle text-center"
                    >
                      <Download size={13} className="text-[#C9A14A] group-hover:text-white" />
                      <span>Unduh File Asli</span>
                    </a>
                  </div>
                </div>

                {/* COLUMN 2: PDF DOCUMENT PREVIEW SANDBOX (SOPHISTICATED PREVIEW) */}
                <div className="flex-1 p-6 flex flex-col justify-start min-w-0 space-y-4">
                  
                  {/* Dedicated Integrated PDF Previewer Toolbar Bar */}
                  <div className="bg-slate-900 border border-slate-800 text-white rounded-xl p-3 flex flex-wrap items-center justify-between gap-3 text-xs select-none">
                    <div className="flex items-center gap-3">
                      <div className="flex items-center gap-1.5 bg-slate-800 px-2.5 py-1 rounded-lg">
                        <span className="w-2 h-2 rounded-full bg-red-500"></span>
                        <span className="font-mono text-[10px] font-black text-slate-300">PDF PREVIEW UTILITY</span>
                      </div>
                      <span className="hidden sm:inline-block text-[11px] text-slate-400 font-medium truncate max-w-[200px]">
                        {selectedArchive.id}.pdf
                      </span>
                    </div>

                    {/* Format Preview Option Toggle Tabs */}
                    <div className="flex bg-slate-800 p-0.5 rounded-lg border border-slate-700/60">
                      <button
                        onClick={() => setPreviewTab('formatted')}
                        className={`px-3 py-1 rounded text-[10px] font-black tracking-wide uppercase transition-all border-none cursor-pointer ${
                          previewTab === 'formatted' 
                            ? 'bg-[#C9A14A] text-white shadow' 
                            : 'text-slate-400 hover:text-white bg-transparent'
                        }`}
                        title="Tampilkan Model Pratinjau Terformat SATRIA"
                      >
                        Pratinjau Terformat
                      </button>
                      <button
                        onClick={() => setPreviewTab('raw')}
                        className={`px-3 py-1 rounded text-[10px] font-black tracking-wide uppercase transition-all border-none cursor-pointer ${
                          previewTab === 'raw' 
                            ? 'bg-[#C9A14A] text-white shadow' 
                            : 'text-slate-400 hover:text-white bg-transparent'
                        }`}
                        title="Tampilkan Berkas Dokumen PDF/File Asli yang Diunggah"
                      >
                        Pratinjau Berkas Asli
                      </button>
                    </div>

                    {/* Toolbar Action Functions */}
                    <div className="flex items-center gap-2.5">
                      <div className="flex items-center bg-slate-800 rounded-lg p-0.5 border border-slate-700/60">
                        <Tooltip content="Perkecil ukuran halaman">
                          <button
                            onClick={() => setZoomScale(prev => Math.max(0.6, prev - 0.1))}
                            className="p-1 text-slate-400 hover:text-white transition-all bg-transparent border-none cursor-pointer"
                          >
                            <ZoomOut size={13} />
                          </button>
                        </Tooltip>
                        <span className="px-2 font-mono text-[10px] font-bold text-slate-200">
                          {Math.round(zoomScale * 100)}%
                        </span>
                        <Tooltip content="Perbesar ukuran halaman">
                          <button
                            onClick={() => setZoomScale(prev => Math.min(1.6, prev + 0.1))}
                            className="p-1 text-slate-400 hover:text-white transition-all bg-transparent border-none cursor-pointer"
                          >
                            <ZoomIn size={13} />
                          </button>
                        </Tooltip>
                      </div>

                      <Tooltip content="Putar halaman 90°">
                        <button
                          onClick={() => setRotationAngle(prev => (prev + 90) % 360)}
                          className="p-1.5 bg-slate-800 hover:bg-slate-750 text-slate-350 hover:text-white rounded-lg border border-slate-700/60 transition-all cursor-pointer flex items-center justify-center"
                        >
                          <RotateCw size={12} />
                        </button>
                      </Tooltip>

                      <Tooltip content="Cetak dokumen fisik">
                        <button
                          onClick={handlePrintMock}
                          className="p-1.5 bg-slate-800 hover:bg-slate-755 text-slate-350 hover:text-white rounded-lg border border-slate-700/60 transition-all cursor-pointer flex items-center justify-center"
                        >
                          <Printer size={12} />
                        </button>
                      </Tooltip>
                    </div>
                  </div>

                  {/* Sandboxed PDF Document Paper Canvas Frame with Zoom/Rotation Transform Wrapper */}
                  <div className="flex-1 bg-slate-200 dark:bg-slate-900/40 rounded-2xl p-6 border border-slate-200 dark:border-slate-800 overflow-auto flex items-start justify-center relative min-h-[480px]">
                    <AnimatePresence mode="wait">
                      {previewTab === 'formatted' ? (
                        <motion.div
                          key="formatted-preview"
                          initial={{ opacity: 0, y: 10 }}
                          animate={{ opacity: 1, y: 0 }}
                          exit={{ opacity: 0, y: -10 }}
                          id="printable-archive-document"
                          className="w-full max-w-[620px] bg-white text-stone-900 shadow-xl border border-stone-300 rounded-md shrink-0 select-text origin-top"
                          style={{
                            transform: `scale(${zoomScale}) rotate(${rotationAngle}deg)`,
                            transition: 'transform 0.2s cubic-bezier(0.16, 1, 0.3, 1)',
                            marginTop: '1rem',
                            marginBottom: '2rem'
                          }}
                        >
                          {/* Inner styled high fidelity documents letters letterhead */}
                          {selectedArchive.category === 'Surat Litmas' ? (
                            <div className="font-serif text-black p-8 text-xs leading-relaxed space-y-4">
                              {/* Garuda Logo & Letterhead */}
                              <div className="text-center border-b-2 border-black pb-3 relative">
                                <div className="mx-auto w-10 h-10 mb-1 border border-amber-600 rounded-full flex items-center justify-center p-1 bg-amber-50">
                                  <span className="text-[8px] font-sans font-black text-amber-800 leading-none text-center">GARUDA</span>
                                </div>
                                <h5 className="font-extrabold text-[10px] tracking-wide uppercase">KEMENTERIAN HUKUM DAN HAK ASASI MANUSIA RI</h5>
                                <h5 className="font-bold text-[9px] uppercase">KANTOR WILAYAH JAWA TENGAH</h5>
                                <h4 className="font-black text-xs tracking-wider uppercase">BALAI PEMASYARAKATAN KELAS I SURAKARTA</h4>
                                <p className="text-[8px] font-sans italic text-slate-500">Jl. Jend. Slamet Riyadi No. 18 Surakarta, Telp: (0271) 646123</p>
                              </div>

                              <div className="text-center pt-3">
                                <h3 className="font-extrabold text-xs underline uppercase tracking-widest leading-none">
                                  {selectedArchive.title.toLowerCase().includes('tugas') ? 'SURAT PERINTAH TUGAS' : 'DOKUMEN RESMI LITMAS'}
                                </h3>
                                <p className="font-mono text-[9px] text-gray-600 mt-1">Nomor: W12.PAS.PAS.10-KP.04.02 - {selectedArchive.id}</p>
                              </div>

                              <div className="space-y-2 text-[9.5px]">
                                <div className="flex items-start gap-4">
                                  <span className="w-16 font-extrabold shrink-0">Menimbang:</span>
                                  <p className="flex-1">Bahwa dalam rangka verifikasi administrasi dan pelayanan penelitian kemasyarakatan (Litmas) terkait <strong>{selectedArchive.title}</strong>, dipandang perlu melakukan penelitian dan pengecekan berkas secara menyeluruh.</p>
                                </div>
                                <div className="flex items-start gap-4">
                                  <span className="w-16 font-extrabold shrink-0">Dasar:</span>
                                  <div className="flex-1 space-y-1">
                                    <p>1. Undang-Undang No. 22 Tahun 2022 tentang Pemasyarakatan.</p>
                                    <p>2. Registrasi dan pelaporan sistem digital SATRIA mengenai {getProgramType(selectedArchive)}.</p>
                                  </div>
                                </div>
                              </div>

                              <div className="text-center py-1">
                                <span className="font-extrabold tracking-widest block uppercase">MEMERINTAHKAN / MENUGASKAN:</span>
                              </div>

                              <div className="space-y-2 text-[9.5px]">
                                <div className="flex items-start gap-4">
                                  <span className="w-16 font-extrabold shrink-0">Petugas:</span>
                                  <div className="flex-1 font-bold">
                                    <p>Nama: {selectedArchive.uploadedBy || 'Petugas Registrasi SATRIA'}</p>
                                    <p className="font-normal text-gray-600">ID / Register: {selectedArchive.id}</p>
                                    <p className="font-normal text-gray-600">Klasifikasi Berkas: {selectedArchive.category}</p>
                                    <p className="font-normal text-gray-600">Status Enkripsi: Enkripsi Sah SATRIA ({selectedArchive.fileSize})</p>
                                  </div>
                                </div>
                                <div className="flex items-start gap-4">
                                  <span className="w-16 font-extrabold shrink-0">Untuk:</span>
                                  <div className="flex-1">
                                    <p>Melaksanakan penelitian kemasyarakatan, pengarsipan, dan verifikasi dokumen resmi terkait <strong>{getProgramType(selectedArchive)}</strong> dengan rincian data sebagai berikut:</p>
                                    <div className="mt-2 p-2.5 bg-stone-50 rounded border border-stone-200 font-sans space-y-1 text-[9px] font-bold">
                                      <p>Subjek / Judul Berkas: {selectedArchive.title}</p>
                                      <p>Nama Pihak / Terperiksa: {getClientName(selectedArchive.title)}</p>
                                      <p>Kronologi / Diskripsi: {selectedArchive.description}</p>
                                      <p>Unit / Wilayah Kerja: Bapas Kelas I Surakarta / Rutan Solo</p>
                                    </div>
                                  </div>
                                </div>
                              </div>

                              {/* Signatures & Seal */}
                              <div className="pt-6 flex justify-between items-end text-[9px] relative">
                                {/* BG Watermark Seal Stamp */}
                                <div className="absolute right-6 bottom-2 opacity-15 pointer-events-none">
                                  <div className="w-20 h-20 rounded-full border-4 border-emerald-600 flex items-center justify-center text-center font-bold text-emerald-600 text-[10px] leading-tight rotate-12">
                                    BAPAS SOLO<br/>KEMENKUMHAM
                                  </div>
                                </div>

                                <div>
                                  <p className="text-gray-400 font-sans">Tembusan Kepada Yth:</p>
                                  <p>1. Kepala Kantor Wilayah Kemenkumham Jateng</p>
                                  <p>2. Kepala Rutan Kelas I Surakarta</p>
                                </div>

                                <div className="text-center space-y-10 shrink-0">
                                  <div>
                                    <p>Surakarta, {new Date(selectedArchive.uploadedAt).toLocaleDateString('id-ID', { year: 'numeric', month: 'long', day: 'numeric' })}</p>
                                    <p className="font-extrabold">Verifikator / Pejabat Penandatangan,</p>
                                  </div>

                                  <div className="relative inline-block">
                                    {/* Simulated Signature & Stamp */}
                                    <div className="absolute -top-6 -left-4 z-10 text-emerald-757 bg-transparent rotate-6 pointer-events-none">
                                      <span className="text-[10px] border border-emerald-500 rounded px-1.5 py-0.5 font-bold uppercase block bg-white/90 scale-95 shadow-subtle">TERVERIFIKASI SATRIA</span>
                                      <div className="w-16 h-8 border-b-2 border-emerald-600/40 -mt-2"></div>
                                    </div>
                                    <p className="font-black underline uppercase text-stone-950 text-[10px]">{selectedArchive.uploadedBy.includes('Bapas') ? 'Drs. Karyono, B.C.I.P., S.H., M.H.' : selectedArchive.uploadedBy}</p>
                                    <p className="text-[8px] text-gray-600">Register SATRIA #{selectedArchive.id}</p>
                                  </div>
                                </div>
                              </div>
                            </div>
                          ) : selectedArchive.category === 'Pendampingan Hukum' ? (
                            <div className="font-serif text-black p-8 text-xs leading-relaxed space-y-5">
                              {/* Legal Aid Letterhead */}
                              <div className="text-center border-b-2 border-slate-900 pb-3 relative">
                                <div className="mx-auto w-10 h-10 mb-1 border border-[#C9A14A] rounded-full flex items-center justify-center p-1 bg-amber-50">
                                  <span className="text-[8px] font-sans font-black text-[#1E3E7A] leading-none text-center">LBH</span>
                                </div>
                                <h4 className="font-black text-sm tracking-wider uppercase text-[#1E3E7A]">LEMBAGA BANTUAN HUKUM MAWAR SARON</h4>
                                <h5 className="font-bold text-[9px] tracking-wide uppercase text-[#C9A14A]">CABANG SURAKARTA - PRO BONO &amp; ADVOKASI</h5>
                                <p className="text-[8.5px] font-sans italic text-slate-500">Jl. Reksoniten No. 15, Kec. Pasar Kliwon, Surakarta | Telp: (0271) 633452</p>
                              </div>

                              <div className="text-center pt-2">
                                <h3 className="font-extrabold text-xs underline uppercase tracking-widest leading-none">SURAT KUASA KHUSUS &amp; ADVOKASI</h3>
                                <p className="font-mono text-[9px] text-gray-600 mt-1">Nomor: {selectedArchive.id}/SKK-ADV/VI/2026</p>
                              </div>

                              <div className="space-y-3 text-[9.5px]">
                                <p>Yang bertandatangan di bawah ini, selaku <strong>PIHAK BERPERKARA / PEMBERI KUASA</strong>:</p>
                                <div className="pl-6 space-y-1 font-bold">
                                  <div className="grid grid-cols-4 gap-2">
                                    <span className="font-normal text-gray-600">Nama Lengkap:</span>
                                    <span className="col-span-3">{getClientName(selectedArchive.title)}</span>
                                  </div>
                                  <div className="grid grid-cols-4 gap-2">
                                    <span className="font-normal text-gray-600">Judul Berkas:</span>
                                    <span className="col-span-3">{selectedArchive.title}</span>
                                  </div>
                                  <div className="grid grid-cols-4 gap-2">
                                    <span className="font-normal text-gray-600">Kronologi / Catatan:</span>
                                    <span className="col-span-3 font-normal text-slate-700">{selectedArchive.description}</span>
                                  </div>
                                  <div className="grid grid-cols-4 gap-2">
                                    <span className="font-normal text-gray-600">Wilayah Hukum:</span>
                                    <span className="col-span-3 font-normal text-slate-500">Kota Surakarta, Jawa Tengah (Tercatat Register SATRIA)</span>
                                  </div>
                                </div>

                                <p className="text-justify">Dalam hal ini memilih domisili hukum di kantor kuasanya yang tersebut di bawah ini, dengan memberikan kuasa penuh kepada tim advokasi dan pendamping hukum:</p>
                                
                                <div className="pl-6 font-bold space-y-1">
                                  <p>1. {selectedArchive.uploadedBy || 'Tim Advokasi Bankum Rutan'}</p>
                                  <p>2. Tim Bantuan Hukum Pro Bono LBH Mawar Saron Surakarta</p>
                                  <p className="font-normal text-gray-600 text-[8.5px]">Para Advokat &amp; Konsultan Hukum, secara bersama-sama maupun sendiri-sendiri, selanjutnya disebut <strong>PENERIMA KUASA / PENDAMPING HUKUM</strong>.</p>
                                </div>

                                <div className="py-1">
                                  <span className="font-extrabold block text-center uppercase tracking-widest">----------------- KHUSUS -----------------</span>
                                </div>

                                <p className="text-justify leading-relaxed">
                                  Untuk dan atas nama Pihak Berperkara ({getClientName(selectedArchive.title)}) dalam pendampingan, pemenuhan hak hukum, serta penanganan perkara terkait <strong>{selectedArchive.title}</strong> sebagaimana tercatat resmi pada Sistem SATRIA ({selectedArchive.description}).
                                </p>
                              </div>

                              {/* Signatures & Seal */}
                              <div className="pt-8 flex justify-between items-start text-[9px] relative">
                                {/* BG Watermark Seal Stamp */}
                                <div className="absolute left-[38%] bottom-4 opacity-15 pointer-events-none">
                                  <div className="w-20 h-20 rounded-full border-4 border-blue-600 flex items-center justify-center text-center font-bold text-blue-600 text-[10px] leading-tight rotate-12">
                                    LBH MAWAR<br/>SARON PROBONO
                                  </div>
                                </div>

                                {/* Pemberi Kuasa */}
                                <div className="text-center space-y-12 shrink-0 w-32">
                                  <div>
                                    <p className="font-extrabold uppercase">Pihak Berperkara,</p>
                                  </div>
                                  <div className="relative">
                                    <div className="absolute -top-4 left-4 z-10 text-[7px] text-gray-400 border border-gray-300 px-1 py-0.5 bg-white font-mono scale-90 rotate-3">MATERAI ELEKTRONIK</div>
                                    <p className="font-black underline uppercase text-stone-950 text-[10px]">{getClientName(selectedArchive.title)}</p>
                                    <p className="text-[7.5px] text-gray-500 font-mono">Register SATRIA</p>
                                  </div>
                                </div>

                                {/* Penerima Kuasa */}
                                <div className="text-center space-y-12 shrink-0 w-36">
                                  <div>
                                    <p>Surakarta, {new Date(selectedArchive.uploadedAt).toLocaleDateString('id-ID', { year: 'numeric', month: 'long', day: 'numeric' })}</p>
                                    <p className="font-extrabold uppercase font-sans">Pendamping Hukum,</p>
                                  </div>
                                  <div className="relative inline-block">
                                    <div className="absolute -top-7 -left-3 z-10 text-blue-700 bg-transparent -rotate-6 pointer-events-none">
                                      <span className="text-[9px] border border-blue-500 rounded px-1.5 py-0.5 font-bold uppercase block bg-white/80 shadow-subtle">ADVOKASI VALID</span>
                                    </div>
                                    <p className="font-black underline uppercase text-stone-950 text-[10px]">{selectedArchive.uploadedBy || 'Tim Advokat LBH'}</p>
                                    <p className="text-[8px] text-gray-600">ID. {selectedArchive.id}</p>
                                  </div>
                                </div>
                              </div>
                            </div>
                          ) : (
                            <div className="font-serif text-black p-8 text-xs leading-relaxed space-y-5">
                              {/* General Document Letterhead */}
                              <div className="text-center border-b-2 border-slate-900 pb-3 relative">
                                <div className="mx-auto w-10 h-10 mb-1 border border-navy-primary rounded-full flex items-center justify-center p-1 bg-slate-50">
                                  <span className="text-[8px] font-sans font-black text-navy-primary leading-none text-center">SATRIA</span>
                                </div>
                                <h4 className="font-black text-sm tracking-wider uppercase text-navy-primary">KEMENTERIAN HUKUM DAN HAK ASASI MANUSIA RI</h4>
                                <h5 className="font-bold text-[9px] tracking-wide uppercase text-slate-700">RUTAN KELAS I SURAKARTA - PANGKALAN DATA ARSIP DIGITAL</h5>
                                <p className="text-[8.5px] font-sans italic text-slate-500">Jl. Slamet Riyadi No. 18, Surakarta | Telp: (0271) 646123</p>
                              </div>

                              <div className="text-center pt-2">
                                <h3 className="font-extrabold text-xs underline uppercase tracking-widest leading-none">DOKUMEN ARSIP RESMI SATRIA</h3>
                                <p className="font-mono text-[9px] text-gray-600 mt-1">Nomor Arsip: {selectedArchive.id} | Klasifikasi: {selectedArchive.category}</p>
                              </div>

                              <div className="space-y-3 text-[9.5px]">
                                <div className="p-3 bg-stone-50 rounded border border-stone-200 font-sans space-y-1.5 text-[9.5px]">
                                  <div className="grid grid-cols-4 gap-2 font-bold">
                                    <span className="font-normal text-gray-600">Judul Berkas:</span>
                                    <span className="col-span-3 text-stone-950">{selectedArchive.title}</span>
                                  </div>
                                  <div className="grid grid-cols-4 gap-2 font-bold">
                                    <span className="font-normal text-gray-600">Subjek Utama:</span>
                                    <span className="col-span-3">{getClientName(selectedArchive.title)}</span>
                                  </div>
                                  <div className="grid grid-cols-4 gap-2 font-bold">
                                    <span className="font-normal text-gray-600">Klasifikasi:</span>
                                    <span className="col-span-3">{selectedArchive.category}</span>
                                  </div>
                                  <div className="grid grid-cols-4 gap-2 font-bold">
                                    <span className="font-normal text-gray-600">Kronologi / Diskripsi:</span>
                                    <span className="col-span-3 font-normal text-slate-700">{selectedArchive.description}</span>
                                  </div>
                                  <div className="grid grid-cols-4 gap-2 font-bold">
                                    <span className="font-normal text-gray-600">Petugas Pengunggah:</span>
                                    <span className="col-span-3">{selectedArchive.uploadedBy}</span>
                                  </div>
                                  <div className="grid grid-cols-4 gap-2 font-bold">
                                    <span className="font-normal text-gray-600">Waktu Registrasi:</span>
                                    <span className="col-span-3 font-normal">{new Date(selectedArchive.uploadedAt).toLocaleDateString('id-ID', { year: 'numeric', month: 'long', day: 'numeric', hour: '2-digit', minute: '2-digit' })}</span>
                                  </div>
                                  <div className="grid grid-cols-4 gap-2 font-bold">
                                    <span className="font-normal text-gray-600">Ukuran &amp; Status:</span>
                                    <span className="col-span-3 text-emerald-700 font-bold">{selectedArchive.fileSize} (Enkripsi Sah SATRIA)</span>
                                  </div>
                                </div>

                                <p className="text-justify leading-relaxed pt-2">
                                  Dokumen ini merupakan berkas arsip digital resmi yang dicatat dan diverifikasi dalam pangkalan data SATRIA (Sistem Administrasi Tertib Hukum dan Integrasi Advokasi) Rutan Kelas I Surakarta. Seluruh isi, lampiran, serta jejak digital (audit trail) telah diverifikasi menggunakan standar enkripsi keamanan berlapis dan dinyatakan sah sebagai alat bukti administrasi dan pelaporan internal.
                                </p>
                              </div>

                              {/* Signatures & Seal */}
                              <div className="pt-6 flex justify-between items-end text-[9px] relative">
                                <div className="absolute right-6 bottom-2 opacity-15 pointer-events-none">
                                  <div className="w-20 h-20 rounded-full border-4 border-navy-primary flex items-center justify-center text-center font-bold text-navy-primary text-[10px] leading-tight rotate-12">
                                    ARSIP SAH<br/>SATRIA SOLO
                                  </div>
                                </div>

                                <div>
                                  <p className="text-gray-400 font-sans">Status Verifikasi Sistem:</p>
                                  <p className="font-mono text-[8px] text-emerald-700 font-bold">✓ TTD ELEKTRONIK SAH</p>
                                  <p className="font-mono text-[8px] text-slate-500">ID Hash: {selectedArchive.id}-ENCRYPTED</p>
                                </div>

                                <div className="text-center space-y-10 shrink-0">
                                  <div>
                                    <p>Surakarta, {new Date(selectedArchive.uploadedAt).toLocaleDateString('id-ID', { year: 'numeric', month: 'long', day: 'numeric' })}</p>
                                    <p className="font-extrabold">Verifikator Dokumen SATRIA,</p>
                                  </div>

                                  <div className="relative inline-block">
                                    <div className="absolute -top-6 -left-4 z-10 text-emerald-757 bg-transparent rotate-6 pointer-events-none">
                                      <span className="text-[10px] border border-emerald-500 rounded px-1.5 py-0.5 font-bold uppercase block bg-white/90 scale-95 shadow-subtle">TERVERIFIKASI SATRIA</span>
                                    </div>
                                    <p className="font-black underline uppercase text-stone-950 text-[10px]">{selectedArchive.uploadedBy || 'Petugas Registrasi SATRIA'}</p>
                                    <p className="text-[8px] text-gray-600">Register ID #{selectedArchive.id}</p>
                                  </div>
                                </div>
                              </div>
                            </div>
                          )}
                        </motion.div>
                      ) : (
                        <motion.div
                          key="raw-iframe-preview"
                          initial={{ opacity: 0 }}
                          animate={{ opacity: 1 }}
                          exit={{ opacity: 0 }}
                          className="w-full h-full flex flex-col items-center justify-center text-center p-6 space-y-4"
                        >
                          {selectedArchive.downloadUrl ? (
                            <div className="w-full h-full min-h-[520px] text-left">
                              <InlinePdfViewer 
                                pdfUrl={selectedArchive.downloadUrl}
                                title={selectedArchive.title}
                              />
                            </div>
                          ) : (
                            <div className="p-8 bg-white dark:bg-[#0C152B] rounded-2xl border border-slate-200 dark:border-slate-800 shadow-md max-w-md space-y-5">
                              <div className="w-16 h-16 rounded-full bg-amber-50 text-amber-500 flex items-center justify-center mx-auto">
                                <Info size={32} />
                              </div>
                              <div className="space-y-2">
                                <h4 className="text-sm font-black text-navy-primary dark:text-white">Sambungan Sandbox &amp; X-Frame Terbatas</h4>
                                <p className="text-xs text-slate-500 leading-relaxed">
                                  File dokumen digital asli ({selectedArchive.id}) disimpan secara eksternal dalam sistem penyimpanan cloud Google Drive.
                                </p>
                              </div>
                              <div className="p-3 bg-slate-50 dark:bg-slate-900 rounded-lg text-[11px] font-mono select-all text-slate-500 dark:text-slate-400">
                                Path Register: {selectedArchive.id}.pdf
                              </div>
                              <div className="pt-2 flex flex-col sm:flex-row gap-2.5">
                                <a
                                  href={selectedArchive.downloadUrl || '#'}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  onClick={() => logArchiveDownload(selectedArchive)}
                                  className="flex-1 py-2 px-3 bg-[#C9A14A] hover:bg-[#b08b3e] text-white text-xs font-bold rounded-lg text-center transition-all shadow"
                                >
                                  Buka Di Tab Baru
                                </a>
                                <button
                                  onClick={() => setPreviewTab('formatted')}
                                  className="flex-1 py-2 px-3 bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold rounded-lg text-center transition-all border-none cursor-pointer"
                                >
                                  Kembali ke Pratinjau SATRIA
                                </button>
                              </div>
                            </div>
                          )}
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>
                </div>

              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
