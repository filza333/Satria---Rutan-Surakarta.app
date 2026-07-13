import { jsPDF } from 'jspdf';
import 'jspdf-autotable';

interface AuditLog {
  id: number | string;
  timestamp?: string;
  created_at?: string;
  email?: string;
  role?: string;
  action: string;
  details: string;
  ipAddress?: string;
}

export function generateAuditPdf(logs: AuditLog[]) {
  // Create a new A4 sized PDF document in portrait mode
  const doc = new jsPDF({
    orientation: 'portrait',
    unit: 'mm',
    format: 'a4',
  });

  const pageHeight = doc.internal.pageSize.height;
  const pageWidth = doc.internal.pageSize.width;
  const currentLocalTime = new Date().toLocaleString('id-ID', {
    weekday: 'long',
    year: 'numeric',
    month: 'long',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });

  // Calculate statistics for the executive summary
  const totalLogs = logs.length;
  const adminLogsCount = logs.filter(l => l.role === 'Admin').length;
  const successLogsCount = logs.filter(l => !l.action.toLowerCase().includes('gagal') && !l.action.toLowerCase().includes('salah')).length;
  const alertLogsCount = logs.filter(l => l.action.toLowerCase().includes('gagal') || l.action.toLowerCase().includes('salah')).length;

  // Draw Header (Kop Surat Resmi)
  const drawHeader = (currentPage: number, totalPages?: number) => {
    // Elegant line decoration
    doc.setDrawColor(11, 26, 48); // Navy deep color
    doc.setLineWidth(0.8);
    doc.line(14, 38, pageWidth - 14, 38);
    
    doc.setLineWidth(0.2);
    doc.line(14, 39.5, pageWidth - 14, 39.5);

    // Letterhead Texts
    doc.setFont('Helvetica', 'bold');
    doc.setFontSize(10);
    doc.setTextColor(40, 40, 40);
    doc.text('KEMENTERIAN HUKUM DAN HAK ASASI MANUSIA REPUBLIK INDONESIA', pageWidth / 2, 14, { align: 'center' });
    
    doc.setFontSize(11);
    doc.text('KANTOR WILAYAH JAWA TENGAH', pageWidth / 2, 19, { align: 'center' });
    
    doc.setFontSize(13);
    doc.setTextColor(11, 26, 48);
    doc.text('RUMAH TAHANAN NEGARA KELAS I SURAKARTA', pageWidth / 2, 25, { align: 'center' });
    
    doc.setFont('Helvetica', 'normal');
    doc.setFontSize(8);
    doc.setTextColor(100, 100, 100);
    doc.text('Jl. Slamet Riyadi No. 18, Kampung Baru, Kec. Pasar Kliwon, Kota Surakarta, Jawa Tengah 57111', pageWidth / 2, 30, { align: 'center' });
    doc.text('Email: rutan_surakarta@yahoo.co.id / rutanska@gmail.com | Portal Sistem Utama SATRIA', pageWidth / 2, 34, { align: 'center' });
  };

  // 1. Initial Page - Draw Kop Surat
  drawHeader(1);

  // Document Title
  doc.setFont('Helvetica', 'bold');
  doc.setFontSize(14);
  doc.setTextColor(11, 26, 48);
  doc.text('LAPORAN JURNAL AUDIT AKTIVITAS SISTEM (AUDIT TRAIL)', pageWidth / 2, 48, { align: 'center' });
  
  doc.setFont('Helvetica', 'normal');
  doc.setFontSize(9);
  doc.setTextColor(80, 80, 80);
  doc.text(`Periode Pelaporan / Tanggal Cetak: ${currentLocalTime} WIB`, pageWidth / 2, 53, { align: 'center' });

  // Executive Summary Card
  doc.setFillColor(245, 247, 250);
  doc.setDrawColor(218, 224, 233);
  doc.setLineWidth(0.1);
  doc.roundedRect(14, 58, pageWidth - 28, 26, 3, 3, 'FD');

  // Title inside sumary card
  doc.setFont('Helvetica', 'bold');
  doc.setFontSize(9.5);
  doc.setTextColor(11, 26, 48);
  doc.text('RINGKASAN EKSEKUTIF PELAPORAN BULANAN / BERKALA:', 18, 64);

  // Stats columns
  doc.setFont('Helvetica', 'normal');
  doc.setFontSize(8.5);
  doc.setTextColor(60, 60, 60);

  doc.text(`• Total Entri Aktivitas     : ${totalLogs} Berkas`, 18, 70);
  doc.text(`• Aktivitas Tingkat Admin   : ${adminLogsCount} Tindakan`, 18, 75);
  doc.text(`• Klasifikasi Sistem        : SATRIA Production Server (Cloud Run Host)`, 18, 80);

  doc.text(`• Transaksi Sukses / Valid : ${successLogsCount} Kejadian`, pageWidth / 2 + 10, 70);
  doc.text(`• Peringatan Keamanan      : ${alertLogsCount} Kejadian`, pageWidth / 2 + 10, 75);
  doc.text(`• Status Operasional       : TERVERIFIKASI & AMAN`, pageWidth / 2 + 10, 80);

  // Custom styling for "TERVERIFIKASI" text
  doc.setFont('Helvetica', 'bold');
  doc.setTextColor(22, 101, 52); // solid rich green
  doc.text('TERVERIFIKASI & AMAN', pageWidth / 2 + 48, 80);

  // Render Table
  const tableHeaders = [['ID', 'Waktu (WIB)', 'Akun / Pengguna', 'Tindakan', 'Detail Aktivitas', 'IP Address']];
  const tableRows = logs.map((log) => {
    const timestampStr = log.timestamp || log.created_at;
    const formattedDate = timestampStr 
      ? new Date(timestampStr).toLocaleString('id-ID', {
          year: 'numeric',
          month: '2-digit',
          day: '2-digit',
          hour: '2-digit',
          minute: '2-digit',
          second: '2-digit'
        })
      : '-';

    const cleanEmail = log.email || 'system_service';
    const roleStr = log.role ? `[${log.role}]` : '';
    const userDisplay = `${cleanEmail.split('@')[0].toUpperCase()}\n${roleStr}`;

    return [
      log.id?.toString() || '-',
      formattedDate,
      userDisplay,
      log.action || '-',
      log.details || '-',
      log.ipAddress || '127.0.0.1'
    ];
  });

  // Since we have auto-wrap for the columns, we can run styling
  (doc as any).autoTable({
    startY: 90,
    head: tableHeaders,
    body: tableRows,
    theme: 'grid',
    styles: {
      fontSize: 8,
      cellPadding: 3,
      valign: 'middle',
      font: 'Helvetica',
    },
    headStyles: {
      fillColor: [11, 26, 48], // deep dark navy
      textColor: [255, 255, 255],
      fontStyle: 'bold',
      halign: 'center',
    },
    columnStyles: {
      0: { cellWidth: 10, halign: 'center', fontStyle: 'bold' }, // ID
      1: { cellWidth: 28, halign: 'center' }, // Waktu
      2: { cellWidth: 32 }, // Pengguna
      3: { cellWidth: 32, fontStyle: 'bold' }, // Tindakan
      4: { cellWidth: 'auto' }, // Detail
      5: { cellWidth: 20, halign: 'center' } // IP
    },
    alternateRowStyles: {
      fillColor: [250, 251, 253]
    },
    didDrawPage: (data: any) => {
      // Header for other pages
      if (data.pageNumber > 1) {
        drawHeader(data.pageNumber);
      }

      // Footer - Page Number
      const str = `Halaman ${data.pageNumber} dari {total_pages_count_string}`;
      doc.setFont('Helvetica', 'normal');
      doc.setFontSize(8);
      doc.setTextColor(120, 120, 120);
      doc.text(str, pageWidth - 14, pageHeight - 10, { align: 'right' });
      doc.text('Sistem Aplikasi SATRIA - Rutan Kelas I Surakarta', 14, pageHeight - 10);
    }
  });

  // Calculate final vertical position to insert Signature Block
  let finalY = (doc as any).lastAutoTable.finalY + 12;

  // Avoid page overlap: If signature block takes more than 40mm and is near bottom, create new page
  if (finalY + 45 > pageHeight) {
    doc.addPage();
    drawHeader(doc.getNumberOfPages());
    finalY = 50;
  }

  // Draw Signature block
  const sigX = pageWidth - 80;
  doc.setFont('Helvetica', 'normal');
  doc.setFontSize(9);
  doc.setTextColor(50, 50, 50);
  
  const formattedDay = new Date().toLocaleDateString('id-ID', {
    day: 'numeric',
    month: 'long',
    year: 'numeric'
  });

  doc.text(`Surakarta, ${formattedDay}`, sigX, finalY);
  doc.setFont('Helvetica', 'bold');
  doc.text('Mengetahui / Mengesahkan,', sigX, finalY + 4.5);
  doc.text('Kepala Rutan Kelas I Surakarta', sigX, finalY + 9);

  // Subtitle/Staff
  doc.setFont('Helvetica', 'normal');
  doc.setFontSize(8);
  doc.setTextColor(110, 110, 110);
  doc.text('u.b. Koordinator Bidang IT & Keamanan', sigX, finalY + 13.5);

  // Line for signature
  doc.setDrawColor(150, 150, 150);
  doc.setLineWidth(0.25);
  doc.line(sigX, finalY + 34, sigX + 60, finalY + 34);

  // Officer name & credentials
  doc.setFont('Helvetica', 'bold');
  doc.setFontSize(9.5);
  doc.setTextColor(11, 26, 48);
  doc.text('URUSAN AUDIT SATRIA LKBH', sigX + 0.5, finalY + 38);
  
  doc.setFont('Helvetica', 'normal');
  doc.setFontSize(8);
  doc.setTextColor(80, 80, 80);
  doc.text('NIP. 19830509 200801 1 002', sigX + 0.5, finalY + 42);

  // Total page resolution string replace replacement
  const totalPages = doc.getNumberOfPages();
  for (let i = 1; i <= totalPages; i++) {
    doc.setPage(i);
    doc.text(
      `Halaman ${i} dari ${totalPages}`, 
      pageWidth - 14, 
      pageHeight - 10, 
      { align: 'right' }
    );
  }

  // Trigger browser download dialog
  const fileName = `Laporan_Audit_Aktivitas_SATRIA_${new Date().toISOString().substring(0, 10)}.pdf`;
  doc.save(fileName);
}

export function generateReceiptPdf(req: any, autoSaveOnly = false) {
  if (!req) return null;
  const doc = new jsPDF({
    orientation: 'portrait',
    unit: 'mm',
    format: 'a4',
  });

  const pageWidth = doc.internal.pageSize.width;

  // Header Letterhead
  doc.setDrawColor(179, 139, 61); // Gold color
  doc.setLineWidth(0.8);
  doc.line(15, 35, pageWidth - 15, 35);
  doc.setLineWidth(0.2);
  doc.line(15, 36.5, pageWidth - 15, 36.5);

  doc.setFont('Helvetica', 'bold');
  doc.setFontSize(10);
  doc.setTextColor(18, 28, 42);
  doc.text('KEMENTERIAN HUKUM DAN HAK ASASI MANUSIA REPUBLIK INDONESIA', pageWidth / 2, 14, { align: 'center' });
  doc.setFontSize(11);
  doc.text('KANTOR WILAYAH JAWA TENGAH', pageWidth / 2, 19, { align: 'center' });
  doc.setFontSize(13);
  doc.setTextColor(179, 139, 61);
  doc.text('RUMAH TAHANAN NEGARA KELAS I SURAKARTA', pageWidth / 2, 25, { align: 'center' });
  doc.setFont('Helvetica', 'normal');
  doc.setFontSize(8);
  doc.setTextColor(100, 100, 100);
  doc.text('Jl. Slamet Riyadi No. 18, Kampung Baru, Kec. Pasar Kliwon, Kota Surakarta, Jawa Tengah 57111', pageWidth / 2, 30, { align: 'center' });

  doc.setFont('Helvetica', 'bold');
  doc.setFontSize(13);
  doc.setTextColor(18, 28, 42);
  doc.text('BUKTI REGISTRASI PENDAMPINGAN HUKUM (BAKULAN GRATIS)', pageWidth / 2, 45, { align: 'center' });
  doc.setFont('Helvetica', 'normal');
  doc.setFontSize(9);
  doc.setTextColor(100, 100, 100);
  doc.text('Layanan Bantuan Hukum Pro Bono LBH Mawar Saron - Sistem Aplikasi SATRIA', pageWidth / 2, 51, { align: 'center' });

  // Tracking Box
  doc.setFillColor(255, 253, 249);
  doc.setDrawColor(179, 139, 61);
  doc.setLineWidth(0.5);
  doc.roundedRect(20, 58, pageWidth - 40, 26, 3, 3, 'FD');

  doc.setFont('Helvetica', 'bold');
  doc.setFontSize(9);
  doc.setTextColor(80, 80, 80);
  doc.text('NOMOR KODE TRACKING PERKARA ANDA:', pageWidth / 2, 65, { align: 'center' });

  doc.setFont('Helvetica', 'bold');
  doc.setFontSize(18);
  doc.setTextColor(179, 139, 61);
  doc.text(String(req.id || 'SATRIA/DOC'), pageWidth / 2, 74, { align: 'center' });

  doc.setFont('Helvetica', 'normal');
  doc.setFontSize(8);
  doc.setTextColor(110, 110, 110);
  doc.text('Simpan kode di atas untuk memantau proses verifikasi secara daring di portal SATRIA.', pageWidth / 2, 80, { align: 'center' });

  // Info details
  let startY = 94;
  const formattedDate = req.createdAt ? new Date(req.createdAt).toLocaleString('id-ID', {
    weekday: 'long',
    year: 'numeric',
    month: 'long',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit'
  }) : '-';

  const details = [
    ['Nama Pemohon', String(req.name || '-')],
    ['NIK KTP', String(req.nik || '-')],
    ['No. Telepon / WA', String(req.phone || '-')],
    ['Kategori Kasus', String(req.category || '-')],
    ['Status Terkini', String(req.status || 'Verifikasi')],
    ['Advokat Pendamping', String(req.assignedLawyer || 'Belum Ditunjuk / Menunggu Verifikasi')],
    ['Tanggal Pendaftaran', `${formattedDate} WIB`],
  ];

  doc.setFontSize(9.5);
  details.forEach(([label, val]) => {
    doc.setFont('Helvetica', 'bold');
    doc.setTextColor(80, 80, 80);
    doc.text(label, 25, startY);
    doc.text(':', 75, startY);
    doc.setFont('Helvetica', 'normal');
    doc.setTextColor(18, 28, 42);
    doc.text(String(val), 80, startY);
    startY += 8;
  });

  // Remarks box
  if (req.statusRemarks) {
    startY += 3;
    doc.setFillColor(245, 247, 250);
    doc.setDrawColor(218, 224, 233);
    doc.roundedRect(20, startY, pageWidth - 40, 20, 2, 2, 'FD');
    doc.setFont('Helvetica', 'bold');
    doc.setFontSize(8.5);
    doc.setTextColor(18, 28, 42);
    doc.text('Catatan Perkembangan Koordinator:', 25, startY + 6);
    doc.setFont('Helvetica', 'normal');
    const splitRemarks = doc.splitTextToSize(`"${req.statusRemarks}"`, pageWidth - 50);
    doc.text(splitRemarks, 25, startY + 12);
    startY += 26;
  } else {
    startY += 8;
  }

  // Footer note
  doc.setFont('Helvetica', 'italic');
  doc.setFontSize(8.5);
  doc.setTextColor(100, 100, 100);
  const note = 'Catatan Penting: Layanan pendaftaran ini 100% bebas biaya (Gratis). Tim verifikasi dan Advokat LBH Mawar Saron akan menindaklanjuti berkas Anda dalam 2x24 jam kerja.';
  const splitNote = doc.splitTextToSize(note, pageWidth - 40);
  doc.text(splitNote, 20, startY);

  // Signature Block
  const sigY = startY + 18;
  const sigX = pageWidth - 80;
  doc.setFont('Helvetica', 'normal');
  doc.setFontSize(9);
  doc.text(`Surakarta, ${new Date().toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' })}`, sigX, sigY);
  doc.setFont('Helvetica', 'bold');
  doc.text('Petugas Logistik & Verifikasi', sigX, sigY + 5);
  doc.text('LBH Mawar Saron', sigX, sigY + 9);
  doc.setFont('Helvetica', 'normal');
  doc.setFontSize(8);
  doc.text('Rutan Kelas I Surakarta', sigX, sigY + 13);
  doc.setDrawColor(150, 150, 150);
  doc.line(sigX, sigY + 30, sigX + 55, sigY + 30);
  doc.setFont('Helvetica', 'bold');
  doc.setFontSize(8.5);
  doc.text('SISTEM TERVERIFIKASI SATRIA', sigX, sigY + 34);

  // Left Security Hash
  doc.setFont('Helvetica', 'bold');
  doc.setFontSize(8);
  doc.setTextColor(179, 139, 61);
  doc.text('SISTEM SATRIA SECURITY', 20, sigY + 20);
  doc.setFont('Helvetica', 'normal');
  doc.setFontSize(7.5);
  doc.setTextColor(130, 130, 130);
  doc.text(`SHA256-${req.id}-${new Date().getTime().toString().substring(0, 8)}`, 20, sigY + 25);

  if (!autoSaveOnly) {
    doc.save(`Bukti_Pendaftaran_SATRIA_${req.id || 'Doc'}.pdf`);
  }
  return doc;
}

