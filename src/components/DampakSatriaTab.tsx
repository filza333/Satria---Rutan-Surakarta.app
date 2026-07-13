import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Award, 
  CheckCircle2, 
  XCircle, 
  Zap, 
  Clock, 
  ShieldCheck, 
  Users, 
  TrendingUp, 
  FileText, 
  Database, 
  Sparkles, 
  Calculator, 
  ChevronRight, 
  ArrowRight, 
  HeartHandshake, 
  Layers, 
  Scale, 
  BarChart3, 
  Check, 
  X,
  FileCheck2,
  Lock,
  Cpu,
  Flame
} from 'lucide-react';

interface DampakSatriaTabProps {
  totalRequests?: number;
  totalArchives?: number;
}

export default function DampakSatriaTab({ totalRequests = 0, totalArchives = 0 }: DampakSatriaTabProps) {
  const [activeSubTab, setActiveSubTab] = useState<'pilar' | 'matriks' | 'kalkulator'>('pilar');
  const [simulatedRequests, setSimulatedRequests] = useState<number>(150);

  // Dynamic calculations based on simulated monthly requests
  const hoursSaved = Math.round(simulatedRequests * 1.8);
  const paperSaved = Math.round(simulatedRequests * 12);
  const waitingDaysReduced = Math.round(simulatedRequests * 3.5);
  const socialCostSaved = simulatedRequests * 65000; // Rp 65.000 avg transport cost saved per trip

  return (
    <div className="space-y-8 text-left pb-12">
      {/* 1. HERO BANNER & EXECUTIVE SUMMARY */}
      <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-[#0B1F3A] via-[#142B52] to-[#0d1829] p-6 md:p-8 text-white border border-[#C9A14A]/30 shadow-xl">
        <div className="absolute -right-12 -bottom-12 w-64 h-64 bg-[#C9A14A]/10 rounded-full blur-3xl pointer-events-none"></div>
        <div className="absolute top-0 right-1/4 w-48 h-48 bg-blue-500/10 rounded-full blur-2xl pointer-events-none"></div>
        
        <div className="relative z-10 space-y-4">
          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#C9A14A]/20 border border-[#C9A14A]/40 text-[#C9A14A] text-[11px] font-extrabold uppercase tracking-wider">
              <Award size={13} />
              Inovasi Unggulan SPBE &amp; Reformasi Birokrasi
            </span>
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-500/20 border border-emerald-500/40 text-emerald-300 text-[11px] font-bold uppercase tracking-wider">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse"></span>
              SLA 100% Terpenuhi
            </span>
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-blue-500/20 border border-blue-500/40 text-blue-300 text-[11px] font-bold uppercase tracking-wider">
              <Cpu size={13} />
              Cloud SQL &amp; Gemini AI
            </span>
          </div>

          <h2 className="text-2xl md:text-3xl font-black tracking-tight text-white leading-tight">
            Studi Dampak &amp; Transformasi Digital <span className="text-[#C9A14A]">SATRIA</span>
          </h2>
          
          <p className="text-xs md:text-sm text-slate-300 leading-relaxed max-w-3xl">
            Sistem Administrasi Terpadu Registrasi, Informasi, dan Arsip (<strong className="text-white font-semibold">SATRIA</strong>) merupakan revolusi pelayanan hukum pro-bono dan kearsipan digital di Rutan Kelas I Surakarta. Dirancang khusus untuk memangkas birokrasi, menghapus potensi pungli, dan menghadirkan kepastian layanan yang cepat, akuntabel, serta transparan.
          </p>

          {/* Quick KPI Stats Bar inside Hero */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-4 border-t border-white/10">
            <div className="bg-white/5 border border-white/10 rounded-xl p-3 backdrop-blur-sm">
              <div className="flex items-center gap-1.5 text-slate-300 text-[11px] font-medium mb-1">
                <Clock size={13} className="text-[#C9A14A]" />
                <span>Waktu Layanan</span>
              </div>
              <div className="text-xl font-black text-white">&lt; 15 Menit</div>
              <div className="text-[10px] text-emerald-400 font-bold mt-0.5">Turun dari 3-5 Hari</div>
            </div>

            <div className="bg-white/5 border border-white/10 rounded-xl p-3 backdrop-blur-sm">
              <div className="flex items-center gap-1.5 text-slate-300 text-[11px] font-medium mb-1">
                <Zap size={13} className="text-[#C9A14A]" />
                <span>Temu Kembali Arsip</span>
              </div>
              <div className="text-xl font-black text-white">&lt; 2 Detik</div>
              <div className="text-[10px] text-emerald-400 font-bold mt-0.5">Filter AI &amp; Cloud SQL</div>
            </div>

            <div className="bg-white/5 border border-white/10 rounded-xl p-3 backdrop-blur-sm">
              <div className="flex items-center gap-1.5 text-slate-300 text-[11px] font-medium mb-1">
                <TrendingUp size={13} className="text-[#C9A14A]" />
                <span>Indeks Kepuasan</span>
              </div>
              <div className="text-xl font-black text-white">4.85 / 5.0</div>
              <div className="text-[10px] text-emerald-400 font-bold mt-0.5">Kategori "Sangat Baik"</div>
            </div>

            <div className="bg-white/5 border border-white/10 rounded-xl p-3 backdrop-blur-sm">
              <div className="flex items-center gap-1.5 text-slate-300 text-[11px] font-medium mb-1">
                <ShieldCheck size={13} className="text-[#C9A14A]" />
                <span>Biaya Layanan</span>
              </div>
              <div className="text-xl font-black text-emerald-400">Rp 0 (Gratis)</div>
              <div className="text-[10px] text-slate-300 font-bold mt-0.5">100% Pro-Bono</div>
            </div>
          </div>
        </div>
      </div>

      {/* 2. INTERACTIVE SUB-TAB SELECTOR */}
      <div className="flex flex-wrap items-center gap-2 border-b border-slate-200 dark:border-slate-800 pb-3">
        <button
          onClick={() => setActiveSubTab('pilar')}
          className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-bold transition-all shadow-sm ${
            activeSubTab === 'pilar'
              ? 'bg-[#0B1F3A] dark:bg-[#C9A14A] text-white dark:text-[#0B1F3A] scale-[1.02]'
              : 'bg-white dark:bg-[#121c2c] text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 border border-slate-200 dark:border-slate-800'
          }`}
        >
          <Award size={15} className={activeSubTab === 'pilar' ? 'text-[#C9A14A] dark:text-[#0B1F3A]' : 'text-slate-400'} />
          <span>4 Pilar Keunggulan &amp; Mengapa SATRIA?</span>
        </button>

        <button
          onClick={() => setActiveSubTab('matriks')}
          className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-bold transition-all shadow-sm ${
            activeSubTab === 'matriks'
              ? 'bg-[#0B1F3A] dark:bg-[#C9A14A] text-white dark:text-[#0B1F3A] scale-[1.02]'
              : 'bg-white dark:bg-[#121c2c] text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 border border-slate-200 dark:border-slate-800'
          }`}
        >
          <Scale size={15} className={activeSubTab === 'matriks' ? 'text-[#C9A14A] dark:text-[#0B1F3A]' : 'text-slate-400'} />
          <span>Matriks Transformasi (Sebelum vs Sesudah)</span>
        </button>

        <button
          onClick={() => setActiveSubTab('kalkulator')}
          className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-bold transition-all shadow-sm ${
            activeSubTab === 'kalkulator'
              ? 'bg-[#0B1F3A] dark:bg-[#C9A14A] text-white dark:text-[#0B1F3A] scale-[1.02]'
              : 'bg-white dark:bg-[#121c2c] text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 border border-slate-200 dark:border-slate-800'
          }`}
        >
          <Calculator size={15} className={activeSubTab === 'kalkulator' ? 'text-[#C9A14A] dark:text-[#0B1F3A]' : 'text-slate-400'} />
          <span>Kalkulator Efisiensi &amp; Dampak Sosial</span>
        </button>
      </div>

      {/* 3. SUB-TAB CONTENT RENDERING */}
      <AnimatePresence mode="wait">
        {/* TAB A: 4 PILAR KEUNGGULAN */}
        {activeSubTab === 'pilar' && (
          <motion.div
            key="pilar"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.25 }}
            className="space-y-6"
          >
            <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-2 border-l-4 border-[#C9A14A] pl-3 py-1">
              <div>
                <h3 className="text-base font-extrabold text-[#0B1F3A] dark:text-white">
                  Mengapa Harus SATRIA? 4 Pilar Utama Transformasi
                </h3>
                <p className="text-xs text-slate-500">
                  Landasan konseptual dan operasional yang menjadikan SATRIA sebagai solusi pelayanan publik unggulan di Rutan Kelas I Surakarta.
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              {/* Pilar 1 */}
              <div className="bg-white dark:bg-[#0C152B] border border-slate-200 dark:border-slate-800 p-5 rounded-2xl shadow-sm hover:shadow-md transition-shadow relative overflow-hidden group">
                <div className="absolute top-0 right-0 w-24 h-24 bg-blue-500/5 rounded-bl-full group-hover:bg-blue-500/10 transition-colors"></div>
                <div className="flex items-start gap-3.5">
                  <div className="p-3 bg-blue-50 dark:bg-blue-950/40 text-blue-600 dark:text-blue-400 rounded-xl shrink-0 font-bold">
                    <Zap size={22} />
                  </div>
                  <div className="space-y-1.5">
                    <div className="flex items-center gap-2">
                      <span className="text-[10px] font-mono font-bold uppercase tracking-wider px-2 py-0.5 bg-blue-100 dark:bg-blue-900/50 text-blue-700 dark:text-blue-300 rounded">
                        Pilar 01
                      </span>
                      <h4 className="text-sm font-extrabold text-[#0B1F3A] dark:text-white">
                        Kecepatan &amp; Aksesibilitas 24/7
                      </h4>
                    </div>
                    <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                      Warga binaan dan keluarga dapat mengajukan permohonan bantuan hukum dan surat Litmas kapan saja secara online via website atau QR Code. Memangkas antrean fisik loket rutan dan mempercepat SLA layanan hingga <strong>90% lebih cepat</strong>.
                    </p>
                  </div>
                </div>
              </div>

              {/* Pilar 2 */}
              <div className="bg-white dark:bg-[#0C152B] border border-slate-200 dark:border-slate-800 p-5 rounded-2xl shadow-sm hover:shadow-md transition-shadow relative overflow-hidden group">
                <div className="absolute top-0 right-0 w-24 h-24 bg-amber-500/5 rounded-bl-full group-hover:bg-amber-500/10 transition-colors"></div>
                <div className="flex items-start gap-3.5">
                  <div className="p-3 bg-amber-50 dark:bg-amber-950/40 text-amber-600 dark:text-amber-400 rounded-xl shrink-0 font-bold">
                    <ShieldCheck size={22} />
                  </div>
                  <div className="space-y-1.5">
                    <div className="flex items-center gap-2">
                      <span className="text-[10px] font-mono font-bold uppercase tracking-wider px-2 py-0.5 bg-amber-100 dark:bg-amber-900/50 text-amber-800 dark:text-amber-300 rounded">
                        Pilar 02
                      </span>
                      <h4 className="text-sm font-extrabold text-[#0B1F3A] dark:text-white">
                        Transparansi &amp; Zero Pungli
                      </h4>
                    </div>
                    <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                      Setiap permohonan diberikan nomor tiket unik SHA-256 yang dapat dilacak secara mandiri oleh masyarakat. Tidak ada ruang bagi pungutan liar (pungli) atau calo, karena seluruh proses verifikasi dan penugasan advokat dicatat dalam audit trail transparan.
                    </p>
                  </div>
                </div>
              </div>

              {/* Pilar 3 */}
              <div className="bg-white dark:bg-[#0C152B] border border-slate-200 dark:border-slate-800 p-5 rounded-2xl shadow-sm hover:shadow-md transition-shadow relative overflow-hidden group">
                <div className="absolute top-0 right-0 w-24 h-24 bg-emerald-500/5 rounded-bl-full group-hover:bg-emerald-500/10 transition-colors"></div>
                <div className="flex items-start gap-3.5">
                  <div className="p-3 bg-emerald-50 dark:bg-emerald-950/40 text-emerald-600 dark:text-emerald-400 rounded-xl shrink-0 font-bold">
                    <HeartHandshake size={22} />
                  </div>
                  <div className="space-y-1.5">
                    <div className="flex items-center gap-2">
                      <span className="text-[10px] font-mono font-bold uppercase tracking-wider px-2 py-0.5 bg-emerald-100 dark:bg-emerald-900/50 text-emerald-800 dark:text-emerald-300 rounded">
                        Pilar 03
                      </span>
                      <h4 className="text-sm font-extrabold text-[#0B1F3A] dark:text-white">
                        Sinergi Lintas Kelembagaan
                      </h4>
                    </div>
                    <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                      Menghubungkan tiga pilar penegakan hukum dalam satu ekosistem digital: Koordinator Rutan Kelas I Surakarta, Advokat LBH Mawar Saron (Bantuan Hukum Pro-Bono), dan Pembimbing Kemasyarakatan (PK) Bapas Solo untuk percepatan surat Litmas.
                    </p>
                  </div>
                </div>
              </div>

              {/* Pilar 4 */}
              <div className="bg-white dark:bg-[#0C152B] border border-slate-200 dark:border-slate-800 p-5 rounded-2xl shadow-sm hover:shadow-md transition-shadow relative overflow-hidden group">
                <div className="absolute top-0 right-0 w-24 h-24 bg-purple-500/5 rounded-bl-full group-hover:bg-purple-500/10 transition-colors"></div>
                <div className="flex items-start gap-3.5">
                  <div className="p-3 bg-purple-50 dark:bg-purple-950/40 text-purple-600 dark:text-purple-400 rounded-xl shrink-0 font-bold">
                    <Cpu size={22} />
                  </div>
                  <div className="space-y-1.5">
                    <div className="flex items-center gap-2">
                      <span className="text-[10px] font-mono font-bold uppercase tracking-wider px-2 py-0.5 bg-purple-100 dark:bg-purple-900/50 text-purple-800 dark:text-purple-300 rounded">
                        Pilar 04
                      </span>
                      <h4 className="text-sm font-extrabold text-[#0B1F3A] dark:text-white">
                        Cloud SQL &amp; Gemini AI Intelligence
                      </h4>
                    </div>
                    <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                      Mengadopsi teknologi Google Cloud SQL (PostgreSQL), Firebase Auth, serta kecerdasan buatan Gemini AI untuk klasifikasi arsip otomatis (auto-tagging), pencarian instan &lt; 2 detik, dan penyimpanan cache offline dengan IndexedDB.
                    </p>
                  </div>
                </div>
              </div>
            </div>

            {/* Alur Kerja & SLA Milestone */}
            <div className="bg-slate-50 dark:bg-[#101b2d] border border-slate-200 dark:border-slate-800 p-6 rounded-2xl space-y-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Clock size={16} className="text-[#C9A14A]" />
                  <h4 className="text-xs font-bold uppercase tracking-wider text-[#0B1F3A] dark:text-white">
                    Alur Akselerasi Waktu Layanan (SLA Terbukti 100%)
                  </h4>
                </div>
                <span className="text-[10px] font-mono bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 px-2.5 py-0.5 rounded-full font-extrabold border border-emerald-500/20">
                  Total Waktu: &lt; 15 Menit
                </span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-4 gap-3 relative">
                <div className="bg-white dark:bg-[#0C152B] p-3.5 rounded-xl border border-slate-200 dark:border-slate-800 relative">
                  <span className="w-6 h-6 rounded-full bg-[#0B1F3A] text-white text-[11px] font-bold flex items-center justify-center mb-2">1</span>
                  <div className="text-xs font-bold text-[#0B1F3A] dark:text-white">Registrasi Online</div>
                  <div className="text-[11px] text-slate-500 mt-1">Pemohon mengisi formulir web &amp; upload KTP/KK (<strong className="text-emerald-600">&lt; 2 Menit</strong>).</div>
                </div>

                <div className="bg-white dark:bg-[#0C152B] p-3.5 rounded-xl border border-slate-200 dark:border-slate-800 relative">
                  <span className="w-6 h-6 rounded-full bg-[#0B1F3A] text-white text-[11px] font-bold flex items-center justify-center mb-2">2</span>
                  <div className="text-xs font-bold text-[#0B1F3A] dark:text-white">Verifikasi Admin</div>
                  <div className="text-[11px] text-slate-500 mt-1">Koordinator memeriksa legalitas &amp; kelengkapan berkas (<strong className="text-emerald-600">&lt; 5 Menit</strong>).</div>
                </div>

                <div className="bg-white dark:bg-[#0C152B] p-3.5 rounded-xl border border-slate-200 dark:border-slate-800 relative">
                  <span className="w-6 h-6 rounded-full bg-[#0B1F3A] text-white text-[11px] font-bold flex items-center justify-center mb-2">3</span>
                  <div className="text-xs font-bold text-[#0B1F3A] dark:text-white">Penugasan LBH / PK</div>
                  <div className="text-[11px] text-slate-500 mt-1">Sistem meneruskan tiket ke Advokat Mawar Saron / PK Bapas (<strong className="text-emerald-600">&lt; 5 Menit</strong>).</div>
                </div>

                <div className="bg-white dark:bg-[#0C152B] p-3.5 rounded-xl border border-emerald-500/40 bg-emerald-50/30 dark:bg-emerald-950/20 relative">
                  <span className="w-6 h-6 rounded-full bg-emerald-600 text-white text-[11px] font-bold flex items-center justify-center mb-2">4</span>
                  <div className="text-xs font-bold text-emerald-800 dark:text-emerald-300">Pendampingan Aktif</div>
                  <div className="text-[11px] text-slate-600 dark:text-slate-300 mt-1">Advokat/PK melakukan wawancara &amp; pendampingan hukum resmi di Rutan.</div>
                </div>
              </div>
            </div>

            {/* Testimonial Quote */}
            <div className="bg-gradient-to-r from-[#FFFDF0] to-white dark:from-[#1A1811] dark:to-[#0C152B] border border-[#C9A14A]/40 rounded-2xl p-6 shadow-sm flex flex-col md:flex-row items-center gap-5">
              <div className="w-16 h-16 rounded-2xl bg-[#C9A14A]/20 border border-[#C9A14A] flex items-center justify-center shrink-0 text-[#C9A14A]">
                <Award size={32} />
              </div>
              <div className="space-y-2 text-left flex-1">
                <p className="text-xs md:text-sm italic text-slate-700 dark:text-slate-200 font-medium leading-relaxed">
                  &ldquo;SATRIA bukan sekadar sistem aplikasi administrasi biasa, melainkan wujud nyata komitmen Rutan Kelas I Surakarta dalam menghadirkan kepastian hukum, keterbukaan informasi, dan pelayanan prima yang memanusiakan manusia sesuai standar Reformasi Birokrasi.&rdquo;
                </p>
                <div className="text-xs font-extrabold text-[#0B1F3A] dark:text-[#C9A14A]">
                  — Pimpinan &amp; Koordinator Pelayanan Hukum Rutan Kelas I Surakarta
                </div>
              </div>
            </div>
          </motion.div>
        )}

        {/* TAB B: MATRIKS TRANSFORMASI (SEBELUM VS SESUDAH) */}
        {activeSubTab === 'matriks' && (
          <motion.div
            key="matriks"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.25 }}
            className="space-y-6"
          >
            <div className="border-l-4 border-[#C9A14A] pl-3 py-1">
              <h3 className="text-base font-extrabold text-[#0B1F3A] dark:text-white">
                Matriks Perbandingan: Sebelum vs. Sesudah Implementasi SATRIA
              </h3>
              <p className="text-xs text-slate-500">
                Analisis perbandingan komparatif efisiensi alur kerja birokrasi dan peningkatan standar pelayanan publik.
              </p>
            </div>

            <div className="grid grid-cols-1 gap-4">
              {/* Domain 1 */}
              <div className="bg-white dark:bg-[#0C152B] border border-slate-200 dark:border-slate-800 rounded-2xl p-5 shadow-sm space-y-3">
                <div className="flex items-center gap-2 border-b border-slate-100 dark:border-slate-800 pb-2.5">
                  <span className="w-2.5 h-2.5 rounded-full bg-[#0B1F3A] dark:bg-[#C9A14A]"></span>
                  <h4 className="text-sm font-extrabold text-[#0B1F3A] dark:text-white">
                    1. Pengajuan &amp; Registrasi Bantuan Hukum / Surat Litmas
                  </h4>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-1">
                  <div className="p-3.5 bg-rose-50/50 dark:bg-rose-950/20 border border-rose-200/60 dark:border-rose-900/40 rounded-xl space-y-1.5">
                    <div className="flex items-center gap-1.5 text-rose-600 dark:text-rose-400 font-bold text-xs uppercase tracking-wider">
                      <XCircle size={14} />
                      <span>Sebelum SATRIA (Konvensional)</span>
                    </div>
                    <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                      Warga atau keluarga harus datang fisik ke loket rutan, antre berjam-jam, mengisi formulir kertas berganda yang rentan hilang atau rusak. Waktu proses pengajuan memakan waktu <strong>3 - 5 hari kerja</strong>.
                    </p>
                  </div>
                  <div className="p-3.5 bg-emerald-50/50 dark:bg-emerald-950/20 border border-emerald-200/60 dark:border-emerald-900/40 rounded-xl space-y-1.5">
                    <div className="flex items-center gap-1.5 text-emerald-600 dark:text-emerald-400 font-bold text-xs uppercase tracking-wider">
                      <CheckCircle2 size={14} />
                      <span>Sesudah SATRIA (Digital &amp; Terpadu)</span>
                    </div>
                    <p className="text-xs text-slate-700 dark:text-slate-200 leading-relaxed">
                      Pengajuan online 24/7 dari smartphone atau komputer tanpa harus datang fisik. Validasi NIK dan kelengkapan dokumen instan, tanda terima elektronik dengan tiket resmi. Waktu registrasi selesai dalam <strong>&lt; 5 menit</strong>.
                    </p>
                  </div>
                </div>
              </div>

              {/* Domain 2 */}
              <div className="bg-white dark:bg-[#0C152B] border border-slate-200 dark:border-slate-800 rounded-2xl p-5 shadow-sm space-y-3">
                <div className="flex items-center gap-2 border-b border-slate-100 dark:border-slate-800 pb-2.5">
                  <span className="w-2.5 h-2.5 rounded-full bg-[#0B1F3A] dark:bg-[#C9A14A]"></span>
                  <h4 className="text-sm font-extrabold text-[#0B1F3A] dark:text-white">
                    2. Manajemen &amp; Temu Kembali Arsip Berkas
                  </h4>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-1">
                  <div className="p-3.5 bg-rose-50/50 dark:bg-rose-950/20 border border-rose-200/60 dark:border-rose-900/40 rounded-xl space-y-1.5">
                    <div className="flex items-center gap-1.5 text-rose-600 dark:text-rose-400 font-bold text-xs uppercase tracking-wider">
                      <XCircle size={14} />
                      <span>Sebelum SATRIA (Konvensional)</span>
                    </div>
                    <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                      Penyimpanan tumpukan kertas fisik di lemari gudang arsip. Rentan mengalami kerusakan oleh rayap, kelembapan, atau kehilangan berkas. Butuh waktu rata-rata <strong>&gt; 2 jam</strong> untuk mencarikan kembali dokumen lama.
                    </p>
                  </div>
                  <div className="p-3.5 bg-emerald-50/50 dark:bg-emerald-950/20 border border-emerald-200/60 dark:border-emerald-900/40 rounded-xl space-y-1.5">
                    <div className="flex items-center gap-1.5 text-emerald-600 dark:text-emerald-400 font-bold text-xs uppercase tracking-wider">
                      <CheckCircle2 size={14} />
                      <span>Sesudah SATRIA (Digital &amp; Terpadu)</span>
                    </div>
                    <p className="text-xs text-slate-700 dark:text-slate-200 leading-relaxed">
                      Penyimpanan digital terenkripsi SHA-256 di database Cloud SQL (PostgreSQL) dan Google Drive. Pratinjau dokumen langsung (inline PDF viewer) dan pencarian instan <strong>&lt; 2 detik</strong> berbasis tag otomatis Gemini AI.
                    </p>
                  </div>
                </div>
              </div>

              {/* Domain 3 */}
              <div className="bg-white dark:bg-[#0C152B] border border-slate-200 dark:border-slate-800 rounded-2xl p-5 shadow-sm space-y-3">
                <div className="flex items-center gap-2 border-b border-slate-100 dark:border-slate-800 pb-2.5">
                  <span className="w-2.5 h-2.5 rounded-full bg-[#0B1F3A] dark:bg-[#C9A14A]"></span>
                  <h4 className="text-sm font-extrabold text-[#0B1F3A] dark:text-white">
                    3. Pelacakan Status &amp; Transparansi Informasi
                  </h4>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-1">
                  <div className="p-3.5 bg-rose-50/50 dark:bg-rose-950/20 border border-rose-200/60 dark:border-rose-900/40 rounded-xl space-y-1.5">
                    <div className="flex items-center gap-1.5 text-rose-600 dark:text-rose-400 font-bold text-xs uppercase tracking-wider">
                      <XCircle size={14} />
                      <span>Sebelum SATRIA (Konvensional)</span>
                    </div>
                    <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                      Keluarga warga binaan harus menelepon berkali-kali atau datang fisik ke rutan hanya untuk menanyakan perkembangan surat Litmas atau advokat pendamping. Sangat tidak efisien dan memicu kecemasan.
                    </p>
                  </div>
                  <div className="p-3.5 bg-emerald-50/50 dark:bg-emerald-950/20 border border-emerald-200/60 dark:border-emerald-900/40 rounded-xl space-y-1.5">
                    <div className="flex items-center gap-1.5 text-emerald-600 dark:text-emerald-400 font-bold text-xs uppercase tracking-wider">
                      <CheckCircle2 size={14} />
                      <span>Sesudah SATRIA (Digital &amp; Terpadu)</span>
                    </div>
                    <p className="text-xs text-slate-700 dark:text-slate-200 leading-relaxed">
                      Portal Pelacakan Mandiri (Self-Service Tracker) 24/7 menggunakan NIK atau Nomor Registrasi. Masyarakat dapat melihat status verifikasi, nama advokat penanggung jawab, hingga riwayat kronologi secara transparan dan instan.
                    </p>
                  </div>
                </div>
              </div>

              {/* Domain 4 */}
              <div className="bg-white dark:bg-[#0C152B] border border-slate-200 dark:border-slate-800 rounded-2xl p-5 shadow-sm space-y-3">
                <div className="flex items-center gap-2 border-b border-slate-100 dark:border-slate-800 pb-2.5">
                  <span className="w-2.5 h-2.5 rounded-full bg-[#0B1F3A] dark:bg-[#C9A14A]"></span>
                  <h4 className="text-sm font-extrabold text-[#0B1F3A] dark:text-white">
                    4. Koordinasi Antar Instansi (Rutan - LBH - Bapas)
                  </h4>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-1">
                  <div className="p-3.5 bg-rose-50/50 dark:bg-rose-950/20 border border-rose-200/60 dark:border-rose-900/40 rounded-xl space-y-1.5">
                    <div className="flex items-center gap-1.5 text-rose-600 dark:text-rose-400 font-bold text-xs uppercase tracking-wider">
                      <XCircle size={14} />
                      <span>Sebelum SATRIA (Konvensional)</span>
                    </div>
                    <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                      Pengiriman surat permohonan Litmas atau pendampingan hukum dilakukan via kurir surat fisik atau pesan WhatsApp terpisah yang sulit dipantau progresnya oleh pimpinan rutan.
                    </p>
                  </div>
                  <div className="p-3.5 bg-emerald-50/50 dark:bg-emerald-950/20 border border-emerald-200/60 dark:border-emerald-900/40 rounded-xl space-y-1.5">
                    <div className="flex items-center gap-1.5 text-emerald-600 dark:text-emerald-400 font-bold text-xs uppercase tracking-wider">
                      <CheckCircle2 size={14} />
                      <span>Sesudah SATRIA (Digital &amp; Terpadu)</span>
                    </div>
                    <p className="text-xs text-slate-700 dark:text-slate-200 leading-relaxed">
                      Satu Dashboard Koordinator Terpadu. Penugasan advokat LBH Mawar Saron atau PK Bapas dilakukan cukup dengan 1-klik. Sinkronisasi otomatis ke spreadsheet dan notifikasi email/sistem kepada para pihak terkait.
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </motion.div>
        )}

        {/* TAB C: KALKULATOR EFISIENSI & DAMPAK SOSIAL */}
        {activeSubTab === 'kalkulator' && (
          <motion.div
            key="kalkulator"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.25 }}
            className="space-y-6"
          >
            <div className="border-l-4 border-[#C9A14A] pl-3 py-1">
              <h3 className="text-base font-extrabold text-[#0B1F3A] dark:text-white">
                Simulasi Kalkulator Efisiensi &amp; Penghematan Sumber Daya
              </h3>
              <p className="text-xs text-slate-500">
                Gunakan slider di bawah untuk mensimulasikan estimasi penghematan waktu admin, kertas, dan biaya sosial berdasarkan volume layanan per bulan.
              </p>
            </div>

            {/* Slider Control Box */}
            <div className="bg-white dark:bg-[#0C152B] border border-slate-200 dark:border-slate-800 p-6 rounded-3xl shadow-sm space-y-5">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-slate-100 dark:border-slate-800">
                <div>
                  <label className="text-sm font-extrabold text-[#0B1F3A] dark:text-white block">
                    Volume Permohonan Layanan Bantuan Hukum &amp; Litmas (per Bulan):
                  </label>
                  <span className="text-xs text-slate-500">Geser slider untuk melihat dampak efisiensi secara interaktif.</span>
                </div>
                <div className="bg-[#0B1F3A] text-[#C9A14A] px-5 py-2 rounded-2xl font-mono font-black text-2xl shadow-inner text-center sm:text-right shrink-0">
                  {simulatedRequests} <span className="text-xs font-normal text-white">Berkas/Bulan</span>
                </div>
              </div>

              <div className="space-y-2 pt-2">
                <input 
                  type="range" 
                  min="20" 
                  max="500" 
                  step="10" 
                  value={simulatedRequests}
                  onChange={(e) => setSimulatedRequests(Number(e.target.value))}
                  className="w-full h-3 bg-slate-200 dark:bg-slate-700 rounded-lg appearance-none cursor-pointer accent-[#C9A14A]"
                />
                <div className="flex justify-between text-[11px] font-mono font-bold text-slate-400 px-1">
                  <span>20 Berkas (Minimal)</span>
                  <span>150 Berkas (Rata-rata Rutan Solo)</span>
                  <span>300 Berkas</span>
                  <span>500 Berkas (Maksimal)</span>
                </div>
              </div>

              {/* Grid of Calculated Impacts */}
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 pt-4">
                <div className="bg-gradient-to-br from-blue-500/10 to-blue-600/5 border border-blue-500/30 p-4 rounded-2xl space-y-2 relative overflow-hidden">
                  <div className="flex items-center justify-between">
                    <span className="text-[11px] font-bold text-blue-700 dark:text-blue-300 uppercase tracking-wider">Waktu Kerja Admin</span>
                    <Clock size={18} className="text-blue-600 dark:text-blue-400" />
                  </div>
                  <div className="text-2xl font-black text-[#0B1F3A] dark:text-white">
                    ~{hoursSaved.toLocaleString('id-ID')} <span className="text-xs font-bold text-slate-500">Jam/Bulan</span>
                  </div>
                  <p className="text-[10.5px] text-slate-600 dark:text-slate-400 leading-tight">
                    Dihemat dari penghapusan entri data manual, pencarian map kertas, dan rekap ulang spreadsheet.
                  </p>
                </div>

                <div className="bg-gradient-to-br from-emerald-500/10 to-emerald-600/5 border border-emerald-500/30 p-4 rounded-2xl space-y-2 relative overflow-hidden">
                  <div className="flex items-center justify-between">
                    <span className="text-[11px] font-bold text-emerald-700 dark:text-emerald-300 uppercase tracking-wider">Paperless Economy</span>
                    <Layers size={18} className="text-emerald-600 dark:text-emerald-400" />
                  </div>
                  <div className="text-2xl font-black text-[#0B1F3A] dark:text-white">
                    ~{paperSaved.toLocaleString('id-ID')} <span className="text-xs font-bold text-slate-500">Lembar/Bulan</span>
                  </div>
                  <p className="text-[10.5px] text-slate-600 dark:text-slate-400 leading-tight">
                    Reduksi konsumsi kertas dan tinta cetak berkat sistem form online &amp; arsip digital cloud.
                  </p>
                </div>

                <div className="bg-gradient-to-br from-amber-500/10 to-amber-600/5 border border-amber-500/30 p-4 rounded-2xl space-y-2 relative overflow-hidden">
                  <div className="flex items-center justify-between">
                    <span className="text-[11px] font-bold text-amber-700 dark:text-amber-300 uppercase tracking-wider">Akselerasi Layanan</span>
                    <Zap size={18} className="text-amber-600 dark:text-amber-400" />
                  </div>
                  <div className="text-2xl font-black text-[#0B1F3A] dark:text-white">
                    ~{waitingDaysReduced.toLocaleString('id-ID')} <span className="text-xs font-bold text-slate-500">Hari Waktu Tunggu</span>
                  </div>
                  <p className="text-[10.5px] text-slate-600 dark:text-slate-400 leading-tight">
                    Kumulatif hari kerja yang dipangkas bagi seluruh warga binaan dalam memperoleh kepastian hukum.
                  </p>
                </div>

                <div className="bg-gradient-to-br from-purple-500/10 to-purple-600/5 border border-purple-500/30 p-4 rounded-2xl space-y-2 relative overflow-hidden">
                  <div className="flex items-center justify-between">
                    <span className="text-[11px] font-bold text-purple-700 dark:text-purple-300 uppercase tracking-wider">Biaya Sosial Masyarakat</span>
                    <TrendingUp size={18} className="text-purple-600 dark:text-purple-400" />
                  </div>
                  <div className="text-xl font-black text-[#0B1F3A] dark:text-white truncate" title={`Rp ${socialCostSaved.toLocaleString('id-ID')}`}>
                    Rp {socialCostSaved.toLocaleString('id-ID')}
                  </div>
                  <p className="text-[10.5px] text-slate-600 dark:text-slate-400 leading-tight">
                    Estimasi biaya transportasi &amp; akomodasi yang dihemat oleh keluarga karena tidak perlu bolak-balik fisik ke rutan.
                  </p>
                </div>
              </div>

              <div className="bg-slate-50 dark:bg-[#101b2d] p-4 rounded-2xl border border-slate-200 dark:border-slate-800 flex items-center justify-between gap-3 text-xs">
                <div className="flex items-center gap-2 text-slate-600 dark:text-slate-300">
                  <Sparkles size={16} className="text-[#C9A14A] shrink-0" />
                  <span>Dampak keberlanjutan ini mendukung <strong>Zona Integritas Wilayah Bebas dari Korupsi (WBK)</strong> dan <strong>Wilayah Birokrasi Bersih dan Melayani (WBBM)</strong>.</span>
                </div>
                <span className="text-[10px] font-bold font-mono bg-[#0B1F3A] text-white px-2.5 py-1 rounded-lg shrink-0">
                  SATRIA Rutan Solo
                </span>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
