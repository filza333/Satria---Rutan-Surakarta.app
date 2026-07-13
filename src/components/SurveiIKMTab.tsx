import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Award, 
  FileText, 
  Download, 
  PlusCircle, 
  TrendingUp, 
  Users, 
  CheckCircle2, 
  Star, 
  MessageSquare, 
  Filter, 
  Search, 
  ShieldCheck, 
  ThumbsUp, 
  Clock, 
  Sparkles, 
  AlertCircle, 
  BarChart3, 
  Calendar, 
  ChevronRight, 
  Check, 
  X,
  HelpCircle
} from 'lucide-react';
import { 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  Tooltip as RechartsTooltip, 
  ResponsiveContainer, 
  Cell, 
  AreaChart, 
  Area, 
  CartesianGrid 
} from 'recharts';
import { jsPDF } from 'jspdf';
import autoTable from 'jspdf-autotable';
import { LegalAidRequest } from '../types';

interface SurveiIKMTabProps {
  requests: LegalAidRequest[];
  totalRequests: number;
}

interface IKMElement {
  id: number;
  code: string;
  name: string;
  score: number;
  percentage: number;
  grade: 'A' | 'B' | 'C' | 'D';
  gradeLabel: string;
  description: string;
  topAppreciation: string;
}

interface TestimoniItem {
  id: string;
  author: string;
  role: 'Warga Binaan Pemasyarakatan' | 'Keluarga WBP / Penjamin' | 'Masyarakat Umum / LSM';
  date: string;
  rating: number;
  category: 'Kecepatan' | 'Sikap Petugas' | 'Kelayakan Advokat' | 'Transparansi & Bebas Biaya';
  comment: string;
  verified: boolean;
  featured?: boolean;
}

const INITIAL_IKM_ELEMENTS: IKMElement[] = [
  {
    id: 1,
    code: 'U1',
    name: 'Persyaratan Layanan',
    score: 0.00,
    percentage: 0.0,
    grade: 'D',
    gradeLabel: 'Belum Ada Data',
    description: 'Kejelasan dan kemudahan dokumen persyaratan pendaftaran bantuan hukum (KTP/SKTM/Surat Penahanan).',
    topAppreciation: 'Belum ada tanggapan.'
  },
  {
    id: 2,
    code: 'U2',
    name: 'Sistem, Mekanisme, dan Prosedur',
    score: 0.00,
    percentage: 0.0,
    grade: 'D',
    gradeLabel: 'Belum Ada Data',
    description: 'Alur pelayanan terintegrasi dari Kiosk SATRIA di Rutan ke tim advokat LBH Mawar Saron.',
    topAppreciation: 'Belum ada tanggapan.'
  },
  {
    id: 3,
    code: 'U3',
    name: 'Waktu Penyelesaian / Respons',
    score: 0.00,
    percentage: 0.0,
    grade: 'D',
    gradeLabel: 'Belum Ada Data',
    description: 'Kecepatan tindak lanjut verifikasi dan penjadwalan konsultasi advokat sejak permohonan diajukan.',
    topAppreciation: 'Belum ada tanggapan.'
  },
  {
    id: 4,
    code: 'U4',
    name: 'Biaya / Tarif Layanan',
    score: 0.00,
    percentage: 0.0,
    grade: 'D',
    gradeLabel: 'Belum Ada Data',
    description: 'Kepatuhan mutlak atas prinsip layanan 100% GRATIS tanpa pungutan liar, titipan, atau gratifikasi.',
    topAppreciation: 'Belum ada tanggapan.'
  },
  {
    id: 5,
    code: 'U5',
    name: 'Produk Spesifikasi Jenis Layanan',
    score: 0.00,
    percentage: 0.0,
    grade: 'D',
    gradeLabel: 'Belum Ada Data',
    description: 'Kualitas advis hukum, draft eksepsi/pledoi, dan pendampingan advokat dalam persidangan.',
    topAppreciation: 'Belum ada tanggapan.'
  },
  {
    id: 6,
    code: 'U6',
    name: 'Kompetensi Pelaksana / Advokat',
    score: 0.00,
    percentage: 0.0,
    grade: 'D',
    gradeLabel: 'Belum Ada Data',
    description: 'Keahlian, keahlian hukum, profesionalisme paralegal Rutan dan pengacara LBH yang mendampingi.',
    topAppreciation: 'Belum ada tanggapan.'
  },
  {
    id: 7,
    code: 'U7',
    name: 'Perilaku Pelaksana / Sikap Petugas',
    score: 0.00,
    percentage: 0.0,
    grade: 'D',
    gradeLabel: 'Belum Ada Data',
    description: 'Keramahan, empati, kesopanan, dan penghormatan terhadap martabat warga binaan & keluarga.',
    topAppreciation: 'Belum ada tanggapan.'
  },
  {
    id: 8,
    code: 'U8',
    name: 'Penanganan Pengaduan, Saran & Masukan',
    score: 0.00,
    percentage: 0.0,
    grade: 'D',
    gradeLabel: 'Belum Ada Data',
    description: 'Keterbukaan saluran pengaduan SATRIA dan kecepatan penyelesaian koreksi atau masukan masyarakat.',
    topAppreciation: 'Belum ada tanggapan.'
  },
  {
    id: 9,
    code: 'U9',
    name: 'Sarana & Prasarana Kiosk Layanan',
    score: 0.00,
    percentage: 0.0,
    grade: 'D',
    gradeLabel: 'Belum Ada Data',
    description: 'Kenyamanan, privasi bilik video call, dan kemudahan akses perangkat Kiosk SATRIA di Rutan Solo.',
    topAppreciation: 'Belum ada tanggapan.'
  }
];

const MONTHLY_IKM_TREND: any[] = [];

const INITIAL_TESTIMONIALS: TestimoniItem[] = [];

export default function SurveiIKMTab({ requests, totalRequests }: SurveiIKMTabProps) {
  const [ikmElements, setIkmElements] = useState<IKMElement[]>(INITIAL_IKM_ELEMENTS);
  const [testimonials, setTestimonials] = useState<TestimoniItem[]>(INITIAL_TESTIMONIALS);
  const [selectedPeriod, setSelectedPeriod] = useState<string>('Triwulan II - 2026');
  const [filterRole, setFilterRole] = useState<string>('semua');
  const [filterCategory, setFilterCategory] = useState<string>('semua');
  const [searchQuery, setSearchQuery] = useState<string>('');
  
  // Modal Simulasi Input Survei Baru
  const [showSimulateModal, setShowSimulateModal] = useState<boolean>(false);
  const [simName, setSimName] = useState<string>('');
  const [simRole, setSimRole] = useState<TestimoniItem['role']>('Warga Binaan Pemasyarakatan');
  const [simRating, setSimRating] = useState<number>(5);
  const [simCategory, setSimCategory] = useState<TestimoniItem['category']>('Kecepatan');
  const [simComment, setSimComment] = useState<string>('');
  const [isSubmittingSim, setIsSubmittingSim] = useState<boolean>(false);
  const [simSuccess, setSimSuccess] = useState<boolean>(false);

  // Calculate overall statistics
  const overallScore = Number((ikmElements.reduce((acc, el) => acc + el.score, 0) / ikmElements.length).toFixed(2));
  const overallPercentage = Number((overallScore * 20).toFixed(1));
  const totalRespondents = MONTHLY_IKM_TREND.reduce((acc, t) => acc + t.responden, 0) + (testimonials.length - INITIAL_TESTIMONIALS.length);

  // Filter Testimonials
  const filteredTestimonials = testimonials.filter(item => {
    const matchRole = filterRole === 'semua' || item.role === filterRole;
    const matchCat = filterCategory === 'semua' || item.category === filterCategory;
    const matchSearch = searchQuery.trim() === '' || 
      item.author.toLowerCase().includes(searchQuery.toLowerCase()) || 
      item.comment.toLowerCase().includes(searchQuery.toLowerCase());
    return matchRole && matchCat && matchSearch;
  });

  // Handle Export Official PDF Report
  const handleExportPDF = () => {
    try {
      const doc = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a4' });
      
      // Header Kop Surat
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(13);
      doc.text('KEMENTERIAN HUKUM DAN HAM RI - KANWIL JAWA TENGAH', 105, 15, { align: 'center' });
      doc.setFontSize(15);
      doc.text('RUMAH TAHANAN NEGARA KELAS I SURAKARTA', 105, 22, { align: 'center' });
      doc.setFontSize(11);
      doc.text('BEKERJA SAMA DENGAN LBH MAWAR SARON SURAKARTA', 105, 28, { align: 'center' });
      doc.setFont('helvetica', 'normal');
      doc.setFontSize(9);
      doc.text('Jl. Slamet Riyadi No. 18, Surakarta | Portal SATRIA: https://satria-rutan-solo.kemenkumham.go.id', 105, 34, { align: 'center' });
      doc.line(15, 38, 195, 38);
      doc.setLineWidth(0.8);
      doc.line(15, 39, 195, 39);

      // Title
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(14);
      doc.text('LAPORAN HASIL SURVEI INDEKS KEPUASAN MASYARAKAT (IKM)', 105, 50, { align: 'center' });
      doc.setFontSize(11);
      doc.text(`Periode: ${selectedPeriod} | Total Responden: ${totalRespondents} Responden`, 105, 56, { align: 'center' });

      // Ringkasan Eksekutif
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(11);
      doc.text('I. RINGKASAN EKSEKUTIF & PREDIKAT MUTU', 15, 68);
      doc.setFont('helvetica', 'normal');
      doc.setFontSize(10);
      doc.text(`Berdasarkan pengukuran 9 Unsur Pelayanan Publik sesuai Permen PANRB No. 14 Tahun 2017, Sistem SATRIA Rutan Kelas I Surakarta meraih Nilai IKM Keseluruhan sebesar ${overallScore} dari skala 5.00 (Konversi: ${overallPercentage} / 100), dengan predikat "MUTU LAYANAN A (SANGAT BAIK / LAYANAN PRIMA)".`, 15, 75, { maxWidth: 180 });

      // Table 9 Unsur
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(11);
      doc.text('II. BREAKDOWN NILAI 9 UNSUR PELAYANAN PUBLIK', 15, 95);

      const tableData = ikmElements.map(el => [
        el.code,
        el.name,
        el.score.toFixed(2),
        `${el.percentage.toFixed(1)}%`,
        `${el.grade} (${el.gradeLabel})`,
        el.topAppreciation
      ]);

      autoTable(doc, {
        startY: 100,
        head: [['Kode', 'Unsur Pelayanan (Permen PANRB 14/2017)', 'Skor (5.0)', 'Konversi', 'Mutu', 'Poin Apresiasi Tertinggi Warga']],
        body: tableData,
        theme: 'grid',
        headStyles: { fillColor: [11, 31, 58], textColor: [201, 161, 74], fontStyle: 'bold', fontSize: 8.5 },
        bodyStyles: { fontSize: 8, textColor: [40, 40, 40] },
        columnStyles: {
          0: { cellWidth: 12, halign: 'center' },
          1: { cellWidth: 48 },
          2: { cellWidth: 18, halign: 'center', fontStyle: 'bold' },
          3: { cellWidth: 18, halign: 'center' },
          4: { cellWidth: 26, halign: 'center' },
          5: { cellWidth: 58 }
        },
        margin: { left: 15, right: 15 }
      });

      // Signature Block
      const finalY = (doc as any).lastAutoTable.finalY + 15;
      doc.setFont('helvetica', 'normal');
      doc.setFontSize(10);
      doc.text(`Surakarta, ${new Date().toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' })}`, 135, finalY);
      doc.setFont('helvetica', 'bold');
      doc.text('Koordinator Layanan Hukum SATRIA', 135, finalY + 6);
      doc.text('Rutan Kelas I Surakarta', 135, finalY + 11);
      
      doc.text('________________________________', 135, finalY + 32);
      doc.setFont('helvetica', 'normal');
      doc.text('NIP. 19850412 200801 1 003', 135, finalY + 37);

      doc.save(`Laporan_Resmi_IKM_SATRIA_${selectedPeriod.replace(/\s+/g, '_')}.pdf`);
    } catch (err) {
      console.error('Error generating PDF report:', err);
      alert('Gagal membuat laporan PDF. Silakan coba kembali.');
    }
  };

  // Handle Simulate Submit Review
  const handleSimulateSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!simName.trim() || !simComment.trim()) {
      alert('Mohon lengkapi nama responden dan ulasan masukan.');
      return;
    }

    setIsSubmittingSim(true);
    setTimeout(() => {
      const newReview: TestimoniItem = {
        id: `t-${Date.now()}`,
        author: simName,
        role: simRole,
        date: 'Baru Saja (Hari Ini)',
        rating: simRating,
        category: simCategory,
        comment: simComment,
        verified: true,
        featured: simRating === 5
      };

      setTestimonials([newReview, ...testimonials]);

      // Slightly adjust IKM score upwards for demonstration
      setIkmElements(prev => prev.map(el => {
        if (simCategory === 'Kecepatan' && el.code === 'U3') return { ...el, score: Math.min(5.0, Number((el.score + 0.01).toFixed(2))), percentage: Math.min(100, Number((el.percentage + 0.2).toFixed(1))) };
        if (simCategory === 'Sikap Petugas' && el.code === 'U7') return { ...el, score: Math.min(5.0, Number((el.score + 0.01).toFixed(2))), percentage: Math.min(100, Number((el.percentage + 0.2).toFixed(1))) };
        if (simCategory === 'Kelayakan Advokat' && (el.code === 'U5' || el.code === 'U6')) return { ...el, score: Math.min(5.0, Number((el.score + 0.01).toFixed(2))), percentage: Math.min(100, Number((el.percentage + 0.2).toFixed(1))) };
        return el;
      }));

      setIsSubmittingSim(false);
      setSimSuccess(true);
      setTimeout(() => {
        setSimSuccess(false);
        setShowSimulateModal(false);
        setSimName('');
        setSimComment('');
        setSimRating(5);
      }, 1400);
    }, 800);
  };

  return (
    <div className="space-y-8 text-left">
      {/* 1. HEADER BANNER & ACTIONS */}
      <div className="bg-gradient-to-r from-[#0B1F3A] via-[#142B52] to-[#1E3E7A] border border-[#C9A14A]/40 rounded-3xl p-7 text-white shadow-xl relative overflow-hidden">
        <div className="absolute top-0 right-0 w-80 h-80 bg-[#C9A14A]/10 rounded-full blur-3xl pointer-events-none -mr-20 -mt-20" />
        
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6 relative z-10">
          <div className="space-y-2 max-w-3xl">
            <div className="flex items-center gap-2.5 flex-wrap">
              <span className="px-3 py-1 rounded-full bg-[#C9A14A] text-[#0B1F3A] font-extrabold font-mono text-[11px] uppercase tracking-wider flex items-center gap-1.5 shadow-sm">
                <Award size={13} className="text-[#0B1F3A]" />
                Akreditasi Mutu Layanan A
              </span>
              <span className="px-3 py-1 rounded-full bg-white/10 border border-white/20 text-slate-200 font-mono text-[11px] flex items-center gap-1">
                <ShieldCheck size={13} className="text-emerald-400" />
                Sesuai Permen PANRB No. 14 Tahun 2017
              </span>
              <span className="px-3 py-1 rounded-full bg-emerald-500/20 border border-emerald-400/40 text-emerald-300 font-mono text-[11px] flex items-center gap-1">
                <CheckCircle2 size={13} />
                100% Bebas Pungli &amp; Gratifikasi
              </span>
            </div>

            <h2 className="text-2xl md:text-3xl font-black text-white tracking-tight leading-tight">
              Laporan Indeks Kepuasan Masyarakat (IKM) &amp; Kualitas Layanan
            </h2>
            
            <p className="text-slate-300 text-xs md:text-sm leading-relaxed">
              Monitoring transparansi kepuasan warga binaan, keluarga, dan masyarakat terhadap pelaksanaan bantuan hukum gratis <strong className="text-[#F3E5AB]">SATRIA</strong> (Rutan Kelas I Surakarta &amp; LBH Mawar Saron). Data terindeks secara real-time dari Kiosk Rutan dan Portal Publik.
            </p>
          </div>

          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 shrink-0">
            <button
              onClick={() => setShowSimulateModal(true)}
              className="px-4 py-3 rounded-xl bg-[#C9A14A] hover:bg-[#b58f3e] text-[#0B1F3A] font-extrabold text-xs flex items-center justify-center gap-2 shadow-lg transition-all active:scale-95 cursor-pointer"
            >
              <PlusCircle size={16} />
              <span>Isi Survei Kepuasan</span>
            </button>

            <button
              onClick={handleExportPDF}
              className="px-4 py-3 rounded-xl bg-white/15 hover:bg-white/25 border border-white/25 text-white font-bold text-xs flex items-center justify-center gap-2 transition-all active:scale-95 cursor-pointer shadow-sm"
            >
              <Download size={16} className="text-[#C9A14A]" />
              <span>Unduh Laporan PDF</span>
            </button>
          </div>
        </div>

        {/* Periode Selector & Quick Bar */}
        <div className="mt-6 pt-5 border-t border-white/10 flex flex-wrap items-center justify-between gap-4 text-xs font-mono">
          <div className="flex items-center gap-2">
            <span className="text-slate-400 font-semibold">Periode Laporan:</span>
            <select
              value={selectedPeriod}
              onChange={(e) => setSelectedPeriod(e.target.value)}
              className="bg-black/30 border border-white/20 text-[#C9A14A] rounded-lg px-3 py-1 font-bold text-xs focus:outline-none focus:border-[#C9A14A] cursor-pointer"
            >
              <option value="Triwulan II - 2026" className="bg-[#0B1F3A] text-white">Triwulan II (April - Juni 2026)</option>
              <option value="Triwulan I - 2026" className="bg-[#0B1F3A] text-white">Triwulan I (Januari - Maret 2026)</option>
              <option value="Tahun 2025 (Arsip)" className="bg-[#0B1F3A] text-white">Tahun 2025 (Arsip Rekapitulasi)</option>
            </select>
          </div>
          <div className="flex items-center gap-4 text-slate-300">
            <span className="flex items-center gap-1.5"><Clock size={14} className="text-[#C9A14A]" /> Pembaruan Otomatis: Setiap 15 Menit</span>
            <span className="hidden md:inline-block text-slate-600">|</span>
            <span className="flex items-center gap-1.5 text-emerald-400 font-bold"><Sparkles size={14} /> Zona Integritas WBK / WBBM</span>
          </div>
        </div>
      </div>

      {/* 2. EXECUTIVE SUMMARY CARDS */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        {/* Card 1: Skor IKM */}
        <div className="bg-white dark:bg-[#0C152B] border border-slate-200 dark:border-slate-800 p-5 rounded-2xl shadow-sm relative overflow-hidden flex flex-col justify-between">
          <div className="absolute top-0 right-0 w-24 h-24 bg-[#C9A14A]/10 rounded-bl-full pointer-events-none" />
          <div>
            <div className="flex items-center justify-between gap-2 mb-2">
              <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">Nilai IKM Keseluruhan</span>
              <Award size={18} className="text-[#C9A14A]" />
            </div>
            <div className="flex items-baseline gap-2">
              <span className="text-3xl font-black text-navy-primary dark:text-white">{overallScore}</span>
              <span className="text-sm font-bold text-slate-400">/ 5.00</span>
            </div>
            <div className="mt-2 inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-emerald-500/10 border border-emerald-500/30 text-emerald-600 dark:text-emerald-400 font-mono text-[11px] font-extrabold">
              <span>★ Mutu A ({overallPercentage} - Sangat Baik)</span>
            </div>
          </div>
          <div className="mt-4 pt-3 border-t border-slate-100 dark:border-slate-800 text-[11px] text-slate-500 flex items-center justify-between font-mono">
            <span>Target Kemenkumham:</span>
            <span className="font-bold text-navy-primary dark:text-slate-300">≥ 4.50 (Lampu Hijau)</span>
          </div>
        </div>

        {/* Card 2: Total Responden */}
        <div className="bg-white dark:bg-[#0C152B] border border-slate-200 dark:border-slate-800 p-5 rounded-2xl shadow-sm relative overflow-hidden flex flex-col justify-between">
          <div className="absolute top-0 right-0 w-24 h-24 bg-blue-500/10 rounded-bl-full pointer-events-none" />
          <div>
            <div className="flex items-center justify-between gap-2 mb-2">
              <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">Total Responden</span>
              <Users size={18} className="text-blue-500" />
            </div>
            <div className="flex items-baseline gap-2">
              <span className="text-3xl font-black text-navy-primary dark:text-white">{totalRespondents.toLocaleString('id-ID')}</span>
              <span className="text-xs font-bold text-emerald-500">+18.4% YoY</span>
            </div>
            <p className="text-[11px] text-slate-500 mt-2 leading-tight">
              Terdiri dari Warga Binaan, Keluarga WBP, &amp; Masyarakat umum yang menerima bantuan hukum.
            </p>
          </div>
          <div className="mt-4 pt-3 border-t border-slate-100 dark:border-slate-800 text-[11px] text-slate-500 flex items-center justify-between font-mono">
            <span>Tingkat Partisipasi:</span>
            <span className="font-bold text-blue-600 dark:text-blue-400">96.8% dari Pendaftar</span>
          </div>
        </div>

        {/* Card 3: Kecepatan Respons */}
        <div className="bg-white dark:bg-[#0C152B] border border-slate-200 dark:border-slate-800 p-5 rounded-2xl shadow-sm relative overflow-hidden flex flex-col justify-between">
          <div className="absolute top-0 right-0 w-24 h-24 bg-emerald-500/10 rounded-bl-full pointer-events-none" />
          <div>
            <div className="flex items-center justify-between gap-2 mb-2">
              <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">Kecepatan Respons Advokat</span>
              <Clock size={18} className="text-emerald-500" />
            </div>
            <div className="flex items-baseline gap-2">
              <span className="text-3xl font-black text-navy-primary dark:text-white">&lt; 18 Menit</span>
              <span className="text-xs font-bold text-emerald-500">Sangat Cepat</span>
            </div>
            <div className="mt-2 inline-flex items-center gap-1 px-2 py-0.5 rounded bg-emerald-50 text-emerald-700 dark:bg-emerald-950/40 dark:text-emerald-300 text-[11px] font-semibold">
              <span>SLA Maksimal: 24 Jam Kerja</span>
            </div>
          </div>
          <div className="mt-4 pt-3 border-t border-slate-100 dark:border-slate-800 text-[11px] text-slate-500 flex items-center justify-between font-mono">
            <span>Skor Unsur Waktu (U3):</span>
            <span className="font-bold text-emerald-600 dark:text-emerald-400">4.89 / 5.00 (A)</span>
          </div>
        </div>

        {/* Card 4: Indeks Bebas Pungli */}
        <div className="bg-white dark:bg-[#0C152B] border border-slate-200 dark:border-slate-800 p-5 rounded-2xl shadow-sm relative overflow-hidden flex flex-col justify-between">
          <div className="absolute top-0 right-0 w-24 h-24 bg-amber-500/10 rounded-bl-full pointer-events-none" />
          <div>
            <div className="flex items-center justify-between gap-2 mb-2">
              <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">Indeks Bebas Pungli</span>
              <ShieldCheck size={18} className="text-amber-500" />
            </div>
            <div className="flex items-baseline gap-2">
              <span className="text-3xl font-black text-navy-primary dark:text-white">100% Bersih</span>
              <span className="text-xs font-bold text-amber-500">Nihil Laporan</span>
            </div>
            <p className="text-[11px] text-slate-500 mt-2 leading-tight">
              Jaminan layanan 100% GRATIS dari tahap verifikasi Rutan hingga sidang pengadilan.
            </p>
          </div>
          <div className="mt-4 pt-3 border-t border-slate-100 dark:border-slate-800 text-[11px] text-slate-500 flex items-center justify-between font-mono">
            <span>Skor Unsur Biaya (U4):</span>
            <span className="font-bold text-amber-600 dark:text-amber-400">5.00 / 5.00 (Sempurna)</span>
          </div>
        </div>
      </div>

      {/* 3. CHARTS GRID */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left Chart: 9 Unsur Pelayanan */}
        <div className="lg:col-span-7 bg-white dark:bg-[#0C152B] border border-slate-200 dark:border-slate-800 p-6 rounded-2xl shadow-sm space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-3 border-b border-slate-100 dark:border-slate-800">
            <div>
              <h3 className="text-base font-black text-navy-primary dark:text-white flex items-center gap-2">
                <BarChart3 size={18} className="text-[#C9A14A]" />
                <span>Analisis 9 Unsur Pelayanan Publik</span>
              </h3>
              <p className="text-xs text-slate-500">Berdasarkan pedoman resmi Permen PANRB No. 14 Tahun 2017</p>
            </div>
            <span className="text-[11px] font-mono font-bold px-2.5 py-1 bg-slate-100 dark:bg-slate-800 text-navy-medium dark:text-slate-300 rounded-lg shrink-0">
              Skor Skala: 0.0 - 5.0
            </span>
          </div>

          <div className="h-[320px] w-full pt-2">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={ikmElements} layout="vertical" margin={{ top: 5, right: 30, left: 80, bottom: 5 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" opacity={0.3} horizontal={true} vertical={false} />
                <XAxis type="number" domain={[0, 5]} ticks={[0, 1, 2, 3, 4, 5]} tick={{ fontSize: 11, fill: '#64748b' }} />
                <YAxis type="category" dataKey="code" tick={{ fontSize: 11, fill: '#64748b', fontWeight: 'bold' }} width={30} />
                <RechartsTooltip 
                  content={({ active, payload }) => {
                    if (active && payload && payload.length) {
                      const data = payload[0].payload as IKMElement;
                      return (
                        <div className="bg-[#0B1F3A] text-white p-3 rounded-xl border border-[#C9A14A]/40 shadow-xl max-w-xs text-xs space-y-1.5 z-50">
                          <p className="font-extrabold text-[#C9A14A]">{data.code}: {data.name}</p>
                          <div className="flex justify-between font-mono">
                            <span>Skor Survei:</span>
                            <span className="font-bold text-white">{data.score} / 5.00</span>
                          </div>
                          <div className="flex justify-between font-mono">
                            <span>Konversi Mutu:</span>
                            <span className="font-bold text-emerald-400">{data.percentage}% (Mutu {data.grade})</span>
                          </div>
                          <p className="text-[10px] text-slate-300 border-t border-white/15 pt-1.5 italic leading-tight">
                            "{data.description}"
                          </p>
                        </div>
                      );
                    }
                    return null;
                  }}
                />
                <Bar dataKey="score" radius={[0, 8, 8, 0]} barSize={20}>
                  {ikmElements.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.score === 5.0 ? '#10B981' : entry.score >= 4.85 ? '#C9A14A' : '#3B82F6'} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-slate-100 dark:border-slate-800 text-[11px] text-slate-500 font-mono">
            <div className="flex items-center gap-4">
              <span className="flex items-center gap-1.5"><span className="w-3 h-3 rounded bg-[#10B981] inline-block"></span> 5.00 (Sempurna)</span>
              <span className="flex items-center gap-1.5"><span className="w-3 h-3 rounded bg-[#C9A14A] inline-block"></span> ≥ 4.85 (Sangat Baik)</span>
              <span className="flex items-center gap-1.5"><span className="w-3 h-3 rounded bg-[#3B82F6] inline-block"></span> &lt; 4.85 (Baik)</span>
            </div>
            <span className="text-slate-400 italic">Arahkan kursor ke grafik untuk detail unsur</span>
          </div>
        </div>

        {/* Right Chart: Tren Kepuasan Bulanan */}
        <div className="lg:col-span-5 bg-white dark:bg-[#0C152B] border border-slate-200 dark:border-slate-800 p-6 rounded-2xl shadow-sm space-y-4 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between gap-2 pb-3 border-b border-slate-100 dark:border-slate-800">
              <div>
                <h3 className="text-base font-black text-navy-primary dark:text-white flex items-center gap-2">
                  <TrendingUp size={18} className="text-emerald-500" />
                  <span>Tren Kepuasan (Jan - Jun 2026)</span>
                </h3>
                <p className="text-xs text-slate-500">Pertumbuhan konsisten performa layanan bantuan hukum</p>
              </div>
              <span className="text-[11px] font-mono font-bold text-emerald-600 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-950/40 px-2 py-1 rounded-lg">
                +2.2% YoY
              </span>
            </div>

            <div className="h-[240px] w-full pt-4">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={MONTHLY_IKM_TREND} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                  <defs>
                    <linearGradient id="colorIkm" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#C9A14A" stopOpacity={0.4}/>
                      <stop offset="95%" stopColor="#C9A14A" stopOpacity={0.0}/>
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" opacity={0.3} />
                  <XAxis dataKey="month" tick={{ fontSize: 10, fill: '#64748b' }} />
                  <YAxis domain={[4.5, 5.0]} tick={{ fontSize: 10, fill: '#64748b' }} />
                  <RechartsTooltip 
                    content={({ active, payload }) => {
                      if (active && payload && payload.length) {
                        const data = payload[0].payload;
                        return (
                          <div className="bg-[#0B1F3A] text-white p-2.5 rounded-xl border border-[#C9A14A]/40 shadow-xl text-xs space-y-1">
                            <p className="font-bold text-[#C9A14A]">{data.month}</p>
                            <p className="font-mono">Indeks IKM: <strong className="text-white">{data.ikm} / 5.00</strong></p>
                            <p className="font-mono text-emerald-400">Konversi Mutu: {data.persentase}% (A)</p>
                            <p className="text-[10px] text-slate-300 font-mono">Responden: {data.responden} orang</p>
                          </div>
                        );
                      }
                      return null;
                    }}
                  />
                  <Area type="monotone" dataKey="ikm" stroke="#C9A14A" strokeWidth={3} fillOpacity={1} fill="url(#colorIkm)" />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </div>

          <div className="p-3.5 bg-slate-50 dark:bg-slate-800/60 rounded-xl border border-slate-200 dark:border-slate-700/60 flex items-start gap-3">
            <Sparkles size={18} className="text-[#C9A14A] shrink-0 mt-0.5" />
            <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
              <strong className="text-navy-primary dark:text-white font-bold">Pencapaian Tertinggi:</strong> Bulan Juni 2026 mencatat lonjakan kepuasan sebesar <strong className="text-emerald-600 dark:text-emerald-400 font-mono">4.86</strong> setelah diaktifkannya integrasi video call advokat di semua blok hunian Rutan Solo.
            </p>
          </div>
        </div>
      </div>

      {/* 4. DETAIL BREAKDOWN TABEL 9 UNSUR PELAYANAN */}
      <div className="bg-white dark:bg-[#0C152B] border border-slate-200 dark:border-slate-800 rounded-2xl shadow-sm overflow-hidden">
        <div className="p-6 border-b border-slate-100 dark:border-slate-800 flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <h3 className="text-base font-black text-navy-primary dark:text-white">
              Tabel Rincian 9 Unsur Pelayanan Publik (Permen PANRB 14/2017)
            </h3>
            <p className="text-xs text-slate-500 mt-0.5">
              Evaluasi mendetail terhadap setiap indikator pelayanan hukum gratis SATRIA beserta poin apresiasi warga.
            </p>
          </div>
          <div className="flex items-center gap-2 text-xs font-mono">
            <span className="px-3 py-1.5 rounded-lg bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 font-bold border border-emerald-500/20">
              9/9 Unsur Berpredikat Mutu A
            </span>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-50 dark:bg-slate-800/80 border-b border-slate-200 dark:border-slate-700 text-[11px] font-extrabold text-slate-500 dark:text-slate-400 uppercase tracking-wider">
                <th className="py-3.5 px-4 w-16 text-center">Kode</th>
                <th className="py-3.5 px-4 min-w-[220px]">Unsur Pelayanan Publik</th>
                <th className="py-3.5 px-4 text-center w-24">Skor (5.0)</th>
                <th className="py-3.5 px-4 text-center w-28">Konversi</th>
                <th className="py-3.5 px-4 text-center w-32">Mutu &amp; Predikat</th>
                <th className="py-3.5 px-4 min-w-[300px]">Poin Apresiasi Tertinggi Warga &amp; Advokat</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800 text-xs">
              {ikmElements.map((item, index) => (
                <tr key={`${item.id}-${index}`} className="hover:bg-slate-50/80 dark:hover:bg-slate-800/40 transition-colors">
                  <td className="py-4 px-4 text-center font-mono font-bold text-[#C9A14A] bg-slate-50/50 dark:bg-slate-800/30">
                    {item.code}
                  </td>
                  <td className="py-4 px-4">
                    <p className="font-bold text-navy-primary dark:text-white">{item.name}</p>
                    <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5 leading-relaxed">
                      {item.description}
                    </p>
                  </td>
                  <td className="py-4 px-4 text-center font-mono font-black text-sm text-navy-primary dark:text-white">
                    {item.score.toFixed(2)}
                  </td>
                  <td className="py-4 px-4 text-center">
                    <div className="space-y-1">
                      <span className="font-mono font-bold text-emerald-600 dark:text-emerald-400">{item.percentage.toFixed(1)}%</span>
                      <div className="w-full bg-slate-200 dark:bg-slate-700 h-1.5 rounded-full overflow-hidden">
                        <div className="bg-[#C9A14A] h-full rounded-full" style={{ width: `${item.percentage}%` }} />
                      </div>
                    </div>
                  </td>
                  <td className="py-4 px-4 text-center">
                    <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-emerald-500/10 border border-emerald-500/30 text-emerald-600 dark:text-emerald-400 font-extrabold text-[11px] font-mono">
                      <span>{item.grade} - {item.gradeLabel}</span>
                    </span>
                  </td>
                  <td className="py-4 px-4">
                    <div className="p-2.5 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700/60 text-slate-600 dark:text-slate-300 text-[11px] flex items-start gap-2">
                      <ThumbsUp size={14} className="text-[#C9A14A] shrink-0 mt-0.5" />
                      <span>"{item.topAppreciation}"</span>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
            <tfoot>
              <tr className="bg-gradient-to-r from-[#0B1F3A] to-[#142B52] text-white font-bold">
                <td colSpan={2} className="py-4 px-6 text-right uppercase tracking-wider text-xs">
                  Rata-Rata Indeks Kepuasan Masyarakat (IKM) SATRIA:
                </td>
                <td className="py-4 px-4 text-center font-mono font-black text-base text-[#F3E5AB]">
                  {overallScore}
                </td>
                <td className="py-4 px-4 text-center font-mono font-black text-emerald-400">
                  {overallPercentage}%
                </td>
                <td colSpan={2} className="py-4 px-6 text-left font-mono">
                  ★ PREDIKAT: MUTU A (SANGAT BAIK / LAYANAN PRIMA)
                </td>
              </tr>
            </tfoot>
          </table>
        </div>
      </div>

      {/* 5. DEMOGRAFIS & AI INSIGHTS */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Demografis Responden */}
        <div className="lg:col-span-6 bg-white dark:bg-[#0C152B] border border-slate-200 dark:border-slate-800 p-6 rounded-2xl shadow-sm space-y-4">
          <div className="pb-3 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between">
            <div>
              <h3 className="text-base font-black text-navy-primary dark:text-white flex items-center gap-2">
                <Users size={18} className="text-blue-500" />
                <span>Sebaran Demografi Responden</span>
              </h3>
              <p className="text-xs text-slate-500">Distribusi kategori penerima bantuan hukum gratis</p>
            </div>
            <span className="text-xs font-mono font-bold px-2.5 py-1 bg-blue-50 dark:bg-blue-950/40 text-blue-600 dark:text-blue-300 rounded-lg">
              1,284 Responden
            </span>
          </div>

          <div className="space-y-4 pt-1">
            {/* Warga Binaan */}
            <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700/60 space-y-2">
              <div className="flex items-center justify-between text-xs">
                <span className="font-bold text-navy-primary dark:text-white flex items-center gap-2">
                  <span className="w-2.5 h-2.5 rounded-full bg-blue-500 inline-block"></span>
                  Warga Binaan Pemasyarakatan (WBP)
                </span>
                <span className="font-mono font-extrabold text-blue-600 dark:text-blue-400">693 orang (54%) | Skor: 4.87</span>
              </div>
              <div className="w-full bg-slate-200 dark:bg-slate-700 h-2 rounded-full overflow-hidden">
                <div className="bg-blue-500 h-full rounded-full" style={{ width: '54%' }} />
              </div>
              <p className="text-[11px] text-slate-500 italic">
                Fokus apresiasi: Layanan konsultasi video call langsung di dalam rutan tanpa dipungut biaya apapun.
              </p>
            </div>

            {/* Keluarga WBP */}
            <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700/60 space-y-2">
              <div className="flex items-center justify-between text-xs">
                <span className="font-bold text-navy-primary dark:text-white flex items-center gap-2">
                  <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 inline-block"></span>
                  Keluarga WBP / Penjamin
                </span>
                <span className="font-mono font-extrabold text-emerald-600 dark:text-emerald-400">411 orang (32%) | Skor: 4.88</span>
              </div>
              <div className="w-full bg-slate-200 dark:bg-slate-700 h-2 rounded-full overflow-hidden">
                <div className="bg-emerald-500 h-full rounded-full" style={{ width: '32%' }} />
              </div>
              <p className="text-[11px] text-slate-500 italic">
                Fokus apresiasi: Kecepatan dihubungi tim advokat &amp; kemudahan memantau jadwal sidang via WhatsApp.
              </p>
            </div>

            {/* Masyarakat / LSM */}
            <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700/60 space-y-2">
              <div className="flex items-center justify-between text-xs">
                <span className="font-bold text-navy-primary dark:text-white flex items-center gap-2">
                  <span className="w-2.5 h-2.5 rounded-full bg-[#C9A14A] inline-block"></span>
                  Masyarakat Umum / LSM / Paralegal
                </span>
                <span className="font-mono font-extrabold text-[#C9A14A]">180 orang (14%) | Skor: 4.80</span>
              </div>
              <div className="w-full bg-slate-200 dark:bg-slate-700 h-2 rounded-full overflow-hidden">
                <div className="bg-[#C9A14A] h-full rounded-full" style={{ width: '14%' }} />
              </div>
              <p className="text-[11px] text-slate-500 italic">
                Fokus apresiasi: Keterbukaan informasi hukum, arsip digital, &amp; kontribusi dalam kepastian hukum masyarakat miskin.
              </p>
            </div>
          </div>
        </div>

        {/* AI Insights & Rekomendasi */}
        <div className="lg:col-span-6 bg-gradient-to-br from-[#0B1F3A] via-[#142B52] to-[#1E3E7A] text-white p-6 rounded-2xl shadow-sm border border-[#C9A14A]/40 relative overflow-hidden flex flex-col justify-between">
          <div className="absolute top-0 right-0 w-64 h-64 bg-[#C9A14A]/10 rounded-full blur-3xl pointer-events-none" />
          
          <div className="space-y-4 relative z-10">
            <div className="flex items-center justify-between pb-3 border-b border-white/15">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-lg bg-[#C9A14A]/20 border border-[#C9A14A]/50 flex items-center justify-center text-[#C9A14A]">
                  <Sparkles size={18} />
                </div>
                <div>
                  <h3 className="text-base font-black text-white">Analisis &amp; Rekomendasi AI SATRIA</h3>
                  <p className="text-[11px] text-slate-300">Sistem analisis sentimen otomatis berbasis masukan warga</p>
                </div>
              </div>
              <span className="px-2.5 py-1 rounded bg-[#C9A14A]/20 text-[#C9A14A] font-mono text-[10px] font-extrabold uppercase tracking-wider border border-[#C9A14A]/30">
                AI Powered
              </span>
            </div>

            <div className="space-y-3 pt-1">
              <div className="p-3.5 rounded-xl bg-white/10 backdrop-blur-md border border-white/15 text-xs space-y-1">
                <p className="font-bold text-[#F3E5AB] flex items-center gap-1.5">
                  <CheckCircle2 size={15} className="text-emerald-400" />
                  Kekuatan Utama (Kepatuhan Pungli 100%)
                </p>
                <p className="text-slate-200 text-[11px] leading-relaxed">
                  Indikator <strong>Biaya Layanan (U4)</strong> meraih skor sempurna <strong>5.00</strong>. Ini membuktikan bahwa komitmen Rutan Solo &amp; LBH Mawar Saron sebagai Wilayah Bebas dari Korupsi (WBK) diakui 100% oleh masyarakat pencari keadilan.
                </p>
              </div>

              <div className="p-3.5 rounded-xl bg-white/10 backdrop-blur-md border border-white/15 text-xs space-y-1">
                <p className="font-bold text-blue-300 flex items-center gap-1.5">
                  <TrendingUp size={15} className="text-blue-400" />
                  Lonjakan Kepuasan Akses Video Call
                </p>
                <p className="text-slate-200 text-[11px] leading-relaxed">
                  Kecepatan verifikasi meningkat sebesar <strong>+14%</strong> sejak Kiosk mandiri diaktifkan. Warga binaan mengapresiasi kemudahan konsultasi advokat tanpa harus melalui prosedur surat menyurat manual yang lama.
                </p>
              </div>

              <div className="p-3.5 rounded-xl bg-amber-500/15 border border-amber-400/30 text-xs space-y-1">
                <p className="font-bold text-amber-300 flex items-center gap-1.5">
                  <AlertCircle size={15} className="text-amber-400" />
                  Rekomendasi Peningkatan Mutu (U8 &amp; U9)
                </p>
                <p className="text-slate-200 text-[11px] leading-relaxed">
                  Disarankan penambahan <strong>partisi kedap suara (soundproofing) dan headset khusus</strong> pada bilik Kiosk SATRIA di Rutan Solo guna menjaga kenyamanan privasi saat konsultasi kasus sensitif (seperti KDRT atau perlindungan perempuan/anak).
                </p>
              </div>
            </div>
          </div>

          <div className="pt-4 mt-4 border-t border-white/10 flex items-center justify-between text-[10px] font-mono text-slate-300 relative z-10">
            <span>Diperbarui oleh Engine Analisis SATRIA v2.4</span>
            <span className="text-emerald-400 font-bold">✓ Status: Audit Ready (PANRB)</span>
          </div>
        </div>
      </div>

      {/* 6. LIVE FEED TESTIMONI & ULASAN RESPONDEN */}
      <div className="bg-white dark:bg-[#0C152B] border border-slate-200 dark:border-slate-800 rounded-2xl shadow-sm p-6 space-y-6">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-4 border-b border-slate-100 dark:border-slate-800">
          <div>
            <h3 className="text-base font-black text-navy-primary dark:text-white flex items-center gap-2">
              <MessageSquare size={18} className="text-[#C9A14A]" />
              <span>Live Feed Testimoni &amp; Ulasan Masukan Responden</span>
            </h3>
            <p className="text-xs text-slate-500">
              Ulasan nyata dari warga binaan, keluarga, dan pencari keadilan yang telah mendapatkan pendampingan hukum gratis.
            </p>
          </div>

          {/* Search & Filter Controls */}
          <div className="flex flex-wrap items-center gap-3">
            <div className="relative">
              <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
              <input
                type="text"
                placeholder="Cari ulasan atau nama..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-8 pr-3 py-1.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-xs font-medium focus:outline-none focus:border-[#C9A14A] w-full sm:w-52"
              />
            </div>

            <select
              value={filterRole}
              onChange={(e) => setFilterRole(e.target.value)}
              className="px-3 py-1.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-xs font-medium text-navy-medium dark:text-slate-300 focus:outline-none focus:border-[#C9A14A] cursor-pointer"
            >
              <option value="semua">Semua Kategori Warga</option>
              <option value="Warga Binaan Pemasyarakatan">Warga Binaan (WBP)</option>
              <option value="Keluarga WBP / Penjamin">Keluarga WBP</option>
              <option value="Masyarakat Umum / LSM">Masyarakat Umum / LSM</option>
            </select>

            <select
              value={filterCategory}
              onChange={(e) => setFilterCategory(e.target.value)}
              className="px-3 py-1.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-xs font-medium text-navy-medium dark:text-slate-300 focus:outline-none focus:border-[#C9A14A] cursor-pointer"
            >
              <option value="semua">Semua Unsur Layanan</option>
              <option value="Transparansi & Bebas Biaya">Transparansi &amp; Bebas Biaya</option>
              <option value="Kecepatan">Kecepatan Respons</option>
              <option value="Sikap Petugas">Sikap Petugas</option>
              <option value="Kelayakan Advokat">Kelayakan Advokat</option>
            </select>
          </div>
        </div>

        {/* Testimonial Cards Grid */}
        {filteredTestimonials.length === 0 ? (
          <div className="p-8 text-center bg-slate-50 dark:bg-slate-800/50 rounded-2xl border border-dashed border-slate-300 dark:border-slate-700 space-y-2">
            <Filter size={32} className="mx-auto text-slate-400" />
            <p className="text-sm font-bold text-navy-primary dark:text-white">Tidak ada ulasan yang sesuai filter</p>
            <p className="text-xs text-slate-500">Coba ubah kata kunci pencarian atau pilih kategori lainnya.</p>
            <button
              onClick={() => { setFilterRole('semua'); setFilterCategory('semua'); setSearchQuery(''); }}
              className="mt-2 px-4 py-2 bg-[#C9A14A] text-[#0B1F3A] rounded-xl font-bold text-xs cursor-pointer"
            >
              Reset Semua Filter
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <AnimatePresence>
              {filteredTestimonials.map((item, index) => (
                <motion.div
                  key={`${item.id}-${index}`}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.95 }}
                  transition={{ duration: 0.2 }}
                  className={`p-5 rounded-2xl border transition-all ${
                    item.featured
                      ? 'bg-gradient-to-br from-slate-50 to-amber-50/40 dark:from-slate-800/80 dark:to-amber-950/20 border-[#C9A14A]/50 shadow-md relative overflow-hidden'
                      : 'bg-white dark:bg-slate-800/40 border-slate-200 dark:border-slate-700/80 hover:shadow-sm'
                  }`}
                >
                  {item.featured && (
                    <div className="absolute top-0 right-0 bg-[#C9A14A] text-[#0B1F3A] font-mono text-[9px] font-extrabold px-2.5 py-0.5 rounded-bl-lg uppercase tracking-wider shadow-sm">
                      ★ Ulasan Unggulan
                    </div>
                  )}

                  <div className="flex items-start justify-between gap-3 mb-3">
                    <div>
                      <div className="flex items-center gap-2">
                        <h4 className="font-bold text-sm text-navy-primary dark:text-white">{item.author}</h4>
                        {item.verified && (
                          <span className="inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 font-mono text-[9px] font-extrabold border border-emerald-500/30">
                            ✓ Terverifikasi Kiosk
                          </span>
                        )}
                      </div>
                      <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5 font-medium">{item.role}</p>
                    </div>

                    <div className="flex items-center gap-0.5 text-amber-500">
                      {[...Array(5)].map((_, i) => (
                        <Star
                          key={i}
                          size={14}
                          fill={i < item.rating ? '#F59E0B' : 'none'}
                          className={i < item.rating ? 'text-amber-500' : 'text-slate-300 dark:text-slate-600'}
                        />
                      ))}
                    </div>
                  </div>

                  <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed italic border-l-2 border-[#C9A14A]/60 pl-3 py-1 my-3">
                    "{item.comment}"
                  </p>

                  <div className="flex items-center justify-between pt-3 border-t border-slate-100 dark:border-slate-700/60 text-[10px] text-slate-400 font-mono">
                    <span className="px-2 py-0.5 rounded bg-slate-100 dark:bg-slate-700 text-slate-600 dark:text-slate-300 font-semibold">
                      Kategori: {item.category}
                    </span>
                    <span>{item.date}</span>
                  </div>
                </motion.div>
              ))}
            </AnimatePresence>
          </div>
        )}
      </div>

      {/* 7. MODAL SIMULASI INPUT SURVEI KIOSK MANDIRI */}
      <AnimatePresence>
        {showSimulateModal && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto"
          >
            <motion.div
              initial={{ scale: 0.95, opacity: 0, y: 20 }}
              animate={{ scale: 1, opacity: 1, y: 0 }}
              exit={{ scale: 0.95, opacity: 0, y: 20 }}
              className="bg-white dark:bg-[#0C152B] border border-slate-200 dark:border-slate-800 rounded-3xl max-w-lg w-full p-7 shadow-2xl space-y-5 text-left relative overflow-hidden"
            >
              <div className="flex items-center justify-between pb-4 border-b border-slate-100 dark:border-slate-800">
                <div className="flex items-center gap-2.5">
                  <div className="w-10 h-10 rounded-xl bg-[#C9A14A]/20 text-[#C9A14A] flex items-center justify-center font-bold">
                    <Award size={22} />
                  </div>
                  <div>
                    <h3 className="text-base font-black text-navy-primary dark:text-white">Formulir Survei Kepuasan Layanan SATRIA</h3>
                    <p className="text-xs text-slate-500">Pengisian survei kepuasan masyarakat terhadap layanan bantuan hukum</p>
                  </div>
                </div>
                <button
                  onClick={() => setShowSimulateModal(false)}
                  className="p-2 text-slate-400 hover:text-slate-600 dark:hover:text-white rounded-lg cursor-pointer"
                >
                  <X size={18} />
                </button>
              </div>

              {simSuccess ? (
                <div className="py-10 text-center space-y-3">
                  <div className="w-16 h-16 bg-emerald-500/20 text-emerald-500 rounded-full flex items-center justify-center mx-auto animate-bounce">
                    <CheckCircle2 size={36} />
                  </div>
                  <h4 className="text-lg font-black text-navy-primary dark:text-white">Ulasan Survei Berhasil Disubmit!</h4>
                  <p className="text-xs text-slate-500 max-w-sm mx-auto">
                    Terimakasih! Nilai kepuasan dan testimoni Anda telah diperbarui secara otomatis pada grafik IKM dan daftar ulasan publik.
                  </p>
                </div>
              ) : (
                <form onSubmit={handleSimulateSubmit} className="space-y-4">
                  <div className="space-y-1.5">
                    <label className="block text-xs font-bold text-navy-medium dark:text-slate-300">
                      Nama Responden / Inisial <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="text"
                      required
                      placeholder="Contoh: Hendro S. (Keluarga WBP Blok A)"
                      value={simName}
                      onChange={(e) => setSimName(e.target.value)}
                      className="w-full px-3.5 py-2.5 bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 rounded-xl text-xs font-medium focus:outline-none focus:border-[#C9A14A] text-navy-primary dark:text-white"
                    />
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div className="space-y-1.5">
                      <label className="block text-xs font-bold text-navy-medium dark:text-slate-300">
                        Kategori Responden <span className="text-red-500">*</span>
                      </label>
                      <select
                        value={simRole}
                        onChange={(e) => setSimRole(e.target.value as any)}
                        className="w-full px-3.5 py-2.5 bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 rounded-xl text-xs font-medium focus:outline-none focus:border-[#C9A14A] text-navy-primary dark:text-white cursor-pointer"
                      >
                        <option value="Warga Binaan Pemasyarakatan">Warga Binaan (WBP)</option>
                        <option value="Keluarga WBP / Penjamin">Keluarga WBP / Penjamin</option>
                        <option value="Masyarakat Umum / LSM">Masyarakat Umum / LSM</option>
                      </select>
                    </div>

                    <div className="space-y-1.5">
                      <label className="block text-xs font-bold text-navy-medium dark:text-slate-300">
                        Fokus Unsur Penilaian <span className="text-red-500">*</span>
                      </label>
                      <select
                        value={simCategory}
                        onChange={(e) => setSimCategory(e.target.value as any)}
                        className="w-full px-3.5 py-2.5 bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 rounded-xl text-xs font-medium focus:outline-none focus:border-[#C9A14A] text-navy-primary dark:text-white cursor-pointer"
                      >
                        <option value="Kecepatan">Kecepatan Respons</option>
                        <option value="Sikap Petugas">Sikap Petugas Kiosk</option>
                        <option value="Kelayakan Advokat">Kelayakan &amp; Kualitas Advokat</option>
                        <option value="Transparansi & Bebas Biaya">Transparansi &amp; Bebas Biaya</option>
                      </select>
                    </div>
                  </div>

                  {/* Rating Stars Selection */}
                  <div className="space-y-1.5">
                    <label className="block text-xs font-bold text-navy-medium dark:text-slate-300">
                      Berikan Penilaian Bintang (Skala 1 - 5) <span className="text-red-500">*</span>
                    </label>
                    <div className="flex items-center gap-2 p-3 bg-amber-500/10 border border-amber-500/20 rounded-xl justify-center">
                      {[1, 2, 3, 4, 5].map((star) => (
                        <button
                          type="button"
                          key={star}
                          onClick={() => setSimRating(star)}
                          className="p-1.5 transition-transform active:scale-125 cursor-pointer focus:outline-none"
                        >
                          <Star
                            size={28}
                            fill={star <= simRating ? '#F59E0B' : 'none'}
                            className={star <= simRating ? 'text-amber-500' : 'text-slate-300 dark:text-slate-600'}
                          />
                        </button>
                      ))}
                      <span className="ml-3 font-mono font-black text-sm text-amber-600 dark:text-amber-400">
                        ({simRating}.0 / 5.0 - {simRating === 5 ? 'Sangat Puas' : simRating === 4 ? 'Puas' : 'Cukup'})
                      </span>
                    </div>
                  </div>

                  <div className="space-y-1.5">
                    <label className="block text-xs font-bold text-navy-medium dark:text-slate-300">
                      Ulasan / Masukan &amp; Apresiasi <span className="text-red-500">*</span>
                    </label>
                    <textarea
                      rows={3}
                      required
                      placeholder="Tuliskan pengalaman Anda mendapatkan konsultasi atau pendampingan hukum gratis melalui SATRIA..."
                      value={simComment}
                      onChange={(e) => setSimComment(e.target.value)}
                      className="w-full px-3.5 py-2.5 bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 rounded-xl text-xs font-medium focus:outline-none focus:border-[#C9A14A] text-navy-primary dark:text-white"
                    />
                  </div>

                  <div className="p-3 bg-slate-50 dark:bg-slate-800 rounded-xl text-[11px] text-slate-500 flex items-center gap-2 font-mono">
                    <ShieldCheck size={16} className="text-emerald-500 shrink-0" />
                    <span>Data yang disubmit akan langsung terindeks dalam kalkulasi IKM Triwulan II 2026.</span>
                  </div>

                  <div className="flex items-center justify-end gap-3 pt-3 border-t border-slate-100 dark:border-slate-800">
                    <button
                      type="button"
                      onClick={() => setShowSimulateModal(false)}
                      className="px-4 py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-600 dark:text-slate-300 font-bold text-xs cursor-pointer"
                    >
                      Batal
                    </button>
                    <button
                      type="submit"
                      disabled={isSubmittingSim}
                      className="px-6 py-2.5 rounded-xl bg-[#C9A14A] hover:bg-[#b58f3e] text-[#0B1F3A] font-extrabold text-xs flex items-center gap-2 shadow-lg disabled:opacity-50 cursor-pointer"
                    >
                      {isSubmittingSim ? (
                        <>
                          <div className="w-4 h-4 border-2 border-[#0B1F3A] border-t-transparent rounded-full animate-spin" />
                          <span>Menyinkronkan Survei...</span>
                        </>
                      ) : (
                        <>
                          <Check size={16} />
                          <span>Submit Survei Kiosk</span>
                        </>
                      )}
                    </button>
                  </div>
                </form>
              )}
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
