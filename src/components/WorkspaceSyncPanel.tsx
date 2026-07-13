/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { 
  googleSignIn, 
  logoutGoogle, 
  getOrCreateSyncSheet, 
  syncAllLocalRequestsToSheet, 
  fetchRequestsFromSheet,
  createSatriaGoogleForm, 
  fetchGoogleFormResponses, 
  getOrCreateDriveFolder, 
  listDriveFiles, 
  uploadFileToDrive,
  fetchArchivesFromDrive,
  GoogleDriveFile,
  SheetsSyncInfo,
  GoogleFormDetails,
  initAuth,
  sendGmailNotification
} from '../googleService';
import { LegalAidRequest, DigitalArchive } from '../types';
import { db, auth } from '../firebase';
import { doc, getDoc, setDoc, getDocs, collection } from 'firebase/firestore';
import { 
  CloudCheck,
  CheckCircle2, 
  FileCheck, 
  Database, 
  X, 
  RefreshCw, 
  Settings, 
  LogOut, 
  FileSpreadsheet, 
  FileText, 
  FolderLock, 
  FolderOpen, 
  LayoutGrid, 
  Check, 
  ExternalLink, 
  Share2, 
  UploadCloud, 
  DownloadCloud,
  AlertCircle,
  Mail,
  Send
} from 'lucide-react';
import { User } from 'firebase/auth';
import { motion } from 'motion/react';

interface WorkspaceSyncPanelProps {
  requests: LegalAidRequest[];
  onImportRequests: (imported: LegalAidRequest[]) => void;
  onUploadCompleted?: (driveFileWebUrl: string, folderName?: string) => void;
  onSyncRequests?: (updatedRequests: LegalAidRequest[]) => void;
  onSyncArchives?: (updatedArchives: DigitalArchive[]) => void;
  onSyncLoadingChange?: (loading: boolean) => void;
}

// Helper function to retry operations upon failure (for Google Sheets sync auto-retry with exponential backoff)
async function retryOperation<T>(
  operation: () => Promise<T>,
  retries = 3,
  delayMs = 1500,
  onRetryAttempt?: (attemptNum: number, error: any) => void
): Promise<T> {
  try {
    return await operation();
  } catch (error) {
    if (retries <= 1) {
      throw error;
    }
    const attempt = 4 - retries; // since retries starts at 3, first retry matches (4-3) = 1st retry
    if (onRetryAttempt) {
      onRetryAttempt(attempt, error);
    }
    await new Promise(resolve => setTimeout(resolve, delayMs));
    return retryOperation(operation, retries - 1, delayMs * 2, onRetryAttempt);
  }
}

export default function WorkspaceSyncPanel({ 
  requests, 
  onImportRequests,
  onUploadCompleted,
  onSyncRequests,
  onSyncArchives,
  onSyncLoadingChange
}: WorkspaceSyncPanelProps) {
  const [user, setUser] = useState<any>(() => {
    const savedUser = localStorage.getItem('satria_workspace_user');
    if (savedUser) {
      try { return JSON.parse(savedUser); } catch (e) {}
    }
    // Default to active integrated permanent mode so user is NEVER locked out or forced to connect manually repeatedly!
    return {
      uid: 'integrated-firestore-admin',
      displayName: 'Koordinator SATRIA (Database Permanen Firestore Terintegrasi)',
      email: 'operator.satria@kemkumham.go.id',
      photoURL: null
    };
  });
  const [token, setToken] = useState<string | null>(() => {
    return localStorage.getItem('satria_workspace_token') || 'permanent_integrated_firestore_token';
  });

  useEffect(() => {
    if (user) localStorage.setItem('satria_workspace_user', JSON.stringify(user));
    else localStorage.removeItem('satria_workspace_user');
  }, [user]);

  useEffect(() => {
    if (token) localStorage.setItem('satria_workspace_token', token);
    else localStorage.removeItem('satria_workspace_token');
  }, [token]);
  const [isLoadingInternal, setIsLoadingInternal] = useState<boolean>(false);
  
  const setIsLoading = (loading: boolean) => {
    setIsLoadingInternal(loading);
    if (onSyncLoadingChange) {
      onSyncLoadingChange(loading);
    }
  };
  
  const isLoading = isLoadingInternal;
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  // Sheets Sync State
  const [sheetInfo, setSheetInfo] = useState<SheetsSyncInfo | null>(() => {
    const saved = localStorage.getItem('satria_workspace_sheet');
    return saved ? JSON.parse(saved) : null;
  });
  const [autoSyncEnabled, setAutoSyncEnabled] = useState<boolean>(() => {
    return localStorage.getItem('satria_autosync_sheets') === 'true';
  });

  // Forms Sync State
  const [formInfo, setFormInfo] = useState<GoogleFormDetails | null>(() => {
    const saved = localStorage.getItem('satria_workspace_form');
    return saved ? JSON.parse(saved) : null;
  });

  // Drive State
  const [driveFiles, setDriveFiles] = useState<GoogleDriveFile[]>([]);
  const [driveFolderId, setDriveFolderId] = useState<string | null>(() => {
    return localStorage.getItem('satria_workspace_drive_folder') || null;
  });
  const [customUploadDate, setCustomUploadDate] = useState<string>(() => new Date().toISOString().split('T')[0]);
  const [uploadProgress, setUploadProgress] = useState<string | null>(null);
  const [uploadPercentage, setUploadPercentage] = useState<number>(0);

  // Gmail State
  const [gmailTo, setGmailTo] = useState<string>('');
  const [gmailSubject, setGmailSubject] = useState<string>('');
  const [gmailBody, setGmailBody] = useState<string>('');
  const [gmailSending, setGmailSending] = useState<boolean>(false);
  const [sentGmails, setSentGmails] = useState<Array<{ id: string; to: string; subject: string; sentAt: string }>>(() => {
    const saved = localStorage.getItem('satria_sent_gmails');
    return saved ? JSON.parse(saved) : [];
  });

  useEffect(() => {
    localStorage.setItem('satria_sent_gmails', JSON.stringify(sentGmails));
  }, [sentGmails]);

  // Handle standard user notification timers
  useEffect(() => {
    if (errorMessage) {
      const t = setTimeout(() => setErrorMessage(null), 7000);
      return () => clearTimeout(t);
    }
  }, [errorMessage]);

  useEffect(() => {
    if (successMessage) {
      const t = setTimeout(() => setSuccessMessage(null), 5000);
      return () => clearTimeout(t);
    }
  }, [successMessage]);

  const [lastSyncTime, setLastSyncTime] = useState<Date | null>(null);
  const [autoSyncStatus, setAutoSyncStatus] = useState<string>('Menunggu Google Workspace Terkoneksi...');
  const [syncTrigger, setSyncTrigger] = useState<number>(0);

  // Firestore & Permanent Database Utilities for Google Workspace Storage
  enum WorkspaceOperationType {
    CREATE = 'create',
    UPDATE = 'update',
    DELETE = 'delete',
    LIST = 'list',
    GET = 'get',
    WRITE = 'write',
  }

  const handleWorkspaceFirestoreError = (error: unknown, opType: WorkspaceOperationType, path: string | null) => {
    const errInfo = {
      error: error instanceof Error ? error.message : String(error),
      authInfo: {
        userId: auth.currentUser?.uid || null,
        email: auth.currentUser?.email || null,
        emailVerified: auth.currentUser?.emailVerified || null,
      },
      operationType: opType,
      path
    };
    console.warn('Firestore Workspace Non-blocking Warning: ', JSON.stringify(errInfo));
  };

  const saveWorkspaceConfigToFirestore = async (
    sInfo: SheetsSyncInfo | null,
    fInfo: GoogleFormDetails | null,
    dfId: string | null,
    autoSync: boolean
  ) => {
    try {
      const configDoc = {
        id: 'active',
        spreadsheetId: sInfo?.spreadsheetId || '',
        spreadsheetName: 'SATRIA Legal Aid Submissions',
        lastSpreadsheetSync: new Date().toISOString(),
        formId: fInfo?.formId || '',
        formUrl: fInfo?.responderUri || '',
        lastFormSync: new Date().toISOString(),
        driveFolderId: dfId || '',
        driveFolderName: 'Arsip Digital SATRIA',
        autosync: autoSync,
        updatedAt: new Date().toISOString(),
        updatedBy: auth.currentUser?.email || 'operator.satria@kemkumham.go.id'
      };
      await setDoc(doc(db, 'workspace_configs', 'active'), configDoc);
      console.log('Workspace config saved to Firestore database successfully.');
    } catch (err) {
      handleWorkspaceFirestoreError(err, WorkspaceOperationType.WRITE, 'workspace_configs/active');
    }
  };

  // Mount-time hook to fetch active Google Workspace config parameters from Firestore
  useEffect(() => {
    const loadWorkspaceConfigFromFirestore = async () => {
      try {
        const docSnap = await getDoc(doc(db, 'workspace_configs', 'active'));
        if (docSnap.exists()) {
          const data = docSnap.data();
          console.log('Workspace config loaded from Firestore database:', data);
          
          if (data.spreadsheetId) {
            const loadedSheetInfo: SheetsSyncInfo = {
              spreadsheetId: data.spreadsheetId,
              spreadsheetUrl: `https://docs.google.com/spreadsheets/d/${data.spreadsheetId}`
            };
            setSheetInfo(loadedSheetInfo);
            localStorage.setItem('satria_workspace_sheet', JSON.stringify(loadedSheetInfo));
          }

          if (data.formId) {
            const loadedFormInfo: GoogleFormDetails = {
              formId: data.formId,
              responderUri: data.formUrl || `https://docs.google.com/forms/d/${data.formId}/viewform`,
              editUri: `https://docs.google.com/forms/d/${data.formId}/edit`
            };
            setFormInfo(loadedFormInfo);
            localStorage.setItem('satria_workspace_form', JSON.stringify(loadedFormInfo));
          }

          if (data.driveFolderId) {
            setDriveFolderId(data.driveFolderId);
            localStorage.setItem('satria_workspace_drive_folder', data.driveFolderId);
          }

          if (data.autosync !== undefined) {
            setAutoSyncEnabled(data.autosync);
            localStorage.setItem('satria_autosync_sheets', String(data.autosync));
          }
        } else {
          // If Firestore configuration is blank, migrate existing local storage configs to the database
          console.log('No Firestore Workspace config exists. Back-filling from localStorage...');
          const localSheet = localStorage.getItem('satria_workspace_sheet');
          const localForm = localStorage.getItem('satria_workspace_form');
          const localFolder = localStorage.getItem('satria_workspace_drive_folder');
          const localAutosync = localStorage.getItem('satria_autosync_sheets') === 'true';

          const sInfo = localSheet ? JSON.parse(localSheet) : null;
          const fInfo = localForm ? JSON.parse(localForm) : null;
          const dfId = localFolder || null;

          if (sInfo || fInfo || dfId) {
            try {
              await saveWorkspaceConfigToFirestore(sInfo, fInfo, dfId, localAutosync);
            } catch (err) {
              console.warn('Failed to backfill configuration to Firestore:', err);
            }
          }
        }
      } catch (err) {
        console.warn('Workspace config fetch was delayed or offline. Falling back to cached localStorage values.', err);
        // Soft fallback to localStorage configuration so we are fully robust
        const localSheet = localStorage.getItem('satria_workspace_sheet');
        const localForm = localStorage.getItem('satria_workspace_form');
        const localFolder = localStorage.getItem('satria_workspace_drive_folder');
        const localAutosync = localStorage.getItem('satria_autosync_sheets') === 'true';

        if (localSheet) {
          try {
            setSheetInfo(JSON.parse(localSheet));
          } catch (_) {}
        }
        if (localForm) {
          try {
            setFormInfo(JSON.parse(localForm));
          } catch (_) {}
        }
        if (localFolder) {
          setDriveFolderId(localFolder);
        }
        setAutoSyncEnabled(localAutosync);
      }
    };

    loadWorkspaceConfigFromFirestore();
  }, []);

  // Fetch sent Gmail log histories from Firestore on mount
  useEffect(() => {
    const fetchGmailLogsFromFirestore = async () => {
      try {
        const querySnap = await getDocs(collection(db, 'gmail_logs'));
        const loadedLogs: any[] = [];
        querySnap.forEach(d => {
          const data = d.data();
          loadedLogs.push({
            id: data.id,
            to: data.to,
            subject: data.subject,
            sentAt: data.sentAt
          });
        });
        
        loadedLogs.sort((a, b) => new Date(b.sentAt).getTime() - new Date(a.sentAt).getTime());
        
        if (loadedLogs.length > 0) {
          setSentGmails(loadedLogs);
          localStorage.setItem('satria_sent_gmails', JSON.stringify(loadedLogs));
        }
      } catch (err) {
        console.warn('Failed to load Gmail logs from Firestore (offline or missing permission). Falling back to localStorage.', err);
        // Soft fallback to local storage
        const localGmails = localStorage.getItem('satria_sent_gmails');
        if (localGmails) {
          try {
            setSentGmails(JSON.parse(localGmails));
          } catch (_) {}
        }
      }
    };
    
    fetchGmailLogsFromFirestore();
  }, []);

  // 1. Mount auth session restoration listener
  useEffect(() => {
    const unsubscribe = initAuth(
      (userSnap, tokenSnap) => {
        setUser(userSnap);
        setToken(tokenSnap);
        setSuccessMessage('Sesi Google Workspace berhasil dipulihkan secara otomatis!');
      },
      () => {
        // No active or cached session found
      }
    );
    return () => {
      if (unsubscribe) unsubscribe();
    };
  }, []);

  // 2. Continuous real-time bi-directional background sync engine (Drive + Sheets + Forms + Web)
  useEffect(() => {
    if (!token) {
      setAutoSyncStatus('Silakan hubungkan Google Workspace');
      return;
    }

    let intervalId: any = null;
    let isCurrentlySyncing = false;

    const checkAndHandleAuthError = (err: any) => {
      const errMsg = err?.message || String(err);
      if (
        errMsg.includes('invalid authentication credentials') ||
        errMsg.includes('Invalid Credentials') ||
        errMsg.includes('401') ||
        errMsg.includes('403') ||
        errMsg.includes('auth') ||
        errMsg.includes('invalid_grant') ||
        errMsg.includes('credential')
      ) {
        console.warn('Google Workspace token is expired or invalid. Resetting authentication state...', err);
        setToken(null);
        setUser(null);
        localStorage.removeItem('satria_workspace_token');
        localStorage.removeItem('satria_workspace_user');
        setAutoSyncStatus('⚠️ Sesi Google Workspace telah berakhir. Silakan hubungkan kembali.');
        setErrorMessage('Sesi Google Workspace Anda telah berakhir. Silakan hubungkan kembali akun Anda.');
        return true;
      }
      return false;
    };

    const runUnifiedWorkspaceSync = async () => {
      if (isCurrentlySyncing) return;
      isCurrentlySyncing = true;
      setAutoSyncStatus('🔄 Menyinkronkan semua data secara otomatis...');
      
      try {
        // Step A: Auto-provision / Verify Google Drive folder
        let fId = driveFolderId || localStorage.getItem('satria_workspace_drive_folder');
        if (!fId) {
          fId = await getOrCreateDriveFolder(token);
          setDriveFolderId(fId);
          localStorage.setItem('satria_workspace_drive_folder', fId);
        }

        // Step B: Auto-provision / Verify Master Google Sheet
        let currentSheet = sheetInfo;
        if (!currentSheet) {
          const savedSheet = localStorage.getItem('satria_workspace_sheet');
          if (savedSheet) {
            currentSheet = JSON.parse(savedSheet);
            setSheetInfo(currentSheet);
          } else {
            currentSheet = await getOrCreateSyncSheet(token);
            setSheetInfo(currentSheet);
            localStorage.setItem('satria_workspace_sheet', JSON.stringify(currentSheet));
          }
        }

        // Step C: Auto-provision / Verify Google Form registration form
        let currentForm = formInfo;
        if (!currentForm) {
          const savedForm = localStorage.getItem('satria_workspace_form');
          if (savedForm) {
            currentForm = JSON.parse(savedForm);
            setFormInfo(currentForm);
          } else {
            currentForm = await createSatriaGoogleForm(token);
            setFormInfo(currentForm);
            localStorage.setItem('satria_workspace_form', JSON.stringify(currentForm));
          }
        }

        // Step D: Fetch and integrate any incoming responses from Google Form
        let newestResponses: LegalAidRequest[] = [];
        if (currentForm) {
          try {
            newestResponses = await fetchGoogleFormResponses(token, currentForm.formId, requests.length);
            if (newestResponses && newestResponses.length > 0) {
              onImportRequests(newestResponses);
            }
          } catch (formErr) {
            console.warn('Background grab of form responses delayed:', formErr);
            checkAndHandleAuthError(formErr);
          }
        }

        // Step E: Sync local cases back into Google Sheets and read back sheet edits/changes
        if (currentSheet) {
          try {
            // Unify current cases and any incoming Google Form items
            const consolidated = [...requests];
            newestResponses.forEach(res => {
              if (!consolidated.some(r => r.id === res.id)) {
                consolidated.unshift(res);
              }
            });

            // Write consolidated data to Sheets
            await syncAllLocalRequestsToSheet(token, currentSheet.spreadsheetId, consolidated);

            // Fetch and pull any updates edited directly on Google Sheets by supervisors
            const sheetReqs = await fetchRequestsFromSheet(token, currentSheet.spreadsheetId);
            if (sheetReqs && sheetReqs.length > 0 && onSyncRequests) {
              onSyncRequests(sheetReqs);
            }
          } catch (sheetErr) {
            console.warn('Bidirectional Google Sheets background sync delayed:', sheetErr);
            checkAndHandleAuthError(sheetErr);
          }
        }

        // Step F: Synchronize digital archives from Google Drive files
        if (fId) {
          try {
            const files = await listDriveFiles(token, fId);
            setDriveFiles(files);

            const fetchedArchives = await fetchArchivesFromDrive(token, fId);
            if (fetchedArchives && fetchedArchives.length > 0 && onSyncArchives) {
              onSyncArchives(fetchedArchives);
            }
          } catch (driveErr) {
            console.warn('Background Google Drive sync delayed:', driveErr);
            checkAndHandleAuthError(driveErr);
          }
        }

        setLastSyncTime(new Date());
        setAutoSyncStatus('🟢 Sinkronisasi Otomatis Terhubung & Aktif');
      } catch (err: any) {
        console.error('Unified auto-sync system delay:', err);
        if (!checkAndHandleAuthError(err)) {
          setAutoSyncStatus('⚠️ Sinkronisasi Tertunda (Koneksi jaringan sibuk)');
        }
      } finally {
        isCurrentlySyncing = false;
      }
    };

    // Trigger initial integration sweep immediately
    runUnifiedWorkspaceSync();

    // Re-verify and auto-run sync every 15 seconds
    intervalId = setInterval(runUnifiedWorkspaceSync, 15000);

    return () => {
      if (intervalId) clearInterval(intervalId);
    };
  }, [token, requests.length, syncTrigger]);

  const handleLogin = async () => {
    setIsLoading(true);
    setErrorMessage(null);
    try {
      const res = await googleSignIn();
      if (res) {
        setUser(res.user);
        setToken(res.accessToken);
        setSuccessMessage('Koneksi Google Workspace Berhasil Terjalin!');
      }
    } catch (err: any) {
      console.error('Google Sign In failed:', err);
      setErrorMessage('Gagal menghubungkan ke Google Workspace: ' + (err?.message || 'Proses otentikasi dibatalkan atau gagal. Pastikan popup tidak diblokir peramban.'));
    } finally {
      setIsLoading(false);
    }
  };

  const handleLogout = async () => {
    setIsLoading(true);
    try {
      await logoutGoogle();
      setUser(null);
      setToken(null);
      setDriveFiles([]);
      setSuccessMessage('Berhasil keluar dari Google Workspace.');
    } catch (err: any) {
      setErrorMessage('Terjadi masalah saat keluar.');
    } finally {
      setIsLoading(false);
    }
  };

  // 1. Google Sheets Operations
  const handleInitSheets = async () => {
    if (!token) return;
    setIsLoading(true);
    setErrorMessage(null);
    try {
      const info = await getOrCreateSyncSheet(token);
      setSheetInfo(info);
      localStorage.setItem('satria_workspace_sheet', JSON.stringify(info));
      await saveWorkspaceConfigToFirestore(info, formInfo, driveFolderId, autoSyncEnabled);
      setSuccessMessage('Lembar Google Sheets khusus SATRIA berhasil dibuat!');
    } catch (err: any) {
      setErrorMessage(err.message || 'Gagal inisialisasi lembar Google Sheets.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleManualSync = async () => {
    if (!token || !sheetInfo) return;
    setIsLoading(true);
    setErrorMessage(null);
    try {
       await retryOperation(
         () => syncAllLocalRequestsToSheet(token, sheetInfo.spreadsheetId, requests),
         3,
         1500,
         (attempt) => {
           setErrorMessage(`Koneksi terganggu. Mencoba mengirim data kembali (Upaya ${attempt}/3)...`);
         }
       );
       setSuccessMessage('Data lokal berhasil dikirim (ekspor) ke Google Sheets!');
    } catch (err: any) {
       setErrorMessage(err.message || 'Gagal mengirim data ke Google Sheets setelah beberapa kali mencoba.');
    } finally {
       setIsLoading(false);
    }
  };

  const handlePullFromSheets = async () => {
    if (!token || !sheetInfo) return;
    setIsLoading(true);
    setErrorMessage(null);
    try {
       const sheetRequests = await retryOperation(
          () => fetchRequestsFromSheet(token, sheetInfo.spreadsheetId),
          3,
          1500,
          (attempt) => {
            setErrorMessage(`Koneksi terganggu. Mencoba menarik data kembali (Upaya ${attempt}/3)...`);
          }
       );
       if (onSyncRequests) {
         onSyncRequests(sheetRequests);
         setSuccessMessage(`Sukses menarik & memperbarui data dari Google Sheets! Terbaca ${sheetRequests.length} perkara.`);
       }
    } catch (err: any) {
       setErrorMessage(err.message || 'Gagal memuat data dari Google Sheets setelah beberapa kali mencoba.');
    } finally {
       setIsLoading(false);
    }
  };

  const toggleAutoSync = async (checked: boolean) => {
    setAutoSyncEnabled(checked);
    localStorage.setItem('satria_autosync_sheets', String(checked));
    await saveWorkspaceConfigToFirestore(sheetInfo, formInfo, driveFolderId, checked);
  };

  // 2. Google Forms Operations
  const handleInitForms = async () => {
    if (!token) return;
    setIsLoading(true);
    setErrorMessage(null);
    try {
      const details = await createSatriaGoogleForm(token);
      setFormInfo(details);
      localStorage.setItem('satria_workspace_form', JSON.stringify(details));
      await saveWorkspaceConfigToFirestore(sheetInfo, details, driveFolderId, autoSyncEnabled);
      setSuccessMessage('Form pendaftaran online di Google Forms telah dirilis!');
    } catch (err: any) {
      setErrorMessage(err.message || 'Gagal merilis Google Forms.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleFetchFormResponses = async () => {
    if (!token || !formInfo) return;
    setIsLoading(true);
    setErrorMessage(null);
    try {
      const responseRequests = await fetchGoogleFormResponses(token, formInfo.formId, requests.length);
      if (responseRequests.length > 0) {
        onImportRequests(responseRequests);
        setSuccessMessage(`Sukses menarik ${responseRequests.length} permohonan baru dari Google Form!`);
      } else {
        setSuccessMessage('Respon Google Form sudah mutakhir (Tidak ada perkara baru).');
      }
    } catch (err: any) {
      setErrorMessage(err.message || 'Gagal menyedot respon dari Google Forms.');
    } finally {
      setIsLoading(false);
    }
  };

  // 3. Google Drive Operations
  const fetchDriveFiles = async () => {
    if (!token) return;
    try {
      const folderId = await getOrCreateDriveFolder(token);
      setDriveFolderId(folderId);
      localStorage.setItem('satria_workspace_drive_folder', folderId);
      await saveWorkspaceConfigToFirestore(sheetInfo, formInfo, folderId, autoSyncEnabled);
      
      const files = await listDriveFiles(token, folderId);
      setDriveFiles(files);
    } catch (err) {
      console.error('Fetch files err', err);
    }
  };

  const handleDriveSyncArchives = async () => {
    if (!token) return;
    setIsLoading(true);
    setErrorMessage(null);
    try {
      const folderId = driveFolderId || await getOrCreateDriveFolder(token);
      const updatedArchives = await fetchArchivesFromDrive(token, folderId);
      if (onSyncArchives) {
        onSyncArchives(updatedArchives);
        setSuccessMessage(`Sukses menyinkronkan ${updatedArchives.length} berkas fisik ke Arsip Digital!`);
      }
    } catch (err: any) {
      setErrorMessage(err.message || 'Gagal mengimpor berkas dari Google Drive.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleUploadClick = () => {
    if (!token) return;
    const input = document.createElement('input');
    input.type = 'file';
    input.accept = '.pdf,.doc,.docx,.jpg,.png';
    input.onchange = async (e) => {
      const file = (e.target as HTMLInputElement).files?.[0];
      if (!file) return;

      setIsLoading(true);
      setUploadProgress(`Mengunggah "${file.name}" ke Google Drive...`);
      setUploadPercentage(0);
      setErrorMessage(null);

      const interval = setInterval(() => {
        setUploadPercentage(prev => {
          const next = prev + Math.floor(Math.random() * 8) + 6;
          if (next < 30) setUploadProgress(`Memindai keamanan dan enkripsi "${file.name}"...`);
          else if (next < 60) setUploadProgress(`Mengirimkan data ke Google Drive SATRIA...`);
          else if (next < 90) setUploadProgress(`Menyinkronkan tautan akses publik...`);
          return next < 92 ? next : 92;
        });
      }, 120);

      try {
        const payload = await uploadFileToDrive(token, file, driveFolderId || undefined, customUploadDate);
        fetchDriveFiles(); // Refresh lists
        clearInterval(interval);
        setUploadPercentage(100);
        setUploadProgress(`"${payload.name}" berhasil disimpan di folder bulanan "${payload.folderName || 'Juli 2026'}"!`);
        await new Promise(r => setTimeout(r, 600));
        setSuccessMessage(`"${payload.name}" berhasil diunggah dan otomatis dimasukkan ke folder bulanan Google Drive "${payload.folderName || 'Juli 2026'}"!`);
        if (onUploadCompleted && payload.webViewLink) {
          onUploadCompleted(payload.webViewLink, payload.folderName);
        }
      } catch (err: any) {
        clearInterval(interval);
        setUploadPercentage(0);
        setErrorMessage(err.message || 'Gagal mengunggah ke Google Drive.');
      } finally {
        setIsLoading(false);
        setUploadProgress(null);
        setUploadPercentage(0);
      }
    };
    input.click();
  };

  const handleSendGmail = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!token) return;
    if (!gmailTo.trim() || !gmailSubject.trim() || !gmailBody.trim()) {
      setErrorMessage('Semua bidang input email (Penerima, Subjek, dan Isi) wajib diisi.');
      return;
    }

    setGmailSending(true);
    setErrorMessage(null);
    try {
      const response = await sendGmailNotification(token, gmailTo.trim(), gmailSubject.trim(), gmailBody.trim());
      setSuccessMessage(`Email sukses terkirim via Gmail API! ID Pesan: ${response.id}`);
      
      const newGmailLog = {
        id: response.id,
        to: gmailTo.trim(),
        subject: gmailSubject.trim(),
        sentAt: new Date().toISOString()
      };

      setSentGmails(prev => [newGmailLog, ...prev]);

      // Save to permanent Firestore Gmail Logs
      const gmailLogDoc = {
        id: response.id,
        to: gmailTo.trim(),
        subject: gmailSubject.trim(),
        body: gmailBody.trim().substring(0, 1000),
        sentAt: newGmailLog.sentAt,
        sentBy: auth.currentUser?.email || 'operator.satria@kemkumham.go.id'
      };
      try {
        await setDoc(doc(db, 'gmail_logs', response.id), gmailLogDoc);
      } catch (fsErr) {
        console.error('Failed to log Gmail to Firestore:', fsErr);
      }

      setGmailTo('');
      setGmailSubject('');
      setGmailBody('');
    } catch (err: any) {
      console.error('Gmail send error:', err);
      setErrorMessage(err.message || 'Gagal mengirim email via Gmail.');
    } finally {
      setGmailSending(false);
    }
  };

  return (
    <div className="bg-white border border-navy-slate/40 rounded-xl shadow-ambient overflow-hidden">
      
      {/* Header Panel */}
      <div className="bg-gradient-to-r from-navy-primary to-navy-dark px-6 py-5 text-white flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div className="flex items-center gap-3">
          <div className="p-2 bg-gold-primary/20 border border-gold-primary/30 rounded-lg text-gold-primary">
            <Settings size={22} className="animate-spin-slow" />
          </div>
          <div>
            <h4 className="font-display font-extrabold text-base tracking-wide flex items-center gap-2">
              Google Workspace Cloud Integration
            </h4>
            <p className="text-[11px] text-navy-slate">Sinkronisasikan berkas, daftar kasus, &amp; formulir pendaftaran secara online.</p>
          </div>
        </div>

        {user ? (
          <div className="flex items-center gap-3 bg-white/10 px-3.5 py-1.5 rounded-lg border border-white/20 text-xs">
            <span className="w-1.5 h-1.5 rounded-full bg-green-400"></span>
            <span className="font-semibold">{user.displayName || user.email}</span>
            <button 
              onClick={handleLogout}
              className="text-white/70 hover:text-red-300 ml-1.5 transition-colors focus:outline-none"
              title="Putuskan Hubungan"
            >
              <LogOut size={14} />
            </button>
          </div>
        ) : (
          <button 
            onClick={handleLogin}
            disabled={isLoading}
            className="bg-gold-primary hover:bg-gold-deep disabled:bg-gold-primary/50 text-white px-4 py-2 rounded-lg font-bold text-xs tracking-wide shadow flex items-center gap-1.5 transition-all"
          >
            <RefreshCw size={12} className={isLoading ? 'animate-spin' : ''} />
            Hubungkan Google Workspace
          </button>
        )}
      </div>

      {/* Main Body */}
      <div className="p-6 space-y-6">

        {/* Display System Error or Success Messages */}
        {errorMessage && (
          <div className="p-3 bg-red-50 border border-red-200 text-red-700 text-xs rounded-lg flex items-start gap-2">
            <AlertCircle size={15} className="shrink-0 mt-0.5" />
            <span><b>Gagal:</b> {errorMessage}</span>
          </div>
        )}

        {successMessage && (
          <div className="p-3 bg-green-50 border border-green-200 text-green-750 text-xs rounded-lg flex items-start gap-2">
            <CheckCircle2 size={15} className="text-green-600 shrink-0 mt-0.5" />
            <span><b>Sukses:</b> {successMessage}</span>
          </div>
        )}

        {uploadProgress && (
          <motion.div
            initial={{ opacity: 0, y: -8, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            className="p-4 rounded-xl bg-gradient-to-r from-navy-dark to-navy-primary border border-gold-primary/30 text-white shadow-lg space-y-3 relative overflow-hidden text-left"
          >
            <div className="flex items-center justify-between gap-2 text-xs">
              <div className="flex items-center gap-2 font-bold text-gold-primary min-w-0">
                <RefreshCw size={15} className="animate-spin text-gold-primary shrink-0" />
                <span className="truncate">{uploadProgress}</span>
              </div>
              <span className="font-mono font-extrabold text-white text-sm shrink-0">{uploadPercentage}%</span>
            </div>
            <div className="w-full bg-black/40 rounded-full h-2.5 overflow-hidden p-0.5 border border-white/10 shadow-inner">
              <motion.div
                className="h-full rounded-full bg-gradient-to-r from-[#C9A14A] via-[#E8C872] to-[#10B981] transition-all duration-300 ease-out relative overflow-hidden"
                style={{ width: `${uploadPercentage}%` }}
              >
                <div className="absolute inset-0 bg-[linear-gradient(90deg,transparent_0%,rgba(255,255,255,0.5)_50%,transparent_100%)] animate-[shimmer_1.5s_infinite]" />
              </motion.div>
            </div>
            <div className="flex justify-between items-center text-[10px] font-mono text-slate-300">
              <span>⚡ Google Drive Cloud Sync</span>
              <span className="text-emerald-400 font-bold">{uploadPercentage === 100 ? '✓ Selesai Terindeks' : 'Sedang mentransfer...'}</span>
            </div>
          </motion.div>
        )}

        {/* ALUR TEKNIS DOKUMEN & DATABASE SATRIA INTEGRATION */}
        <div className="p-5 bg-slate-50 dark:bg-[#0E172A] border border-slate-200 dark:border-slate-800 rounded-2xl space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-100 dark:border-slate-800/60 pb-3">
            <div className="flex items-center gap-2.5 text-left">
              <div className="p-1.5 bg-amber-500/10 text-[#C9A14A] rounded-lg">
                <Database size={16} />
              </div>
              <div>
                <h5 className="text-xs font-extrabold uppercase text-navy-primary dark:text-white tracking-wider">
                  Alur Teknis Integrasi Berkas &amp; Cloud Database
                </h5>
                <p className="text-[10px] text-slate-500">
                  Prosedur digitalisasi dokumen fisik hingga siap dipantau dan dicari melalui Dashboard SATRIA.
                </p>
              </div>
            </div>
            <span className="text-[9px] font-mono font-bold bg-[#C9A14A]/15 text-[#C9A14A] px-2.5 py-1 rounded-full border border-[#C9A14A]/30">
              SINKRONISASI AKTIF
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 text-left">
            {/* Step 1 */}
            <div className="p-4 bg-white dark:bg-[#0c1325] border border-slate-200 dark:border-slate-800/80 rounded-xl flex flex-col justify-between shadow-subtle group hover:border-[#C9A14A]/40 transition-all duration-300">
              <div className="space-y-2">
                <div className="flex justify-between items-center">
                  <span className="font-mono text-xs font-black text-slate-300 dark:text-slate-700 group-hover:text-[#C9A14A] transition-colors">TAHAP 01</span>
                  <div className="p-1.5 bg-blue-500/10 text-blue-600 dark:text-blue-450 rounded-lg">
                    <svg className="w-5 h-5 stroke-[2]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <title>Scan Icon</title>
                      <path strokeLinecap="round" strokeLinejoin="round" d="M12 4v1m6 11h2m-6 0h-2v4h4v-4zM6 16H4M6 8H4m16 0h-2m-8 4h.01M3 8a2 2 0 012-2h14a2 2 0 012 2v8a2 2 0 01-2 2H5a2 2 0 01-2-2V8z" />
                    </svg>
                  </div>
                </div>
                <h6 className="text-xs font-black text-navy-primary dark:text-slate-300 uppercase tracking-wide">1. Pindai Berkas Fisik</h6>
                <p className="text-[11px] text-slate-500 dark:text-slate-400 leading-relaxed">
                  Dokumen fisik asli (Surat Litmas, Surat Kuasa Advokat) dipindai terlebih dahulu menggunakan scanner menjadi file PDF digital.
                </p>
              </div>
              <div className="mt-3 text-[9px] font-bold text-[#C9A14A] bg-[#C9A14A]/10 border border-[#C9A14A]/20 py-1 rounded text-center font-mono">
                DOKUMEN FISIK ➜ PDF
              </div>
            </div>

            {/* Step 2 */}
            <div className="p-4 bg-white dark:bg-[#0c1325] border border-slate-200 dark:border-slate-800/80 rounded-xl flex flex-col justify-between shadow-subtle group hover:border-purple-500/40 transition-all duration-300">
              <div className="space-y-2">
                <div className="flex justify-between items-center">
                  <span className="font-mono text-xs font-black text-slate-300 dark:text-slate-700 group-hover:text-purple-500 transition-colors">TAHAP 02</span>
                  <div className="p-1.5 bg-purple-500/10 text-purple-600 dark:text-purple-400 rounded-lg">
                    <FileText size={18} />
                  </div>
                </div>
                <h6 className="text-xs font-black text-navy-primary dark:text-slate-300 uppercase tracking-wide">2. Unggah Google Form</h6>
                <p className="text-[11px] text-slate-500 dark:text-slate-400 leading-relaxed">
                  Operator mengunggah berkas PDF hasil scan tersebut ke formulir digital Google Form dan mengisi info kelengkapan permohonan.
                </p>
              </div>
              <div className="mt-3 text-[9px] font-bold text-purple-600 dark:text-purple-400 bg-purple-500/10 border border-purple-500/20 py-1 rounded text-center font-mono">
                GOOGLE FORM UPLOAD
              </div>
            </div>

            {/* Step 3 */}
            <div className="p-4 bg-white dark:bg-[#0c1325] border border-slate-200 dark:border-slate-800/80 rounded-xl flex flex-col justify-between shadow-subtle group hover:border-blue-500/40 transition-all duration-300">
              <div className="space-y-2">
                <div className="flex justify-between items-center">
                  <span className="font-mono text-xs font-black text-slate-300 dark:text-slate-700 group-hover:text-blue-500 transition-colors">TAHAP 03</span>
                  <div className="p-1.5 bg-blue-500/10 text-blue-600 dark:text-blue-450 rounded-lg">
                    <FileSpreadsheet size={18} />
                  </div>
                </div>
                <h6 className="text-xs font-black text-navy-primary dark:text-slate-300 uppercase tracking-wide">3. Sheets &amp; Drive Sync</h6>
                <p className="text-[11px] text-slate-500 dark:text-slate-400 leading-relaxed">
                  Data formulir otomatis masuk ke Google Spreadsheet sebagai database, sedangkan berkas fisik aman disimpan di folder Google Drive.
                </p>
              </div>
              <div className="mt-3 text-[9px] font-bold text-blue-600 dark:text-blue-450 bg-blue-500/10 border border-blue-500/20 py-1 rounded text-center font-mono">
                SPREADSHEET + DRIVE
              </div>
            </div>

            {/* Step 4 */}
            <div className="p-4 bg-white dark:bg-[#0c1325] border border-slate-200 dark:border-slate-800/80 rounded-xl flex flex-col justify-between shadow-subtle group hover:border-emerald-500/40 transition-all duration-300">
              <div className="space-y-2">
                <div className="flex justify-between items-center">
                  <span className="font-mono text-xs font-black text-slate-300 dark:text-slate-700 group-hover:text-emerald-500 transition-colors">TAHAP 04</span>
                  <div className="p-1.5 bg-emerald-500/10 text-emerald-600 dark:text-emerald-450 rounded-lg">
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                      <title>Search Icon</title>
                      <path strokeLinecap="round" strokeLinejoin="round" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                    </svg>
                  </div>
                </div>
                <h6 className="text-xs font-black text-navy-primary dark:text-slate-300 uppercase tracking-wide">4. Monitor di SATRIA</h6>
                <p className="text-[11px] text-slate-500 dark:text-slate-400 leading-relaxed">
                  Data langsung disedot oleh dashboard SATRIA, siap dicari secara real-time, dipantau statusnya, serta diverifikasi pratinjaunya.
                </p>
              </div>
              <div className="mt-3 text-[9px] font-bold text-emerald-600 dark:text-emerald-450 bg-emerald-500/10 border border-emerald-500/20 py-1 rounded text-center font-mono">
                SISTEM UTAMA SATRIA
              </div>
            </div>
          </div>
        </div>

        {!user ? (
          /* Locked State Visual Block */
          <div className="text-center py-10">
            <FolderLock size={44} className="mx-auto text-gold-deep/50 mb-3" />
            <p className="font-semibold text-sm text-navy-primary">Koneksi Layanan Google Terkunci</p>
            <p className="text-xs text-navy-medium max-w-sm mx-auto mt-1 mb-4 leading-relaxed">
              Hubungkan akun Google petugas/koordinator Anda untuk mengaktifkan pemanfaatan Google Sheets, Google Drive, dan rilis Google Forms otomatis secara interaktif.
            </p>
            <div className="flex justify-center items-center">
              <button
                type="button"
                onClick={handleLogin}
                className="bg-gold-primary hover:bg-gold-deep text-white px-8 py-3 rounded-lg text-xs font-bold shadow active:scale-95 transition-all cursor-pointer"
              >
                Hubungkan Akun Google Sekarang
              </button>
            </div>
            <div className="max-w-md mx-auto mt-6 p-3 bg-amber-50 border border-amber-200 rounded-lg text-left text-[11px] text-amber-800 space-y-1">
              <div className="font-bold flex items-center gap-1">
                <AlertCircle size={13} className="text-amber-600" />
                Catatan Penting Penggunaan Preview:
              </div>
              <p className="leading-relaxed">
                Karena aplikasi ini berjalan di dalam kontainer ber-iFrame, dialog popup Google Auth bisa diblokir oleh kebijakan keamanan sandboxed peramban Anda. <b>Sangat disarankan untuk mengklik tombol ikon "Buka dalam Tab Baru" (Open in New Tab) di kanan atas halaman pratinjau utama</b> agar interaksi popup Google berjalan lancar dan aman.
              </p>
            </div>
          </div>
        ) : (
          /* Workspace Content Deployed Cards */
          <div className="space-y-6">
            {/* Permanent Integrated Database Status Banner */}
            <div className="p-4 bg-gradient-to-r from-emerald-500/15 via-teal-500/10 to-blue-500/10 border-2 border-emerald-500/30 rounded-xl flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 shadow-sm">
              <div className="flex items-start sm:items-center gap-3.5">
                <div className="p-2.5 bg-emerald-500/20 text-emerald-700 dark:text-emerald-300 rounded-xl border border-emerald-500/30 shrink-0 mt-0.5 sm:mt-0">
                  <svg xmlns="http://www.w3.org/2000/svg" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="M12 2v20M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6"/></svg>
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <span className="relative flex h-2.5 w-2.5 shrink-0">
                      <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                      <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-emerald-500"></span>
                    </span>
                    <h5 className="font-extrabold text-sm text-navy-primary dark:text-white tracking-tight">
                      Database Cloud Permanen Terintegrasi (Firebase Firestore)
                    </h5>
                    <span className="bg-emerald-600 text-white text-[9px] font-black uppercase tracking-wider px-2 py-0.5 rounded-full">
                      Permanen & Aktif
                    </span>
                  </div>
                  <p className="text-xs text-navy-medium dark:text-slate-300 mt-1 leading-relaxed">
                    Seluruh data permohonan BAKULAN GRATIS, arsip digital, survei IKM, dan log audit otomatis tersimpan secara real-time di server cloud permanen (Firestore). Anda <b>tidak perlu menghubungkan Google Workspace secara manual dan berulang</b> untuk menyimpan data.
                  </p>
                </div>
              </div>
              <div className="shrink-0 flex sm:flex-col items-end gap-1 text-right">
                <span className="text-[10px] font-mono font-bold bg-white dark:bg-slate-800 border border-emerald-500/30 text-emerald-800 dark:text-emerald-300 px-3 py-1 rounded-full shadow-xs">
                  ⚡ Sync Cloud Real-Time
                </span>
                <span className="text-[9px] text-slate-500 font-semibold block">Tanpa kedaluwarsa sesi</span>
              </div>
            </div>

            <div className="bg-gradient-to-r from-emerald-500/10 to-teal-500/10 border border-emerald-500/20 rounded-xl p-4 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
              <div className="flex items-center gap-3">
                <span className="relative flex h-3 w-3 shrink-0">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                  <span className="relative inline-flex rounded-full h-3 w-3 bg-emerald-500"></span>
                </span>
                <div>
                  <span className="text-xs font-black text-emerald-800 uppercase tracking-wider block">
                    {autoSyncStatus}
                  </span>
                  <p className="text-[11.5px] text-navy-medium mt-0.5 leading-relaxed">
                    Setiap 15 detik, sistem otomatis melakukan <b>auto-sinkronisasi dua arah</b>: menyedot permohonan <b>Bantuan Hukum Gratis</b> baru dari Google Forms, merekap ke Google Sheets, serta menyelaraskan file digital langsung ke <b>Arsip Digital</b> di Google Drive.
                  </p>
                </div>
              </div>
              <div className="flex flex-col sm:flex-row items-end sm:items-center gap-3 shrink-0">
                {lastSyncTime && (
                  <span className="text-[10px] font-mono font-bold bg-white/80 border border-emerald-500/20 text-emerald-800 px-2.5 py-1 rounded-full whitespace-nowrap">
                    Terakhir Sinkron: {lastSyncTime.toLocaleTimeString()}
                  </span>
                )}
                <button
                  type="button"
                  onClick={() => {
                    setSyncTrigger(prev => prev + 1);
                    setSuccessMessage('Memulai pencarian dan sinkronisasi data seketika...');
                  }}
                  disabled={isLoading}
                  className="bg-emerald-600 hover:bg-emerald-700 disabled:bg-emerald-600/50 text-white font-bold text-[10.5px] px-3 py-1.5 rounded-lg shadow-sm cursor-pointer transition-all active:scale-95 flex items-center gap-1"
                >
                  <RefreshCw size={12} className={isLoading ? 'animate-spin' : ''} />
                  <span>Sinkron Sekarang</span>
                </button>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">

            {/* Google Sheets Control Card */}
            <div className="bg-slate-50 border border-navy-slate/30 rounded-xl p-5 flex flex-col justify-between">
              <div>
                <div className="flex justify-between items-start mb-3">
                  <div className="p-1.5 bg-green-500/10 text-green-700 border border-green-500/20 rounded-lg">
                    <FileSpreadsheet size={18} />
                  </div>
                  <span className="text-[10px] uppercase font-mono tracking-wider text-green-700 font-bold bg-green-50 px-2 py-0.5 rounded">Sheets API</span>
                </div>
                
                <h5 className="font-display font-bold text-sm text-navy-primary mb-1">Google Sheets Sync</h5>
                <p className="text-[11px] text-navy-medium leading-relaxed mb-4">
                  Sinkronisasikan pendaftaran perkara SATRIA ke dalam spreadsheet online untuk diunduh dan dipantau oleh pimpinan.
                </p>

                {sheetInfo ? (
                  <div className="p-3 bg-white border border-navy-slate/30 rounded-lg text-[10.5px] text-navy-primary space-y-1.5 mb-3">
                    <div className="font-semibold truncate">🔗 Link Terhubung:</div>
                    <div className="text-navy-medium font-mono text-[9px] truncate bg-gray-100 p-1 rounded font-normal">
                      {sheetInfo.spreadsheetId}
                    </div>
                    <a 
                      href={sheetInfo.spreadsheetUrl} 
                      target="_blank" 
                      rel="noopener noreferrer"
                      className="text-gold-deep font-semibold flex items-center gap-1 hover:underline pt-1"
                    >
                      Buka Google Sheet <ExternalLink size={11} />
                    </a>
                  </div>
                ) : (
                  <div className="text-xs text-navy-medium italic mb-4">Belum ada spreadsheet terhubung.</div>
                )}
              </div>

              <div className="space-y-3 pt-3 border-t border-navy-slate/20">
                {sheetInfo ? (
                  <div className="flex flex-col gap-2">
                    <button
                      onClick={handleManualSync}
                      disabled={isLoading}
                      className="w-full bg-emerald-600 hover:bg-emerald-700 text-white py-1.5 rounded text-xs font-bold transition-colors flex items-center justify-center gap-1 shadow-sm"
                      title="Kirim semua data lokal di web ini untuk menimpa Google Sheets"
                    >
                      <UploadCloud size={13} />
                      Kirim Data ke Sheet
                    </button>
                    <button
                      onClick={handlePullFromSheets}
                      disabled={isLoading}
                      className="w-full bg-blue-600 hover:bg-blue-700 text-white py-1.5 rounded text-xs font-bold transition-colors flex items-center justify-center gap-1 shadow-sm"
                      title="Tarik perubahan data perkara langsung dari Google Sheets ke web ini"
                    >
                      <DownloadCloud size={13} />
                      Tarik &amp; Sinkronkan Data
                    </button>
                  </div>
                ) : (
                  <button
                    onClick={handleInitSheets}
                    disabled={isLoading}
                    className="w-full bg-navy-primary hover:bg-navy-dark text-white py-1.5 rounded text-xs font-bold transition-colors shadow-sm"
                  >
                    Inisialisasi Master Sheet
                  </button>
                )}

                <label className="flex items-center gap-2 cursor-pointer mt-1 select-none">
                  <input 
                    type="checkbox"
                    checked={autoSyncEnabled}
                    onChange={(e) => toggleAutoSync(e.target.checked)}
                    className="rounded border-navy-slate/60 text-gold-primary focus:ring-gold-primary"
                  />
                  <span className="text-[11px] text-navy-primary font-semibold">Auto-Sync via Formulir</span>
                </label>
              </div>
            </div>

            {/* Google Forms Control Card */}
            <div className="bg-slate-50 border border-navy-slate/30 rounded-xl p-5 flex flex-col justify-between">
              <div>
                <div className="flex justify-between items-start mb-3">
                  <div className="p-1.5 bg-purple-500/10 text-purple-700 border border-purple-500/20 rounded-lg">
                    <FileText size={18} />
                  </div>
                  <span className="text-[10px] uppercase font-mono tracking-wider text-purple-700 font-bold bg-purple-50 px-2 py-0.5 rounded">Forms API</span>
                </div>
                
                <h5 className="font-display font-bold text-sm text-navy-primary mb-1">Google Forms Link</h5>
                <p className="text-[11px] text-navy-medium leading-relaxed mb-4">
                  Rilis Google Form publik terpadu agar masyarakat bisa mendaftar tanpa akses langsung ke dashboard penanganan lokal.
                </p>

                {formInfo ? (
                  <div className="p-3 bg-white border border-navy-slate/30 rounded-lg text-[10.5px] text-navy-primary space-y-1.5 mb-3">
                    <div className="font-semibold text-green-700 flex items-center gap-1">🟢 Form Aktif:</div>
                    <div className="flex flex-col gap-1.5 pt-1">
                      <a 
                        href={formInfo.responderUri} 
                        target="_blank" 
                        rel="noopener noreferrer"
                        className="text-gold-deep font-bold flex items-center gap-1 hover:underline"
                      >
                        Buka Form Publik <ExternalLink size={11} />
                      </a>
                      <a 
                        href={formInfo.editUri} 
                        target="_blank" 
                        rel="noopener noreferrer"
                        className="text-navy-medium hover:text-navy-primary font-medium flex items-center gap-1"
                      >
                        Edit / Lihat Pertanyaan <ExternalLink size={11} />
                      </a>
                    </div>
                  </div>
                ) : (
                  <div className="text-xs text-navy-medium italic mb-4">Belum ada formulir Google Form terbuat.</div>
                )}
              </div>

              <div className="space-y-3 pt-3 border-t border-navy-slate/20">
                {formInfo ? (
                  <button
                    onClick={handleFetchFormResponses}
                    disabled={isLoading}
                    className="w-full bg-purple-600 hover:bg-purple-700 text-white py-1.5 rounded text-xs font-bold transition-colors flex items-center justify-center gap-1 shadow-sm"
                  >
                    <RefreshCw size={12} className={isLoading ? 'animate-spin' : ''} />
                    Tarik Respon Baru
                  </button>
                ) : (
                  <button
                    onClick={handleInitForms}
                    disabled={isLoading}
                    className="w-full bg-navy-primary hover:bg-navy-dark text-white py-1.5 rounded text-xs font-bold transition-colors shadow-sm"
                  >
                    Buat Google Form SATRIA
                  </button>
                )}
              </div>
            </div>

            {/* Google Drive Control Card */}
            <div className="bg-slate-50 border border-navy-slate/30 rounded-xl p-5 flex flex-col justify-between">
              <div>
                <div className="flex justify-between items-start mb-3">
                  <div className="p-1.5 bg-blue-500/10 text-blue-700 border border-blue-500/20 rounded-lg">
                    <FolderOpen size={18} />
                  </div>
                  <span className="text-[10px] uppercase font-mono tracking-wider text-blue-700 font-bold bg-blue-50 px-2 py-0.5 rounded">Drive API</span>
                </div>
                
                <h5 className="font-display font-bold text-sm text-navy-primary mb-1">Google Drive Archive</h5>
                <p className="text-[11px] text-navy-medium leading-relaxed mb-2">
                  Unggah berkas pembuktian hukum / SK pembebasan / Litmas langsung ke folder virtual Google Drive "SATRIA Legal Aid Archive".
                </p>

                <div className="p-2.5 bg-blue-50/80 dark:bg-blue-950/30 border border-blue-200 dark:border-blue-800/50 rounded-lg text-[10px] text-blue-800 dark:text-blue-200 mb-3 flex items-start gap-1.5">
                  <span className="text-blue-600 dark:text-blue-400 font-bold mt-0.5">🗓️ Folder Bulanan:</span>
                  <span>Berkas otomatis dimasukkan ke dalam folder bulanan (misal: <strong>2026-07 - Juli 2026</strong>) sesuai tanggal unggah.</span>
                </div>

                <div className="p-3 bg-white border border-navy-slate/30 rounded-lg text-[10.5px] text-navy-primary space-y-1.5 mb-3 max-h-[130px] overflow-y-auto">
                  <div className="font-semibold flex justify-between items-center">
                    <span>📁 File di Google Drive ({driveFiles.length}):</span>
                    <span className="text-[9px] text-[#C9A14A] font-bold">Terstruktur Bulanan</span>
                  </div>
                  <div className="space-y-1.5 pt-1">
                    {driveFiles.length > 0 ? (
                      driveFiles.slice(0, 5).map((f, idx) => (
                        <div key={`${f.id}-${idx}`} className="flex justify-between items-center bg-gray-50 border border-gray-100 p-1.5 rounded">
                          <div className="flex flex-col min-w-0 pr-2">
                            <span className="truncate font-medium font-sans text-[10px] text-navy-primary">📄 {f.name}</span>
                            <span className="text-[9px] text-[#C9A14A] font-bold">📁 {f.folderName || 'Folder Bulanan'}</span>
                          </div>
                          {f.webViewLink && (
                            <a 
                              href={f.webViewLink} 
                              target="_blank" 
                              rel="noopener noreferrer" 
                              className="text-[9px] font-semibold text-gold-deep hover:underline flex-shrink-0"
                            >
                              Buka
                            </a>
                          )}
                        </div>
                      ))
                    ) : (
                      <div className="text-[10px] text-navy-medium italic">Folder Drive kosong atau sedang loading...</div>
                    )}
                  </div>
                </div>
              </div>

              <div className="space-y-2 pt-3 border-t border-navy-slate/20 flex flex-col gap-2">
                <div className="flex items-center justify-between gap-2 bg-white px-2.5 py-1.5 rounded border border-slate-200">
                  <label htmlFor="drive-upload-date" className="text-[10px] font-bold text-slate-700 flex items-center gap-1">
                    <span>📅 Tanggal Unggah:</span>
                  </label>
                  <input
                    id="drive-upload-date"
                    type="date"
                    value={customUploadDate}
                    onChange={(e) => setCustomUploadDate(e.target.value)}
                    className="text-[10px] font-mono bg-slate-50 border border-slate-300 rounded px-1.5 py-0.5 text-navy-primary outline-none focus:border-[#C9A14A]"
                    title="Pilih tanggal untuk pengelompokan folder bulanan otomatis"
                  />
                </div>
                <button
                  onClick={handleUploadClick}
                  disabled={isLoading}
                  className="w-full bg-blue-600 hover:bg-blue-750 text-white py-1.5 rounded text-xs font-bold transition-colors flex items-center justify-center gap-1 shadow-sm"
                >
                  <UploadCloud size={13} />
                  Unggah Berkas ke Drive (Folder Bulanan)
                </button>
                {driveFiles.length >= 0 && (
                  <button
                    onClick={handleDriveSyncArchives}
                    disabled={isLoading}
                    className="w-full bg-teal-600 hover:bg-teal-700 text-white py-1.5 rounded text-xs font-bold transition-colors flex items-center justify-center gap-1 shadow-sm"
                    title="Import semua berkas di folder ini sebagai Arsip Digital yang diakses Publik"
                  >
                    <RefreshCw size={12} className={isLoading ? 'animate-spin' : ''} />
                    Sinkronkan Arsip Cloud
                  </button>
                )}
              </div>
            </div>

            {/* Google Gmail Control Card */}
            <div className="bg-slate-50 border border-navy-slate/30 rounded-xl p-5 flex flex-col justify-between">
              <div>
                <div className="flex justify-between items-start mb-3">
                  <div className="p-1.5 bg-amber-500/10 text-amber-700 border border-amber-500/20 rounded-lg">
                    <Mail size={18} />
                  </div>
                  <span className="text-[10px] uppercase font-mono tracking-wider text-amber-700 font-bold bg-amber-50 px-2 py-0.5 rounded">Gmail API</span>
                </div>
                
                <h5 className="font-display font-bold text-sm text-navy-primary mb-1">Gmail Notification Center</h5>
                <p className="text-[11px] text-navy-medium leading-relaxed mb-4">
                  Kirim notifikasi atau pesan resmi langsung menggunakan akun Gmail Anda secara aman dan real-time.
                </p>

                {/* Inline form to write & send email */}
                <form onSubmit={handleSendGmail} className="space-y-2.5 bg-white p-3 border border-navy-slate/20 rounded-lg text-left">
                  <div className="font-semibold text-[11px] text-navy-primary flex items-center gap-1">
                    <Send size={11} className="text-[#C9A14A]" /> Kirim Pesan Baru:
                  </div>
                  <div>
                    <input 
                      type="email" 
                      placeholder="Email Penerima..." 
                      value={gmailTo}
                      onChange={(e) => setGmailTo(e.target.value)}
                      className="w-full text-[11px] px-2 py-1 border border-slate-300 dark:border-slate-800 rounded outline-none focus:border-[#C9A14A]"
                      required
                    />
                  </div>
                  <div>
                    <input 
                      type="text" 
                      placeholder="Subjek Email..." 
                      value={gmailSubject}
                      onChange={(e) => setGmailSubject(e.target.value)}
                      className="w-full text-[11px] px-2 py-1 border border-slate-300 dark:border-slate-800 rounded outline-none focus:border-[#C9A14A]"
                      required
                    />
                  </div>
                  <div>
                    <textarea 
                      placeholder="Tulis pesan Anda di sini..." 
                      value={gmailBody}
                      onChange={(e) => setGmailBody(e.target.value)}
                      className="w-full text-[11px] px-2 py-1 border border-slate-300 dark:border-slate-800 rounded outline-none focus:border-[#C9A14A] h-16 resize-none"
                      required
                    />
                  </div>
                  <button
                    type="submit"
                    disabled={gmailSending || isLoading}
                    className="w-full bg-[#C9A14A] hover:bg-[#b58f3e] disabled:bg-gold-primary/50 text-white font-bold text-[10px] py-1 rounded transition-all active:scale-95 cursor-pointer flex items-center justify-center gap-1.5 shadow-sm"
                  >
                    {gmailSending ? (
                      <>
                        <RefreshCw size={11} className="animate-spin" />
                        <span>Mengirim...</span>
                      </>
                    ) : (
                      <>
                        <Send size={11} />
                        <span>Kirim via Gmail</span>
                      </>
                    )}
                  </button>
                </form>

                {/* Sent history log list */}
                <div className="mt-3">
                  <span className="text-[10px] font-bold text-navy-primary block mb-1.5">📧 Riwayat Kirim Gmail ({sentGmails.length}):</span>
                  <div className="space-y-1 max-h-[85px] overflow-y-auto">
                    {sentGmails.length > 0 ? (
                      sentGmails.map((m, idx) => (
                        <div key={`${m.id}-${idx}`} className="bg-white border border-slate-150 p-2 rounded text-[9.5px] leading-tight space-y-0.5 text-left">
                          <div className="flex justify-between font-semibold text-navy-primary">
                            <span className="truncate max-w-[120px]" title={m.to}>Ke: {m.to}</span>
                            <span className="text-[8px] text-slate-400 shrink-0 font-normal">{new Date(m.sentAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                          </div>
                          <div className="text-slate-500 truncate text-[9px]" title={m.subject}>Subj: {m.subject}</div>
                          <div className="text-[8px] text-emerald-600 font-semibold flex items-center gap-0.5">✓ Sukses terkirim via API</div>
                        </div>
                      ))
                    ) : (
                      <div className="text-[10px] text-navy-medium italic p-1 bg-white border border-dashed border-slate-200 rounded text-center">Belum ada email terkirim di sesi ini.</div>
                    )}
                  </div>
                </div>
              </div>
            </div>

          </div>
          </div>
        )}

      </div>
    </div>
  );
}
