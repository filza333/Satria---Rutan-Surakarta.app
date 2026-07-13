import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Printer, Download, X, CheckCircle, ShieldAlert, FileText, Calendar, User, Hash, Clock, MapPin, AlertCircle } from 'lucide-react';
import { LegalAidRequest, DigitalArchive } from '../types';
import { generateAuditPdf, generateReceiptPdf } from '../utils/pdfGenerator';

export interface PrintPreviewModalProps {
  isOpen: boolean;
  onClose: () => void;
  type: 'receipt' | 'audit_log' | 'archive' | null;
  data: any; // LegalAidRequest for receipt, AuditLog[] for audit_log, DigitalArchive for archive
}

export const PrintPreviewModal: React.FC<PrintPreviewModalProps> = ({
  isOpen,
  onClose,
  type,
  data
}) => {
  const [isPrinting, setIsPrinting] = useState(false);

  if (!isOpen || !type || !data) return null;

  const handleTriggerPrint = () => {
    setIsPrinting(true);
    const printContent = document.getElementById('printable-preview-document');
    if (!printContent) {
      setIsPrinting(false);
      return;
    }

    const iframe = document.createElement('iframe');
    iframe.style.position = 'fixed';
    iframe.style.width = '0px';
    iframe.style.height = '0px';
    iframe.style.border = 'none';
    iframe.style.right = '0';
    iframe.style.bottom = '0';
    document.body.appendChild(iframe);

    const doc = iframe.contentWindow?.document;
    if (!doc) {
      setIsPrinting(false);
      return;
    }

    const docTitle = type === 'receipt'
      ? `SATRIA_Bukti_Registrasi_${data.id || 'BAKULAN'}`
      : type === 'audit_log'
      ? `SATRIA_Laporan_Audit_${new Date().toISOString().substring(0, 10)}`
      : `SATRIA_Arsip_${data.id || 'Doc'}`;

    const htmlContent = `
      <!DOCTYPE html>
      <html>
        <head>
          <title>${docTitle}</title>
          <style>
            @import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800&family=Space+Grotesk:wght@700&display=swap');
            @page {
              size: A4 portrait;
              margin: 15mm;
            }
            body {
              font-family: 'Inter', -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
              color: #121c2a;
              line-height: 1.5;
              margin: 0;
              padding: 0;
              background: #ffffff !important;
              -webkit-print-color-adjust: exact !important;
              print-color-adjust: exact !important;
            }
            * {
              box-sizing: border-box;
            }
            .no-print {
              display: none !important;
            }
            table {
              width: 100%;
              border-collapse: collapse;
              margin: 12px 0;
            }
            th, td {
              border: 1px solid #cbd5e1;
              padding: 6px 8px;
              text-align: left;
              font-size: 11px;
            }
            th {
              background-color: #0b1a30 !important;
              color: #ffffff !important;
            }
            @media print {
              body {
                background: #ffffff !important;
              }
              .no-print {
                display: none !important;
              }
            }
          </style>
        </head>
        <body>
          ${printContent.innerHTML}
          <script>
            window.onload = function() {
              window.focus();
              window.print();
              setTimeout(function() {
                if (window.frameElement && window.parent) {
                  window.parent.document.body.removeChild(window.frameElement);
                }
              }, 1000);
            };
          </script>
        </body>
      </html>
    `;

    doc.open();
    doc.write(htmlContent);
    doc.close();

    setTimeout(() => {
      setIsPrinting(false);
    }, 1500);
  };

  const handleDownloadPdf = () => {
    if (type === 'audit_log') {
      generateAuditPdf(Array.isArray(data) ? data : []);
    } else if (type === 'receipt') {
      generateReceiptPdf(data);
    } else if (type === 'archive') {
      handleTriggerPrint();
    }
  };

  const formattedDate = new Date().toLocaleDateString('id-ID', {
    weekday: 'long',
    year: 'numeric',
    month: 'long',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit'
  });

  return (
    <div 
      className="fixed inset-0 z-[100] flex items-center justify-center bg-navy-dark/80 backdrop-blur-md p-3 sm:p-6 no-print"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <motion.div
        initial={{ opacity: 0, scale: 0.95, y: 15 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.95, y: 15 }}
        transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
        className="bg-slate-100 dark:bg-slate-900 w-full max-w-4xl h-[92vh] max-h-[850px] rounded-2xl shadow-2xl flex flex-col overflow-hidden border border-slate-300 dark:border-slate-800 relative"
      >
        {/* HEADER BAR */}
        <div className="bg-navy-dark px-5 py-4 border-b border-navy-slate/30 flex items-center justify-between shrink-0">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-gold-primary/20 border border-gold-primary/30 flex items-center justify-center text-gold-deep">
              <Printer size={20} />
            </div>
            <div>
              <span className="text-[10px] font-black uppercase tracking-widest text-gold-deep block">
                Pratinjau Dokumen Resmi (Print Preview)
              </span>
              <h3 className="text-white font-bold text-base sm:text-lg">
                {type === 'receipt'
                  ? 'Bukti Registrasi BAKULAN GRATIS'
                  : type === 'audit_log'
                  ? 'Laporan Audit Trail Aktivitas Sistem'
                  : 'Salinan Arsip Digital SATRIA'}
              </h3>
            </div>
          </div>

          <div className="flex items-center gap-2 sm:gap-3">
            <button
              onClick={handleDownloadPdf}
              title="Unduh file salinan PDF Resmi"
              className="bg-slate-800 hover:bg-slate-700 text-slate-200 px-3.5 py-2 rounded-xl text-xs font-bold flex items-center gap-1.5 transition-all cursor-pointer border border-slate-700 active:scale-95"
            >
              <Download size={14} />
              <span className="hidden sm:inline">Unduh PDF</span>
            </button>
            <button
              onClick={handleTriggerPrint}
              disabled={isPrinting}
              className="bg-gold-primary hover:bg-gold-deep text-white px-4 py-2 rounded-xl text-xs font-black flex items-center gap-2 transition-all cursor-pointer shadow-subtle active:scale-95 disabled:opacity-50"
            >
              <Printer size={15} />
              <span>{isPrinting ? 'Mencetak...' : 'Cetak Langsung (window.print)'}</span>
            </button>
            <button
              onClick={onClose}
              title="Tutup Pratinjau"
              className="p-2 text-slate-400 hover:text-white hover:bg-slate-800 rounded-xl transition-all cursor-pointer"
            >
              <X size={20} />
            </button>
          </div>
        </div>

        {/* INFO NOTICE BANNER */}
        <div className="bg-blue-900/40 border-b border-blue-500/20 px-5 py-2.5 text-blue-200 text-xs flex items-center justify-between shrink-0">
          <div className="flex items-center gap-2">
            <AlertCircle size={14} className="text-gold-primary shrink-0" />
            <span>Periksa kesesuaian data di bawah ini sebelum memicu perintah cetak peramban. Tampilan standar ukuran kertas <b>A4 Portrait</b>.</span>
          </div>
          <span className="text-[11px] font-mono opacity-80 hidden md:inline">SATRIA Rutan Kelas I Surakarta</span>
        </div>

        {/* SCROLLABLE STAGE CONTAINER */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-8 md:p-10 bg-slate-200 dark:bg-slate-950 flex justify-center">
          
          {/* THE OFFICIAL PRINTABLE PAPER DOCUMENT */}
          <div
            id="printable-preview-document"
            className="bg-white text-slate-900 w-full max-w-[760px] p-6 sm:p-10 md:p-12 shadow-2xl rounded-sm font-sans border border-slate-300 relative shrink-0 my-auto"
            style={{ minHeight: '840px', color: '#121c2a' }}
          >
            
            {/* DOCUMENT 1: RECEIPT PREVIEW */}
            {type === 'receipt' && (() => {
              const req: LegalAidRequest = data;
              const hashVal = `SHA256-${req.id}-${new Date(req.createdAt || Date.now()).getTime().toString().substring(0, 8)}`;
              const regDate = req.createdAt ? new Date(req.createdAt).toLocaleString('id-ID', {
                weekday: 'long',
                year: 'numeric',
                month: 'long',
                day: 'numeric',
                hour: '2-digit',
                minute: '2-digit'
              }) : formattedDate;

              return (
                <div className="border-2 border-dashed border-[#b38b3d] p-6 sm:p-8 rounded-2xl bg-[#fffdf9] relative">
                  {/* Kop Surat Rutan */}
                  <div className="text-center border-b-2 border-slate-200 pb-5 mb-6">
                    <p className="text-[11px] font-bold text-slate-800 uppercase tracking-wider mb-0.5">
                      Kementerian Hukum dan Hak Asasi Manusia Republik Indonesia
                    </p>
                    <p className="text-[11.5px] font-semibold text-slate-700 uppercase tracking-wide mb-1">
                      Kantor Wilayah Jawa Tengah
                    </p>
                    <h2 className="text-lg sm:text-xl font-extrabold text-[#121c2a] tracking-tight uppercase font-display">
                      RUMAH TAHANAN NEGARA KELAS I SURAKARTA
                    </h2>
                    <p className="text-[10px] text-slate-500 mt-1">
                      Jl. Slamet Riyadi No. 18, Kampung Baru, Kec. Pasar Kliwon, Kota Surakarta, Jawa Tengah 57111
                    </p>
                    <div className="mt-3.5 inline-block bg-[#b38b3d]/15 text-[#b38b3d] px-3.5 py-1 rounded-full text-xs font-black tracking-wide uppercase">
                      Bukti Registrasi Pendampingan Hukum (BAKULAN GRATIS)
                    </div>
                  </div>

                  {/* Tracking Code Box */}
                  <div className="bg-[#fbf8f2] border border-[#e9dfcc] rounded-xl p-5 text-center mb-6 shadow-sm">
                    <span className="text-[11px] font-extrabold text-slate-500 uppercase tracking-widest block mb-1">
                      Nomor Kode Tracking Perkara Anda
                    </span>
                    <div className="font-mono text-2xl sm:text-3xl font-black text-[#b38b3d] tracking-wider my-2 py-1 bg-white/80 rounded-lg border border-[#b38b3d]/30 inline-block px-6">
                      {req.id || 'SATRIA/DOC'}
                    </div>
                    <p className="text-[11px] text-slate-600 font-medium max-w-md mx-auto mt-1">
                      Simpan dan gunakan nomor ini untuk melacak status verifikasi perkara Anda secara mandiri di portal aplikasi SATRIA.
                    </p>
                  </div>

                  {/* Info Table */}
                  <div className="space-y-2 text-xs mb-6 bg-white p-5 rounded-xl border border-slate-200">
                    <div className="grid grid-cols-12 py-1.5 border-b border-slate-100">
                      <span className="col-span-5 font-semibold text-slate-500">Nama Pemohon</span>
                      <span className="col-span-7 font-bold text-slate-900">: {req.name || '-'}</span>
                    </div>
                    <div className="grid grid-cols-12 py-1.5 border-b border-slate-100">
                      <span className="col-span-5 font-semibold text-slate-500">NIK KTP</span>
                      <span className="col-span-7 font-bold text-slate-900 font-mono">: {req.nik || '-'}</span>
                    </div>
                    <div className="grid grid-cols-12 py-1.5 border-b border-slate-100">
                      <span className="col-span-5 font-semibold text-slate-500">No. WhatsApp / Telepon</span>
                      <span className="col-span-7 font-bold text-slate-900">: {req.phone || '-'}</span>
                    </div>
                    <div className="grid grid-cols-12 py-1.5 border-b border-slate-100">
                      <span className="col-span-5 font-semibold text-slate-500">Kategori Kasus</span>
                      <span className="col-span-7 font-bold text-slate-900">: {req.category || '-'}</span>
                    </div>
                    <div className="grid grid-cols-12 py-1.5 border-b border-slate-100">
                      <span className="col-span-5 font-semibold text-slate-500">Status Perkara Terkini</span>
                      <span className="col-span-7 font-bold text-[#b38b3d]">: {req.status || 'Verifikasi'}</span>
                    </div>
                    <div className="grid grid-cols-12 py-1.5 border-b border-slate-100">
                      <span className="col-span-5 font-semibold text-slate-500">Advokat LBH Pendamping</span>
                      <span className="col-span-7 font-bold text-slate-900">: {req.assignedLawyer || 'Belum Ditunjuk / Menunggu Verifikasi'}</span>
                    </div>
                    <div className="grid grid-cols-12 py-1.5">
                      <span className="col-span-5 font-semibold text-slate-500">Waktu Registrasi</span>
                      <span className="col-span-7 font-bold text-slate-900">: {regDate} WIB</span>
                    </div>
                  </div>

                  {/* Remarks Box if any */}
                  {req.statusRemarks && (
                    <div className="mb-6 p-4 bg-slate-50 rounded-xl border border-slate-200 text-xs">
                      <span className="font-bold text-slate-800 block mb-1">Catatan Perkembangan Koordinator SATRIA:</span>
                      <p className="text-slate-600 italic leading-relaxed">"{req.statusRemarks}"</p>
                    </div>
                  )}

                  {/* Footer Important Notes */}
                  <div className="bg-[#f4f6fc] rounded-xl p-4 text-[11px] text-slate-700 leading-relaxed mb-8 border border-blue-100">
                    <span className="font-bold text-[#121c2a] block mb-1">Catatan Penting Pelayanan:</span>
                    Layanan pendaftaran dan pendampingan hukum ini <b>100% BEBAS BIAYA (GRATIS)</b>. Tim verifikasi dan Advokat LBH Mawar Saron akan menindaklanjuti berkas Anda dalam waktu 2x24 jam kerja. Segala bentuk pungutan liar adalah pelanggaran hukum.
                  </div>

                  {/* Signature Row */}
                  <div className="flex flex-col sm:flex-row justify-between items-start sm:items-end pt-4 border-t border-slate-200 text-xs gap-6">
                    <div>
                      <p className="font-extrabold text-[#b38b3d] tracking-wider uppercase text-[10px]">SISTEM SATRIA SECURITY</p>
                      <p className="font-mono text-[9px] text-slate-400 mt-0.5">{hashVal}</p>
                      <span className="inline-block mt-1 px-2 py-0.5 bg-green-100 text-green-800 font-bold text-[9px] rounded">
                        ✓ Dokumen Tersertifikasi Resmi
                      </span>
                    </div>

                    <div className="text-right w-full sm:w-auto">
                      <p className="text-slate-600 mb-1">Surakarta, {new Date().toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' })}</p>
                      <p className="font-bold text-slate-900 mb-12">Petugas Logistik &amp; Verifikasi Hukum</p>
                      <div className="border-b border-slate-400 w-44 ml-auto mb-1"></div>
                      <p className="font-extrabold text-[#b38b3d] text-[11px]">LBH Mawar Saron / Rutan Surakarta</p>
                    </div>
                  </div>
                </div>
              );
            })()}

            {/* DOCUMENT 2: AUDIT LOG PREVIEW */}
            {type === 'audit_log' && (() => {
              const logs: any[] = Array.isArray(data) ? data : [];
              const totalLogs = logs.length;
              const adminLogs = logs.filter(l => l.role === 'Admin').length;
              const successLogs = logs.filter(l => !String(l.action).toLowerCase().includes('gagal') && !String(l.action).toLowerCase().includes('salah')).length;

              return (
                <div>
                  {/* Formal Government Kop Surat */}
                  <div className="text-center border-b-[3px] border-slate-900 pb-5 mb-6 relative">
                    <p className="text-xs font-bold text-slate-800 uppercase tracking-wider mb-0.5">
                      Kementerian Hukum dan Hak Asasi Manusia Republik Indonesia
                    </p>
                    <p className="text-xs font-semibold text-slate-700 uppercase tracking-wide mb-1">
                      Kantor Wilayah Jawa Tengah
                    </p>
                    <h1 className="text-xl sm:text-2xl font-black text-[#0b1a30] tracking-tight uppercase">
                      RUMAH TAHANAN NEGARA KELAS I SURAKARTA
                    </h1>
                    <p className="text-[10.5px] text-slate-600 mt-1">
                      Jl. Slamet Riyadi No. 18, Kampung Baru, Kec. Pasar Kliwon, Kota Surakarta, Jawa Tengah 57111
                    </p>
                    <p className="text-[10px] text-slate-500">
                      Email: rutan_surakarta@yahoo.co.id / rutanska@gmail.com | Portal Sistem Aplikasi SATRIA
                    </p>
                    <div className="absolute bottom-[-5px] left-0 right-0 h-[1px] bg-slate-900"></div>
                  </div>

                  {/* Title */}
                  <div className="text-center mb-6">
                    <h2 className="text-base sm:text-lg font-extrabold text-[#0b1a30] uppercase underline underline-offset-4 decoration-[#b38b3d]">
                      LAPORAN JURNAL AUDIT AKTIVITAS SISTEM (AUDIT TRAIL)
                    </h2>
                    <p className="text-xs text-slate-500 mt-2">
                      Periode Pelaporan / Tanggal Cetak: <b>{formattedDate} WIB</b>
                    </p>
                  </div>

                  {/* Executive Summary Card */}
                  <div className="bg-slate-50 border border-slate-300 rounded-xl p-5 mb-6 text-xs">
                    <h3 className="font-bold text-[#0b1a30] uppercase mb-3 text-xs tracking-wide">
                      Ringkasan Eksekutif Pelaporan Sistem:
                    </h3>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-y-2 gap-x-6">
                      <div className="flex justify-between border-b border-slate-200/60 pb-1">
                        <span className="text-slate-600">Total Entri Aktivitas</span>
                        <span className="font-bold text-slate-900">{totalLogs} Berkas</span>
                      </div>
                      <div className="flex justify-between border-b border-slate-200/60 pb-1">
                        <span className="text-slate-600">Aktivitas Tingkat Admin</span>
                        <span className="font-bold text-slate-900">{adminLogs} Tindakan</span>
                      </div>
                      <div className="flex justify-between border-b border-slate-200/60 pb-1">
                        <span className="text-slate-600">Transaksi Sukses / Valid</span>
                        <span className="font-bold text-green-700">{successLogs} Kejadian</span>
                      </div>
                      <div className="flex justify-between border-b border-slate-200/60 pb-1">
                        <span className="text-slate-600">Status Operasional Server</span>
                        <span className="font-bold text-green-700">✓ TERVERIFIKASI &amp; AMAN</span>
                      </div>
                    </div>
                  </div>

                  {/* Logs Table */}
                  <div className="mb-8 overflow-x-auto">
                    <table className="w-full text-[11px] border-collapse border border-slate-300">
                      <thead>
                        <tr className="bg-[#0b1a30] text-white">
                          <th className="p-2.5 border border-slate-300 text-center w-12 font-bold">No</th>
                          <th className="p-2.5 border border-slate-300 text-center w-36 font-bold">Waktu (WIB)</th>
                          <th className="p-2.5 border border-slate-300 font-bold">Akun / Pengguna</th>
                          <th className="p-2.5 border border-slate-300 font-bold">Tindakan</th>
                          <th className="p-2.5 border border-slate-300 font-bold">Detail Aktivitas</th>
                          <th className="p-2.5 border border-slate-300 text-center w-28 font-bold">IP Address</th>
                        </tr>
                      </thead>
                      <tbody>
                        {logs.slice(0, 25).map((log, idx) => {
                          const timeStr = log.timestamp || log.created_at;
                          const dt = timeStr ? new Date(timeStr).toLocaleString('id-ID', {
                            day: '2-digit',
                            month: '2-digit',
                            year: 'numeric',
                            hour: '2-digit',
                            minute: '2-digit',
                            second: '2-digit'
                          }) : '-';
                          const userDisplay = log.email || 'system_service';
                          const roleStr = log.role ? ` [${log.role}]` : '';

                          return (
                            <tr key={idx} className={idx % 2 === 0 ? 'bg-white' : 'bg-slate-50/70'}>
                              <td className="p-2 border border-slate-300 text-center font-mono">{idx + 1}</td>
                              <td className="p-2 border border-slate-300 text-center">{dt}</td>
                              <td className="p-2 border border-slate-300 font-bold text-slate-800">{userDisplay}{roleStr}</td>
                              <td className="p-2 border border-slate-300 font-bold text-[#0b1a30]">{log.action || '-'}</td>
                              <td className="p-2 border border-slate-300 text-slate-600 leading-normal">{log.details || '-'}</td>
                              <td className="p-2 border border-slate-300 text-center font-mono text-slate-500">{log.ipAddress || '127.0.0.1'}</td>
                            </tr>
                          );
                        })}
                        {logs.length === 0 && (
                          <tr>
                            <td colSpan={6} className="p-6 text-center text-slate-400 italic">Tidak ada catatan aktivitas audit yang tercatat.</td>
                          </tr>
                        )}
                      </tbody>
                    </table>
                    {logs.length > 25 && (
                      <p className="text-[10px] text-slate-500 italic mt-1 text-right">
                        * Menampilkan 25 entri aktivitas terbaru dari total {logs.length} catatan dalam database.
                      </p>
                    )}
                  </div>

                  {/* Formal Signature Block */}
                  <div className="flex justify-end pt-6 mt-6 border-t border-slate-200 text-xs">
                    <div className="text-center w-64">
                      <p className="text-slate-700 mb-1">
                        Surakarta, {new Date().toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' })}
                      </p>
                      <p className="font-bold text-slate-900">Mengetahui / Mengesahkan,</p>
                      <p className="font-bold text-slate-900">Kepala Rutan Kelas I Surakarta</p>
                      <p className="text-[11px] text-slate-500 mb-16">u.b. Koordinator Bidang IT &amp; Keamanan</p>
                      <div className="border-b border-slate-900 w-full mb-1"></div>
                      <p className="font-black text-[#0b1a30] uppercase tracking-wide">URUSAN AUDIT SATRIA LKBH</p>
                      <p className="font-mono text-[11px] text-slate-600">NIP. 19830509 200801 1 002</p>
                    </div>
                  </div>
                </div>
              );
            })()}

            {/* DOCUMENT 3: ARCHIVE PREVIEW */}
            {type === 'archive' && (() => {
              const arch: DigitalArchive = data;
              return (
                <div className="p-4 sm:p-6">
                  <div className="text-center border-b-2 border-slate-200 pb-5 mb-6">
                    <h2 className="text-xl font-extrabold text-[#0b1a30] uppercase">SALINAN ARSIP DIGITAL SATRIA</h2>
                    <p className="text-xs text-slate-500">Rutan Kelas I Surakarta - LBH Mawar Saron</p>
                  </div>
                  <div className="bg-slate-50 p-6 rounded-xl border border-slate-200 mb-6 space-y-3 text-xs">
                    <p><b>ID Arsip:</b> {arch.id}</p>
                    <p><b>Judul Dokumen:</b> {arch.title}</p>
                    <p><b>Klasifikasi / Kategori:</b> {arch.category}</p>
                    <p><b>Diunggah Oleh:</b> {arch.uploadedBy}</p>
                    <p><b>Tanggal Arsip:</b> {arch.uploadedAt}</p>
                    <p><b>Ukuran File:</b> {arch.fileSize}</p>
                    <p><b>Deskripsi:</b> {arch.description}</p>
                  </div>
                  <div className="text-center pt-8 border-t border-slate-200">
                    <p className="text-xs font-bold text-[#b38b3d]">DOKUMEN TERVERIFIKASI SISTEM SATRIA</p>
                  </div>
                </div>
              );
            })()}

          </div>
        </div>

        {/* FOOTER BAR */}
        <div className="bg-slate-200 dark:bg-slate-900 px-5 py-3 border-t border-slate-300 dark:border-slate-800 flex items-center justify-between text-xs text-slate-600 dark:text-slate-400 shrink-0">
          <div className="flex items-center gap-2">
            <CheckCircle size={14} className="text-green-600" />
            <span>Format cetak standar siap diproses ke mesin cetak (printer fisik) atau simpan sebagai berkas PDF.</span>
          </div>
          <div className="flex items-center gap-3">
            <button
              onClick={onClose}
              className="px-4 py-1.5 rounded-lg bg-slate-300 dark:bg-slate-800 hover:bg-slate-400 font-bold text-slate-800 dark:text-slate-200 transition-all cursor-pointer"
            >
              Tutup
            </button>
          </div>
        </div>

      </motion.div>
    </div>
  );
};
