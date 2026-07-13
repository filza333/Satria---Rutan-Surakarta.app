/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { initializeApp, getApp, getApps } from 'firebase/app';
import { 
  getAuth, 
  signInWithPopup, 
  GoogleAuthProvider, 
  onAuthStateChanged, 
  User 
} from 'firebase/auth';
import { LegalAidRequest, DigitalArchive } from './types';
import firebaseConfig from '../firebase-applet-config.json';

// Initialize Firebase
const app = getApps().length === 0 ? initializeApp(firebaseConfig) : getApp();
export const auth = getAuth(app);

const provider = new GoogleAuthProvider();
// Add required scopes
provider.addScope('https://www.googleapis.com/auth/spreadsheets');
provider.addScope('https://www.googleapis.com/auth/drive');
provider.addScope('https://www.googleapis.com/auth/forms.body');
provider.addScope('https://www.googleapis.com/auth/forms.responses.readonly');
provider.addScope('https://mail.google.com/');

let cachedAccessToken: string | null = null;
let isSigningIn = false;

/**
 * Utility to extract descriptive error content from Google standard JSON API responses.
 */
const getErrorText = async (res: Response): Promise<string> => {
  try {
    const text = await res.text();
    try {
      const parsed = JSON.parse(text);
      if (parsed.error?.message) {
        return parsed.error.message;
      }
    } catch (_) {}
    return text || res.statusText || String(res.status);
  } catch (_) {
    return res.statusText || String(res.status);
  }
};

/**
 * Initialize auth listener.
 */
export const initAuth = (
  onAuthSuccess?: (user: User, token: string) => void,
  onAuthFailure?: () => void
) => {
  return onAuthStateChanged(auth, async (user) => {
    if (user) {
      // Look up cached token or allow sign-in to populate it.
      if (cachedAccessToken) {
        if (onAuthSuccess) onAuthSuccess(user, cachedAccessToken);
      } else {
        // Token is missing locally, we may need to trigger a fresh sign-in popup
        if (onAuthFailure) onAuthFailure();
      }
    } else {
      cachedAccessToken = null;
      if (onAuthFailure) onAuthFailure();
    }
  });
};

/**
 * Triggers Google Sign In with standard popup to acquire Google APIs access token.
 */
export const googleSignIn = async (): Promise<{ user: User; accessToken: string } | null> => {
  if (isSigningIn) return null;
  try {
    isSigningIn = true;
    const result = await signInWithPopup(auth, provider);
    const credential = GoogleAuthProvider.credentialFromResult(result);
    const accessToken = credential?.accessToken;

    if (!accessToken) {
      throw new Error('Gagal mendapatkan access token Google Workspace. Coba login ulang.');
    }

    cachedAccessToken = accessToken;
    return { user: result.user, accessToken };
  } catch (error: any) {
    console.error('Google Sign In error:', error);
    throw error;
  } finally {
    isSigningIn = false;
  }
};

/**
 * Log out and clear state.
 */
export const logoutGoogle = async () => {
  await auth.signOut();
  cachedAccessToken = null;
};

/**
 * Retrieve cached token.
 */
export const getAccessToken = (): string | null => {
  return cachedAccessToken;
};

// ==========================================
// GOOGLE DRIVE INTEGRATION SERVICE
// ==========================================

export interface GoogleDriveFile {
  id: string;
  name: string;
  mimeType: string;
  webViewLink?: string;
  size?: string;
  createdTime?: string;
  folderName?: string;
}

/**
 * Ensures a dedicated folder exists on Google Drive.
 */
export const getOrCreateDriveFolder = async (accessToken: string, folderName = 'SATRIA Legal Aid Archive'): Promise<string> => {
  try {
    if (!accessToken) {
      throw new Error('Akun Google Workspace belum terhubung.');
    }

    // Search if folder exists
    const q = encodeURIComponent(`name = '${folderName}' and mimeType = 'application/vnd.google-apps.folder' and trashed = false`);
    const searchRes = await fetch(`https://www.googleapis.com/drive/v3/files?q=${q}&fields=files(id,name)`, {
      headers: { Authorization: `Bearer ${accessToken}` },
    });

    if (!searchRes.ok) {
      const errTxt = await getErrorText(searchRes);
      throw new Error(`Drive folder search failed: ${errTxt}`);
    }

    const searchData = await searchRes.json();
    if (searchData.files && searchData.files.length > 0) {
      return searchData.files[0].id;
    }

    // Create a new folder
    const createRes = await fetch('https://www.googleapis.com/drive/v3/files', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${accessToken}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        name: folderName,
        mimeType: 'application/vnd.google-apps.folder',
      }),
    });

    if (!createRes.ok) {
      const errTxt = await getErrorText(createRes);
      throw new Error(`Drive folder creation failed: ${errTxt}`);
    }

    const folderInfo = await createRes.json();
    return folderInfo.id;
  } catch (err: any) {
    console.error('getOrCreateDriveFolder error:', err);
    throw err;
  }
};

/**
 * Ensures a monthly subfolder exists inside the root SATRIA folder on Google Drive based on upload date.
 * Example format: "2026-07 - Juli 2026"
 */
export const getOrCreateMonthlyDriveFolder = async (
  accessToken: string,
  parentFolderId?: string,
  uploadDate?: Date | string | number
): Promise<{ id: string; name: string }> => {
  try {
    if (!accessToken) {
      throw new Error('Akun Google Workspace belum terhubung.');
    }

    const targetDate = uploadDate ? new Date(uploadDate) : new Date();
    const monthNamesId = [
      "Januari", "Februari", "Maret", "April", "Mei", "Juni",
      "Juli", "Agustus", "September", "Oktober", "November", "Desember"
    ];
    const year = targetDate.getFullYear();
    const monthIdx = targetDate.getMonth();
    const monthName = monthNamesId[monthIdx] || "Juli";
    const monthlyFolderName = `${year}-${String(monthIdx + 1).padStart(2, '0')} - ${monthName} ${year}`;

    const rootId = parentFolderId || await getOrCreateDriveFolder(accessToken);

    // Search if monthly folder already exists inside rootId
    const q = encodeURIComponent(`name = '${monthlyFolderName}' and '${rootId}' in parents and mimeType = 'application/vnd.google-apps.folder' and trashed = false`);
    const searchRes = await fetch(`https://www.googleapis.com/drive/v3/files?q=${q}&fields=files(id,name)`, {
      headers: { Authorization: `Bearer ${accessToken}` },
    });

    if (!searchRes.ok) {
      const errTxt = await getErrorText(searchRes);
      throw new Error(`Drive monthly folder search failed: ${errTxt}`);
    }

    const searchData = await searchRes.json();
    if (searchData.files && searchData.files.length > 0) {
      return { id: searchData.files[0].id, name: monthlyFolderName };
    }

    // Create a new monthly folder inside rootId
    const createRes = await fetch('https://www.googleapis.com/drive/v3/files', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${accessToken}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        name: monthlyFolderName,
        mimeType: 'application/vnd.google-apps.folder',
        parents: [rootId]
      }),
    });

    if (!createRes.ok) {
      const errTxt = await getErrorText(createRes);
      throw new Error(`Drive monthly folder creation failed: ${errTxt}`);
    }

    const folderInfo = await createRes.json();
    return { id: folderInfo.id, name: monthlyFolderName };
  } catch (err: any) {
    console.error('getOrCreateMonthlyDriveFolder error:', err);
    throw err;
  }
};

/**
 * Uploads a Web/JS File object directly to Google Drive folder, automatically placing it inside the monthly folder according to upload date.
 */
export const uploadFileToDrive = async (
  accessToken: string, 
  file: File, 
  parentFolderId?: string,
  uploadDate?: Date | string | number
): Promise<GoogleDriveFile & { folderName?: string }> => {
  try {
    if (!accessToken) {
      throw new Error('Akun Google Workspace belum terhubung.');
    }
    const rootId = parentFolderId || await getOrCreateDriveFolder(accessToken);
    const monthlyFolder = await getOrCreateMonthlyDriveFolder(accessToken, rootId, uploadDate || new Date());
    const targetParentId = monthlyFolder.id;
    
    // Step 1: Initialize metadata session targeting the monthly folder
    const metadata = {
      name: file.name,
      parents: [targetParentId],
    };

    // Construct a multi-part form upload for file and metadata
    const boundary = 'foo_bar_boundary';
    const delimiter = `\r\n--${boundary}\r\n`;
    const closeDelimiter = `\r\n--${boundary}--`;

    const reader = new FileReader();
    const fileDataPromise = new Promise<string>((resolve) => {
      reader.onload = (e) => {
        const result = e.target?.result as string;
        // Strip off standard data URL headers (e.g. "data:application/pdf;base64,")
        const base64Data = result.substring(result.indexOf('base64,') + 7);
        resolve(base64Data);
      };
      reader.readAsDataURL(file);
    });

    const base64Content = await fileDataPromise;

    const multipartRequestBody =
      delimiter +
      'Content-Type: application/json; charset=UTF-8\r\n\r\n' +
      JSON.stringify(metadata) +
      delimiter +
      'Content-Transfer-Encoding: base64\r\n' +
      `Content-Type: ${file.type || 'application/octet-stream'}\r\n\r\n` +
      base64Content +
      closeDelimiter;

    const uploadRes = await fetch(
      'https://www.googleapis.com/upload/drive/v3/files?uploadType=multipart&fields=id,name,mimeType,webViewLink,size,createdTime',
      {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${accessToken}`,
          'Content-Type': `multipart/related; boundary=${boundary}`,
        },
        body: multipartRequestBody,
      }
    );

    if (!uploadRes.ok) {
      const errTxt = await getErrorText(uploadRes);
      throw new Error(`Drive upload failed: ${errTxt}`);
    }

    const uploadedData = await uploadRes.json();
    return {
      ...uploadedData,
      folderName: monthlyFolder.name
    };
  } catch (err: any) {
    console.error('uploadFileToDrive failed:', err);
    throw err;
  }
};

/**
 * Queries and lists files inside the SATRIA folder (including inside monthly subfolders) from Google Drive.
 */
export const listDriveFiles = async (
  accessToken: string, 
  folderId?: string
): Promise<GoogleDriveFile[]> => {
  try {
    if (!accessToken) {
      return [];
    }

    const targetFolderId = folderId || await getOrCreateDriveFolder(accessToken);
    const q = encodeURIComponent(`'${targetFolderId}' in parents and trashed = false`);
    const fields = encodeURIComponent('files(id,name,mimeType,webViewLink,size,createdTime)');
    
    const res = await fetch(`https://www.googleapis.com/drive/v3/files?q=${q}&fields=${fields}&orderBy=createdTime%20desc`, {
      headers: { Authorization: `Bearer ${accessToken}` },
    });

    if (!res.ok) {
      const errTxt = await getErrorText(res);
      console.error(`Drive listing fetch returned non-OK responses: ${errTxt}`);
      return [];
    }

    const data = await res.json();
    const allItems = data.files || [];
    
    // Separate direct files and monthly subfolders
    const directFiles = allItems
      .filter((f: any) => f.mimeType !== 'application/vnd.google-apps.folder')
      .map((f: any) => ({ ...f, folderName: 'Folder Utama (Root)' }));
    
    const subfolders = allItems.filter((f: any) => f.mimeType === 'application/vnd.google-apps.folder');

    // Query inside subfolders so all monthly files are included
    const subfolderPromises = subfolders.map(async (sub: any) => {
      try {
        const subQ = encodeURIComponent(`'${sub.id}' in parents and trashed = false`);
        const subRes = await fetch(`https://www.googleapis.com/drive/v3/files?q=${subQ}&fields=${fields}&orderBy=createdTime%20desc`, {
          headers: { Authorization: `Bearer ${accessToken}` },
        });
        if (subRes.ok) {
          const subData = await subRes.json();
          return (subData.files || []).filter((f: any) => f.mimeType !== 'application/vnd.google-apps.folder').map((f: any) => ({ ...f, folderName: sub.name }));
        }
      } catch (e) {
        console.warn(`Failed to list subfolder ${sub.name}:`, e);
      }
      return [];
    });

    const subfolderFilesArrays = await Promise.all(subfolderPromises);
    const combinedFiles = [...directFiles, ...subfolderFilesArrays.flat()];
    combinedFiles.sort((a, b) => new Date(b.createdTime || 0).getTime() - new Date(a.createdTime || 0).getTime());

    return combinedFiles;
  } catch (err) {
    console.error('listDriveFiles error:', err);
    return [];
  }
};

/**
 * Fetches files from the SATRIA Google Drive folder (and monthly subfolders) and maps them to DigitalArchive.
 */
export const fetchArchivesFromDrive = async (
  accessToken: string,
  folderId?: string
): Promise<DigitalArchive[]> => {
  try {
    const files = await listDriveFiles(accessToken, folderId);
    
    return files.map(file => {
      // Intelligently categorize file based on name
      const nameLower = file.name.toLowerCase();
      let category: DigitalArchive['category'] = 'Pendampingan Hukum';
      if (nameLower.includes('litmas') || nameLower.includes('bapas') || nameLower.includes('kemasyarakatan') || nameLower.includes('surat litmas')) {
        category = 'Surat Litmas';
      }
      
      const sizeNum = file.size ? parseInt(file.size) : 0;
      const sizeStr = sizeNum > 0 
        ? sizeNum >= 1048576 
          ? `${(sizeNum / 1048576).toFixed(1)} MB` 
          : `${(sizeNum / 1024).toFixed(0)} KB`
        : '1.2 MB';

      const folderLabel = file.folderName || '2026-07 - Juli 2026';

      return {
        id: `DRV-${file.id.substring(0, 12)}`, // unique ID starting with DRV-
        title: file.name.replace(/\.[^/.]+$/, ""), // strip file extension for cleaner title
        category,
        description: `Dokumen arsip tersinkronisasi dari folder bulanan Google Drive "${folderLabel}" (Dibuat pada: ${file.createdTime ? new Date(file.createdTime).toLocaleDateString('id-ID') : 'Baru-baru ini'}).`,
        uploadedBy: `Google Drive (${folderLabel})`,
        uploadedAt: file.createdTime || new Date().toISOString(),
        fileSize: sizeStr,
        downloadUrl: file.webViewLink || 'https://drive.google.com',
        driveFolderName: folderLabel
      };
    });
  } catch (err) {
    console.error('fetchArchivesFromDrive error:', err);
    throw err;
  }
};


// ==========================================
// GOOGLE SHEETS INTEGRATION SERVICE
// ==========================================

export interface SheetsSyncInfo {
  spreadsheetId: string;
  spreadsheetUrl: string;
}

/**
 * Generates or locates the master tracking spreadsheet in user's Drive.
 */
export const getOrCreateSyncSheet = async (
  accessToken: string, 
  sheetName = 'SATRIA Legal Aid Submissions'
): Promise<SheetsSyncInfo> => {
  try {
    if (!accessToken) {
      throw new Error('Akun Google Workspace belum terhubung.');
    }

    // 1. Search if sheet already exists
    const q = encodeURIComponent(`name = '${sheetName}' and mimeType = 'application/vnd.google-apps.spreadsheet' and trashed = false`);
    const searchRes = await fetch(`https://www.googleapis.com/drive/v3/files?q=${q}`, {
      headers: { Authorization: `Bearer ${accessToken}` },
    });

    if (searchRes.ok) {
      const searchData = await searchRes.json();
      if (searchData.files && searchData.files.length > 0) {
        return {
          spreadsheetId: searchData.files[0].id,
          spreadsheetUrl: `https://docs.google.com/spreadsheets/d/${searchData.files[0].id}/edit`,
        };
      }
    } else {
      const errTxt = await getErrorText(searchRes);
      throw new Error(`Sheet search returned non-OK: ${errTxt}`);
    }

    // 2. Create since it doesn't exist
    const createRes = await fetch('https://sheets.googleapis.com/v4/spreadsheets', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${accessToken}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        properties: {
          title: sheetName,
        },
        sheets: [
          {
            properties: {
              title: 'DATA_PERKARA',
            },
          },
        ],
      }),
    });

    if (!createRes.ok) {
      const errTxt = await getErrorText(createRes);
      throw new Error(`Sheet creation failed: ${errTxt}`);
    }

    const sheetInfo = await createRes.json();
    const spreadsheetId = sheetInfo.spreadsheetId;

    // 3. Write column headers
    const headers = [
      [
        'ID_PERKARA',
        'TANGGAL_MASUK',
        'NAMA',
        'NIK',
        'WHATSAPP',
        'EMAIL',
        'JENIS_PERKARA',
        'ALAMAT',
        'KRONOLOGI',
        'DOKUMEN_LINK',
        'STATUS',
        'PETUGAS',
        'TANGGAL_UPDATE',
        'SLA_HARI'
      ]
    ];

    await writeSheetValues(accessToken, spreadsheetId, 'DATA_PERKARA!A1:N1', headers).catch(err => {
      console.warn('Writing spreadsheet headers postponed:', err);
    });

    return {
      spreadsheetId,
      spreadsheetUrl: `https://docs.google.com/spreadsheets/d/${spreadsheetId}/edit`,
    };
  } catch (err: any) {
    console.error('getOrCreateSyncSheet error:', err);
    throw err;
  }
};

/**
 * Utility to post range values to Google Sheet.
 */
const writeSheetValues = async (
  accessToken: string, 
  spreadsheetId: string, 
  range: string, 
  values: any[][]
) => {
  if (!spreadsheetId) return;
  const url = `https://sheets.googleapis.com/v4/spreadsheets/${spreadsheetId}/values/${encodeURIComponent(range)}?valueInputOption=USER_ENTERED`;
  const res = await fetch(url, {
    method: 'PUT',
    headers: {
      Authorization: `Bearer ${accessToken}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({ values }),
  });

  if (!res.ok) {
    const errTxt = await getErrorText(res);
    throw new Error(`Gagal menulis sel Google Sheets: ${errTxt}`);
  }
};

/**
 * Flushes the entire list of requests to target Google Sheet.
 */
export const syncAllLocalRequestsToSheet = async (
  accessToken: string,
  spreadsheetId: string,
  requests: LegalAidRequest[]
): Promise<void> => {
  try {
    if (!accessToken || !spreadsheetId) {
      return;
    }

    // We overwrite A2:N following the header
    const rows = requests.map(req => {
      const start = new Date(req.createdAt).getTime();
      const end = req.status === 'Selesai' ? new Date(req.updatedAt || req.createdAt).getTime() : Date.now();
      const daysElapsed = Math.floor((end - start) / (1000 * 3600 * 24));
      const slaRemaining = Math.max(0, 14 - daysElapsed);

      return [
        req.id, // ID_PERKARA
        new Date(req.createdAt).toISOString().split('T')[0], // TANGGAL_MASUK
        req.name, // NAMA
        req.nik, // NIK
        req.phone, // WHATSAPP
        req.email || '', // EMAIL
        req.category, // JENIS_PERKARA
        req.address, // ALAMAT
        req.chronology || '', // KRONOLOGI
        req.evidenceFileName || 'Bukti_Lampiran.pdf', // DOKUMEN_LINK
        req.status, // STATUS
        req.assignedLawyer || 'Belum Ditunjuk', // PETUGAS
        new Date(req.updatedAt || req.createdAt).toISOString().split('T')[0], // TANGGAL_UPDATE
        slaRemaining // SLA_HARI
      ];
    });

    // Clear existing range first to prevent trailing old cells
    await fetch(`https://sheets.googleapis.com/v4/spreadsheets/${spreadsheetId}/values/DATA_PERKARA!A2:N2000:clear`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${accessToken}` },
    });

    if (rows.length > 0) {
      await writeSheetValues(
        accessToken, 
        spreadsheetId, 
        `DATA_PERKARA!A2:N${1 + rows.length}`, 
        rows
      );
    }
  } catch (err) {
    console.error('syncAllLocalRequestsToSheet error:', err);
  }
};

/**
 * Downloads and parses case requests from the Google Sheet DATA_PERKARA tab.
 */
export const fetchRequestsFromSheet = async (
  accessToken: string,
  spreadsheetId: string
): Promise<LegalAidRequest[]> => {
  try {
    if (!accessToken || !spreadsheetId) {
      return [];
    }

    const url = `https://sheets.googleapis.com/v4/spreadsheets/${spreadsheetId}/values/DATA_PERKARA!A2:N2000`;
    const res = await fetch(url, {
      headers: { Authorization: `Bearer ${accessToken}` },
    });

    if (!res.ok) {
      const errTxt = await getErrorText(res);
      console.warn(`Sheet responses query failed: ${errTxt}. Returning empty.`);
      return [];
    }

    const data = await res.json();
    const rows = data.values || [];

    return rows.map((row: any[], index: number) => {
      const id = row[0] || `SATRIA/AUTO/${String(index + 1).padStart(3, '0')}`;
      
      let createdAt = new Date().toISOString();
      if (row[1]) {
        try {
          createdAt = new Date(row[1]).toISOString();
        } catch (_) {}
      }

      const name = row[2] || 'Pemohon Tanpa Nama';
      const nik = row[3] || '3372012026000000';
      const phone = row[4] || '08123456780';
      const email = row[5] || '';
      
      // Map category
      const categoryRaw = row[6] || 'Lainnya';
      const category: LegalAidRequest['category'] = 
        ['Pidana', 'Perdata', 'Perlindungan Anak', 'Narkotika', 'Kekerasan Dalam Rumah Tangga'].includes(categoryRaw)
          ? categoryRaw as any
          : 'Lainnya';
          
      const address = row[7] || 'Surakarta';
      const chronology = row[8] || 'Tidak ada uraian kronologi.';
      const evidenceFileName = row[9] || 'Bukti_Lampiran.pdf';
      
      // Map status
      const statusRaw = row[10] || 'Verifikasi';
      const status: LegalAidRequest['status'] = 
        ['Verifikasi', 'Koordinasi LBH', 'Pendampingan', 'Selesai'].includes(statusRaw)
          ? statusRaw as LegalAidRequest['status']
          : 'Verifikasi';
          
      const assignedLawyer = row[11] || 'Belum Ditunjuk';
      
      let updatedAt = createdAt;
      if (row[12]) {
        try {
          updatedAt = new Date(row[12]).toISOString();
        } catch (_) {}
      }

      return {
        id,
        name,
        nik,
        email,
        phone,
        address,
        category,
        chronology,
        status,
        statusRemarks: `Disinkronkan secara mulus dari Google Sheets.`,
        createdAt,
        updatedAt,
        assignedLawyer,
        evidenceFileName,
        evidenceFileSize: '1.2 MB'
      };
    });
  } catch (err) {
    console.error('fetchRequestsFromSheet error:', err);
    throw err;
  }
};

/**
 * Adds a new single record row dynamically at the bottom of the Sheet.
 */
export const appendRequestToSheet = async (
  accessToken: string,
  spreadsheetId: string,
  req: LegalAidRequest
): Promise<void> => {
  try {
    const start = new Date(req.createdAt).getTime();
    const end = req.status === 'Selesai' ? new Date(req.updatedAt || req.createdAt).getTime() : Date.now();
    const daysElapsed = Math.floor((end - start) / (1000 * 3600 * 24));
    const slaRemaining = Math.max(0, 14 - daysElapsed);

    const row = [
      req.id, // ID_PERKARA
      new Date(req.createdAt).toISOString().split('T')[0], // TANGGAL_MASUK
      req.name, // NAMA
      req.nik, // NIK
      req.phone, // WHATSAPP
      req.email || '', // EMAIL
      req.category, // JENIS_PERKARA
      req.address, // ALAMAT
      req.chronology || '', // KRONOLOGI
      req.evidenceFileName || 'Bukti_Lampiran.pdf', // DOKUMEN_LINK
      req.status, // STATUS
      req.assignedLawyer || 'Belum Ditunjuk', // PETUGAS
      new Date(req.updatedAt || req.createdAt).toISOString().split('T')[0], // TANGGAL_UPDATE
      slaRemaining // SLA_HARI
    ];

    const url = `https://sheets.googleapis.com/v4/spreadsheets/${spreadsheetId}/values/DATA_PERKARA!A:N:append?valueInputOption=USER_ENTERED`;
    const res = await fetch(url, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${accessToken}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ values: [row] }),
    });

    if (!res.ok) {
      throw new Error(`Gagal menempelkan baris baru di Google Sheet: ${res.statusText}`);
    }
  } catch (err) {
    console.error('appendRequestToSheet error:', err);
  }
};


// ==========================================
// GOOGLE FORMS INTEGRATION SERVICE
// ==========================================

export interface GoogleFormDetails {
  formId: string;
  responderUri: string; // URL for users to file submissions
  editUri: string;      // URL for admin to view/edit the form
}

/**
 * Creates/Builds a Google Form via Google Forms REST API.
 */
export const createSatriaGoogleForm = async (
  accessToken: string,
  title = 'SATRIA - Registrasi Bantuan Hukum Bebas Biaya'
): Promise<GoogleFormDetails> => {
  try {
    if (!accessToken) {
      throw new Error('Akun Google Workspace belum terhubung.');
    }

    // 1. Create the base Form
    const createRes = await fetch('https://forms.googleapis.com/v1/forms', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${accessToken}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        info: {
          title: title,
          description: 'Layanan Bantuan Hukum Gratis Rutan Kelas I Surakarta bekerjasama dengan LBH Mawar Saron. Lengkapi data di bawah secara jujur untuk dianalisis oleh Advokat.',
        },
      }),
    });

    if (!createRes.ok) {
      const errTxt = await getErrorText(createRes);
      throw new Error(`Form creation failed: ${errTxt}`);
    }

    const formMeta = await createRes.json();
    const formId = formMeta.formId;

    // 2. Add Questions via batchUpdate
    // We add NIK, Nama, WhatsApp, Email, Kategori, Alamat, Kronologi fields
    const batchUpdateUrl = `https://forms.googleapis.com/v1/forms/${formId}:batchUpdate`;
    const batchUpdateBody = {
      requests: [
        {
          createItem: {
            item: {
              title: 'Nama Lengkap Pemohon (Sesuai KTP)',
              description: 'Masukkan nama Anda dengan benar untuk pembuatan berkas perkara.',
              questionItem: {
                question: {
                  required: true,
                  textQuestion: { paragraph: false },
                },
              },
            },
            location: { index: 0 },
          },
        },
        {
          createItem: {
            item: {
              title: 'No. Induk Kependudukan (16-Digit NIK)',
              description: 'Pastikan berisi tepat 16 digit angka KTP.',
              questionItem: {
                question: {
                  required: true,
                  textQuestion: { paragraph: false },
                },
              },
            },
            location: { index: 1 },
          },
        },
        {
          createItem: {
            item: {
              title: 'No. WhatsApp Aktif (untuk Komunikasi)',
              description: 'Gunakan nomor WhatsApp aktif agar Advokat kami bisa menghubungi Anda.',
              questionItem: {
                question: {
                  required: true,
                  textQuestion: { paragraph: false },
                },
              },
            },
            location: { index: 2 },
          },
        },
        {
          createItem: {
            item: {
              title: 'Alamat Email Aktif',
              description: 'Gunakan alamat email aktif Anda untuk pemberitahuan status perkara otomatis.',
              questionItem: {
                question: {
                  required: true,
                  textQuestion: { paragraph: false },
                },
              },
            },
            location: { index: 3 },
          },
        },
        {
          createItem: {
            item: {
              title: 'Kategori Perkara Hukum',
              description: 'Pilih tipe hukum kasus yang Anda alami.',
              questionItem: {
                question: {
                  required: true,
                  choiceQuestion: {
                    type: 'DROP_DOWN',
                    options: [
                      { value: 'Pidana' },
                      { value: 'Perdata' },
                      { value: 'Perlindungan Anak' },
                      { value: 'Narkotika' },
                      { value: 'Kekerasan Dalam Rumah Tangga' },
                      { value: 'Lainnya' }
                    ],
                  },
                },
              },
            },
            location: { index: 4 },
          },
        },
        {
          createItem: {
            item: {
              title: 'Alamat Lengkap Tempat Tinggal (Domisili Sekarang)',
              description: 'Sertakan kelurahan, kecamatan, dan kabupaten/kota.',
              questionItem: {
                question: {
                  required: true,
                  textQuestion: { paragraph: true },
                },
              },
            },
            location: { index: 5 },
          },
        },
        {
          createItem: {
            item: {
              title: 'Kronologi Singkat Perkara Hukum',
              description: 'Ceritakan peristiwa hukumnya secara jelas (kapan, di mana, siapa lawannya).',
              questionItem: {
                question: {
                  required: true,
                  textQuestion: { paragraph: true },
                },
              },
            },
            location: { index: 6 },
          },
        }
      ],
    };

    const updateRes = await fetch(batchUpdateUrl, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${accessToken}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(batchUpdateBody),
    });

    if (!updateRes.ok) {
      const errTxt = await getErrorText(updateRes);
      console.warn(`Form questions initialization warning: ${errTxt}`);
    }

    return {
      formId: formId,
      responderUri: formMeta.responderUri || `https://docs.google.com/forms/d/e/${formId}/viewform`,
      editUri: `https://docs.google.com/forms/d/${formId}/edit`,
    };
  } catch (err: any) {
    console.error('createSatriaGoogleForm error:', err);
    throw err;
  }
};

/**
 * Downloads list of submissions directly from Form Responses API
 * and maps them into local LegalAidRequest schema objects.
 */
export const fetchGoogleFormResponses = async (
  accessToken: string,
  formId: string,
  existingRequestsCount = 0
): Promise<LegalAidRequest[]> => {
  try {
    if (!accessToken || !formId) {
      return [];
    }

    const res = await fetch(`https://forms.googleapis.com/v1/forms/${formId}/responses`, {
      headers: { Authorization: `Bearer ${accessToken}` },
    });

    if (!res.ok) {
      const errTxt = await getErrorText(res);
      console.warn(`Form responses fetch returned non-OK: ${errTxt}. Returning empty responses.`);
      return [];
    }

    const data = await res.json();
    if (!data.responses || data.responses.length === 0) {
      return [];
    }

    // Retrieve form structure first to understand question ids mapping
    const formStructureRes = await fetch(`https://forms.googleapis.com/v1/forms/${formId}`, {
      headers: { Authorization: `Bearer ${accessToken}` },
    });
    if (!formStructureRes.ok) {
      console.warn('Gagal mencocokkan struktur Google Form.');
      return [];
    }
    const formStructure = await formStructureRes.json();
    const items = formStructure.items || [];

    // Map question titles to their respective questionIds
    const nameQId = items.find((i: any) => i.title.includes('Nama'))?.questionItem?.question?.questionId;
    const nikQId = items.find((i: any) => i.title.includes('NIK'))?.questionItem?.question?.questionId;
    const phoneQId = items.find((i: any) => i.title.includes('WhatsApp'))?.questionItem?.question?.questionId;
    const emailQId = items.find((i: any) => i.title.includes('Email'))?.questionItem?.question?.questionId;
    const catQId = items.find((i: any) => i.title.includes('Kategori'))?.questionItem?.question?.questionId;
    const addrQId = items.find((i: any) => i.title.includes('Alamat'))?.questionItem?.question?.questionId;
    const chronoQId = items.find((i: any) => i.title.includes('Kronologi'))?.questionItem?.question?.questionId;

    const importedRequests: LegalAidRequest[] = [];

    data.responses.forEach((resp: any, i: number) => {
      const answers = resp.answers || {};

      const getAnswerText = (qId: string): string => {
        if (!qId || !answers[qId]) return '';
        const ans = answers[qId];
        if (ans.textAnswers && ans.textAnswers.answers && ans.textAnswers.answers.length > 0) {
          return ans.textAnswers.answers[0].value || '';
        }
        return '';
      };

      const name = getAnswerText(nameQId) || 'Pemohon Tanpa Nama';
      const nik = getAnswerText(nikQId) || '3372012026000000';
      const phone = getAnswerText(phoneQId) || '08123456780';
      const email = getAnswerText(emailQId) || '';
      const categoryRaw = getAnswerText(catQId) as any;
      const category: LegalAidRequest['category'] = ['Pidana', 'Perdata', 'Perlindungan Anak', 'Narkotika', 'Kekerasan Dalam Rumah Tangga'].includes(categoryRaw)
        ? categoryRaw
        : 'Lainnya';
      const address = getAnswerText(addrQId) || 'Sutodirjan, Surakarta';
      const chronology = getAnswerText(chronoQId) || 'Permasalahan sengketa administratif hukum awal.';

      const lastNum = existingRequestsCount + i + 1;
      const formattedNum = String(lastNum).padStart(3, '0');
      const trackingCode = `SATRIA/FORM/${formattedNum}`;

      importedRequests.push({
        id: trackingCode,
        name,
        nik,
        email,
        phone,
        address,
        category,
        chronology,
        status: 'Verifikasi',
        statusRemarks: 'Ditarik secara otomatis dari respon Google Form terintegrasi.',
        createdAt: resp.createTime || new Date().toISOString(),
        updatedAt: resp.lastSubmittedTime || new Date().toISOString(),
        assignedLawyer: 'Belum Ditunjuk',
        evidenceFileName: 'Form_Response_Attachment.pdf',
        evidenceFileSize: '1.0 MB'
      });
    });

    return importedRequests;
  } catch (err) {
    console.error('fetchGoogleFormResponses error:', err);
    return [];
  }
};

/**
 * Sends a notification email on behalf of the user via the Gmail API.
 */
export const sendGmailNotification = async (
  accessToken: string,
  to: string,
  subject: string,
  body: string
): Promise<{ id: string; threadId: string }> => {
  if (!accessToken) {
    throw new Error('Akun Google Workspace belum terhubung.');
  }
  if (!to) {
    throw new Error('Email penerima wajib diisi.');
  }

  // Generate the RFC 2822 email format
  const emailLines = [
    `To: ${to}`,
    `Subject: ${subject}`,
    'MIME-Version: 1.0',
    'Content-Type: text/plain; charset="UTF-8"',
    'Content-Transfer-Encoding: 7bit',
    '',
    body
  ];
  const emailString = emailLines.join('\r\n');

  // Base64url encode the string safely for UTF-8 compatibility
  const encodedEmail = btoa(unescape(encodeURIComponent(emailString)))
    .replace(/\+/g, '-')
    .replace(/\//g, '_')
    .replace(/=+$/, '');

  const res = await fetch('https://gmail.googleapis.com/gmail/v1/users/me/messages/send', {
    method: 'POST',
    headers: {
      'Authorization': `Bearer ${accessToken}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      raw: encodedEmail,
    }),
  });

  if (!res.ok) {
    const errTxt = await getErrorText(res);
    throw new Error(`Gmail API sending failed: ${errTxt}`);
  }

  return await res.json();
};

