/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export type RequestStatus = 'Verifikasi' | 'Koordinasi LBH' | 'Pendampingan' | 'Selesai';

export interface LegalAidRequest {
  id: string; // e.g. SATRIA/2026/001
  name: string;
  nik: string;
  email?: string;
  phone: string;
  address: string;
  category: 'Pidana' | 'Perdata' | 'Perlindungan Anak' | 'Narkotika' | 'Kekerasan Dalam Rumah Tangga' | 'Lainnya';
  chronology: string;
  status: RequestStatus;
  statusRemarks: string;
  createdAt: string;
  updatedAt: string;
  assignedLawyer?: string;
  evidenceFileName?: string;
  evidenceFileSize?: string;
}

export interface DigitalArchive {
  id: string;
  title: string;
  category: 'Surat Litmas' | 'Pendampingan Hukum';
  description: string;
  uploadedBy: string;
  uploadedAt: string;
  fileSize: string;
  downloadUrl?: string;
  tags?: string[];
  driveFolderName?: string;
}

export interface AnalyticsStats {
  totalRequests: number;
  inReview: number;
  inProgress: number;
  completed: number;
  byCategory: { name: string; value: number; color: string }[];
  byStatus: { name: string; value: number; color: string }[];
}
