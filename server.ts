import express from 'express';
import path from 'path';
import { fileURLToPath } from 'url';
import { createServer as createViteServer } from 'vite';
import { GoogleGenAI } from '@google/genai';
import dotenv from 'dotenv';
import session from 'express-session';
import fs from 'fs';
import { getOrCreateUser } from './src/db/users.ts';
import { getLegalAidRequests, saveLegalAidRequest, getDigitalArchives, saveDigitalArchive } from './src/db/queries.ts';


// Load environment variables
dotenv.config();

// Declare typescript module to add session fields
declare module 'express-session' {
  interface SessionData {
    user?: {
      email: string;
      name: string;
      picture: string;
      role: 'Admin' | 'Operator' | 'Pimpinan';
    };
  }
}

// Safe environment-aware path helpers
const getFilename = () => {
  try {
    return typeof import.meta !== 'undefined' && import.meta.url ? fileURLToPath(import.meta.url) : '';
  } catch (e) {
    return '';
  }
};
const resolvedFilename = getFilename();
const resolvedDirname = resolvedFilename ? path.dirname(resolvedFilename) : process.cwd();

// Audit log helper
interface AuditLog {
  id: string;
  timestamp: string;
  email: string;
  role: string;
  action: string;
  details: string;
  ipAddress: string;
}

function writeAudit(email: string, role: string, action: string, details: string, ip: string = '127.0.0.1') {
  const logFile = path.join(process.cwd(), 'audit_logs.json');
  let logs: AuditLog[] = [];
  try {
    if (fs.existsSync(logFile)) {
      logs = JSON.parse(fs.readFileSync(logFile, 'utf-8'));
    }
  } catch (e) {
    console.error('Failed reading audit logs:', e);
  }
  const newLog: AuditLog = {
    id: `AUDIT-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
    timestamp: new Date().toISOString(),
    email,
    role,
    action,
    details,
    ipAddress: ip
  };
  logs.unshift(newLog);
  // Max 500 logs to preserve performance
  if (logs.length > 500) {
    logs = logs.slice(0, 500);
  }
  try {
    fs.writeFileSync(logFile, JSON.stringify(logs, null, 2), 'utf-8');
  } catch (e) {
    console.error('Failed writing audit log:', e);
  }
  return newLog;
}

async function startServer() {
  const app = express();
  const PORT = 3000;

  // Set trust proxy for secure cookie delivery in cloud run proxies & iframe
  app.set('trust proxy', 1);

  // Configure express-session with SameSite=None and Secure=true for iframe context
  app.use(session({
    secret: 'satria_rutan_surakarta_secure_session_2026',
    resave: false,
    saveUninitialized: true,
    cookie: {
      secure: true,      // Required for SameSite=None
      sameSite: 'none',  // Required for cross-origin iframe
      httpOnly: true,    // Prevent client-side JS cookie extraction
      maxAge: 24 * 60 * 60 * 1000 // 1 day
    }
  }));

  // Middleware for parsing JSON
  app.use(express.json());

  // Initialize Gemini Client
  const apiKey = process.env.GEMINI_API_KEY;
  let ai: GoogleGenAI | null = null;
  if (apiKey) {
    ai = new GoogleGenAI({
      apiKey: apiKey,
      httpOptions: {
        headers: {
          'User-Agent': 'aistudio-build',
        },
      },
    });
  }

  // API endpoint for health check
  app.get('/api/health', (req, res) => {
    res.json({ status: 'ok', hasApiKey: !!apiKey });
  });

  // API endpoint to retrieve the Google OAuth configuration URL
  app.get('/api/auth/url', (req, res) => {
    const hasGoogleCreds = process.env.GOOGLE_CLIENT_ID && process.env.GOOGLE_CLIENT_SECRET;
    const appUrl = process.env.APP_URL || `http://localhost:${PORT}`;
    
    if (hasGoogleCreds) {
      const redirectUri = `${appUrl}/auth/callback`;
      const authUrl = `https://accounts.google.com/o/oauth2/v2/auth?` + new URLSearchParams({
        client_id: process.env.GOOGLE_CLIENT_ID!,
        redirect_uri: redirectUri,
        response_type: 'code',
        scope: 'openid email profile',
        state: 'satria',
        prompt: 'select_account'
      }).toString();
      res.json({ url: authUrl });
    } else {
      res.status(400).json({ error: 'Konfigurasi Google OAuth (GOOGLE_CLIENT_ID & GOOGLE_CLIENT_SECRET) belum diatur di server.' });
    }
  });

  // Handles Google OAuth callback redirects on popup close
  app.get(['/auth/callback', '/auth/callback/'], async (req, res) => {
    let email = '';
    let name = '';
    let picture = 'https://lh3.googleusercontent.com/a/default-user=s120';
    let role: 'Admin' | 'Operator' | 'Pimpinan' = 'Operator';
    
    const { code } = req.query;
    
    try {
      if (code) {
        // Authenticate with actual google endpoints
        const tokenRes = await fetch('https://oauth2.googleapis.com/token', {
          method: 'POST',
          headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
          body: new URLSearchParams({
            code: String(code),
            client_id: process.env.GOOGLE_CLIENT_ID!,
            client_secret: process.env.GOOGLE_CLIENT_SECRET!,
            redirect_uri: `${process.env.APP_URL}/auth/callback`,
            grant_type: 'authorization_code'
          })
        });
        
        if (!tokenRes.ok) {
          const errorText = await tokenRes.text();
          throw new Error(`Google exchange token code failed: ${errorText}`);
        }
        
        const tokens = await tokenRes.json() as any;
        
        const userinfoRes = await fetch('https://www.googleapis.com/oauth2/v3/userinfo', {
          headers: { 'Authorization': `Bearer ${tokens.access_token}` }
        });
        
        if (!userinfoRes.ok) {
          throw new Error('Gagal memulihkan rincian data profil Google');
        }
        
        const profile = await userinfoRes.json() as any;
        email = profile.email;
        name = profile.name || profile.given_name || email.split('@')[0];
        picture = profile.picture || picture;
        
        // Custom domain map or email assignment based on requested instructions
        const cleanEmail = email.toLowerCase();
        if (cleanEmail === 'fradinaagustianto8@gmail.com' || cleanEmail.includes('admin')) {
          role = 'Admin';
        } else if (cleanEmail.includes('pimpinan') || cleanEmail.includes('kepala') || cleanEmail.includes('kasi')) {
          role = 'Pimpinan';
        } else if (cleanEmail.includes('operator')) {
          role = 'Operator';
        } else {
          // Default role mapping
          role = 'Operator';
        }
      } else {
        return res.status(400).send('Google OAuth Authorization Code is missing.');
      }
      
      // Store user to session safely with SameSite cookie attributes
      req.session.user = { email, name, picture, role };
      
      // Sync user to PostgreSQL Cloud SQL database
      try {
        await getOrCreateUser(email, email, name, role);
      } catch (dbErr) {
        console.error("Gagal sinkronisasi user ke Cloud SQL:", dbErr);
      }
      
      // Log successful login
      writeAudit(email, role, 'Login Keamanan', `Sukses melakukan login Google OAuth. Peran: [${role}].`, req.ip || '127.0.0.1');
      
      // Secure message dispatch inside frame popup parent window
      res.send(`
        <html>
          <head>
            <style>
              body { font-family: -apple-system, sans-serif; background: #f8fafc; display: flex; align-items: center; justify-content: center; height: 100vh; margin: 0; }
              .card { background: white; padding: 32px; border-radius: 16px; border: 1px solid #e2e8f0; box-shadow: 0 4px 15px rgba(0,0,0,0.06); text-align: center; max-width: 320px; }
              .icon { width: 48px; h-height: 48px; background: #ecfdf5; color: #10b981; border-radius: 50%; display: flex; align-items: center; justify-content: center; font-size: 24px; margin: 0 auto 16px auto; width: 48px; height: 48px; line-height: 48px; }
              h3 { margin: 0; color: #0f172a; font-size: 16px; font-weight: bold; }
              p { margin: 8px 0 0 0; color: #64748b; font-size: 13px; }
            </style>
          </head>
          <body>
            <div class="card">
              <div class="icon">✓</div>
              <h3>Koneksi Berhasil</h3>
              <p>Sedang sinkronisasi otentikasi aman Anda...</p>
              <script>
                if (window.opener) {
                  window.opener.postMessage({ 
                    type: 'OAUTH_AUTH_SUCCESS', 
                    user: ${JSON.stringify(req.session.user)} 
                  }, '*');
                  window.close();
                } else {
                  window.location.href = '/';
                }
              </script>
            </div>
          </body>
        </html>
      `);
    } catch (err: any) {
      console.error('Google callback exchange error:', err);
      res.status(500).send(`
        <html>
          <head>
            <style>
              body { font-family: -apple-system, sans-serif; background: #f8fafc; display: flex; align-items: center; justify-content: center; height: 100vh; margin: 0; }
              .card { background: white; padding: 32px; border-radius: 16px; border: 1px solid #fee2e2; box-shadow: 0 4px 15px rgba(0,0,0,0.06); text-align: center; max-width: 320px; }
              .icon { background: #fef2f2; color: #ef4444; border-radius: 50%; display: flex; align-items: center; justify-content: center; font-size: 24px; margin: 0 auto 16px auto; width: 48px; height: 48px; }
              h3 { margin: 0; color: #0f172a; font-size: 16px; font-weight: bold; }
              p { margin: 8px 0 0 0; color: #64748b; font-size: 13px; }
              button { margin-top: 16px; border: none; padding: 8px 16px; background: #e2e8f0; border-radius: 8px; cursor: pointer; font-weight: bold; }
            </style>
          </head>
          <body>
            <div class="card">
              <div class="icon">×</div>
              <h3>Otentikasi Gagal</h3>
              <p>${err.message || 'Eror internal saat menghubungi server Google.'}</p>
              <button onclick="window.close()">Tutup Jendela</button>
            </div>
          </body>
        </html>
      `);
    }
  });

  // Retrieve current session data
  app.get('/api/auth/me', (req, res) => {
    res.json({
      authenticated: !!req.session.user,
      user: req.session.user || null
    });
  });

  // Terminate express session and log the event
  app.post('/api/auth/logout', (req, res) => {
    const user = req.session.user;
    if (user) {
      writeAudit(user.email, user.role, 'Logout Sesi', 'Sesi ditutup secara aman oleh pengguna.', req.ip || '127.0.0.1');
    }
    req.session.destroy((err) => {
      if (err) {
        res.status(500).json({ status: 'error', message: 'Gagal menghapus token sesi.' });
      } else {
        res.json({ status: 'ok' });
      }
    });
  });

  // Retrieve activity trail logs file (Admin/Pimpinan/Petugas)
  app.get('/api/audits', (req, res) => {
    const user = req.session.user;
    const adminPinHeader = req.headers['x-admin-pin'] || req.query.pin;
    if (!user && !adminPinHeader) {
      res.status(401).json({ error: 'Harap login terlebih dahulu.' });
      return;
    }
    if (user && user.role !== 'Admin' && user.role !== 'Pimpinan' && user.role !== 'Operator' && user.role !== 'Petugas') {
      res.status(403).json({ error: 'Hanya Petugas, Admin Koordinator, atau Pimpinan yang berhak melihat Audit Trail.' });
      return;
    }

    const logFile = path.join(process.cwd(), 'audit_logs.json');
    let logs: AuditLog[] = [];
    try {
      if (fs.existsSync(logFile)) {
        logs = JSON.parse(fs.readFileSync(logFile, 'utf-8'));
      }
    } catch (e) {
      console.error(e);
    }
    res.json(logs);
  });

  // Log specific client-side action
  app.post('/api/audits/log', (req, res) => {
    const user = req.session.user;
    const { action, details, officerName, officerRole } = req.body;
    
    if (!action || !details) {
      res.status(400).json({ error: 'Atribut action dan details log wajib dipasok.' });
      return;
    }

    const email = officerName || (user ? (user.name || user.email) : 'Petugas / Operator SATRIA');
    const role = officerRole || (user ? user.role : 'Petugas');

    const log = writeAudit(email, role, action, details, req.ip || '127.0.0.1');
    res.json({ status: 'ok', log });
  });

  // API endpoint for SATRIA Chatbot Assistant
  app.post('/api/chat', async (req, res) => {
    try {
      const { messages } = req.body;
      if (!messages || !Array.isArray(messages)) {
        res.status(400).json({ error: 'Format pesan tidak valid. Anggota "messages" wajib dikirim.' });
        return;
      }

      if (!ai) {
        res.status(500).json({ 
          error: 'Gemini API Key belum terkonfigurasi. Silakan tambahkan GEMINI_API_KEY di dashboard Secrets panel Anda.' 
        });
        return;
      }

      // Convert message history to format expected by Gemini Chats or simple parts
      // Let's use ai.models.generateContent with system instruction and reformatted chat history
      const systemInstruction = `Anda adalah SATRIA AI Virtual Assistant, asisten chatbot cerdas dan ramah dari Rutan Kelas I Surakarta.
Tugas utama Anda adalah menjawab pertanyaan pengguna secara ringkas, profesional, dan akurat berkaitan dengan:
1. Layanan Bantuan Hukum SATRIA (Sistem Administrasi Terpadu Registrasi, Informasi, dan Arsip).
2. Kemitraan Rutan Surakarta dengan LBH Mawar Saron untuk bantuan hukum gratis (pro bono) bagi warga binaan (WBP)/masyarakat kurang mampu.
3. Alur/Prosedur Layanan SATRIA:
   - Tahap 1: Verifikasi (Pemeriksaan berkas & kelengkapan KTP/SKTM/bukti lainnya).
   - Tahap 2: Koordinasi LBH (Diteruskan ke LBH Mawar Saron untuk persiapan penunjukan Kuasa Hukum).
   - Tahap 3: Pendampingan (Sidang mediasi, pemeriksaan di pengadilan paruh waktu/sidang pidana).
   - Tahap 4: Selesai (Sidang selesai, putusan keluar, dokumen diarsipkan).
4. Syarat-syarat Pengajuan Bantuan Hukum SATRIA:
   - KTP / Kartu Identitas atau NIK yang valid.
   - Surat Keterangan Tidak Mampu (SKTM) dari RT/RW atau Kelurahan setempat.
   - Kronologi kasus secara tertulis yang jelas.
   - Bukti-bukti pendukung yang relevan (dokumen sertifikat, akta, dll.).
   - Surat Kuasa jika diwakilkan.
5. Panduan penggunaan aplikasi SATRIA:
   - Menu Home: Dashboard utama, statistik berkas perkara rutan, dan profil layanan.
   - Menu Layanan: Formulir pendaftaran permohonan bantuan hukum secara online dengan melampirkan berkas bukti.
   - Menu Lacak Status: Tempat memasukkan ID Berkas (misal: SATRIA/2026/012) guna melihat status riil secara real-time. Dilengkapi fitur Share QR Code yang dinamis.
   - Menu Arsip Digital: Berkas hukum, SOP Bantuan Hukum, SK MoU, dan dokumen Litmas kemasyarakatan yang bisa diunduh atau langsung dicetak ke PDF dengan tata letak profesional.
   - Menu Dashboard Koordinator: Bagian internal petugas untuk memperbarui status berkas, catatan, advokat pendamping, dan menampilkan notifikasi visual real-time dengan animasi halus.

Jawablah dengan gaya bahasa Indonesia yang sopan, ramah (gunakan kata sapaan "Bapak/Ibu", "Pemohon", atau "Rekan"), tulus, dan solutif. Buat teks jawaban terformat menggunakan markdown secara rapi (cetak tebal, list, dll). Jaga agar jawaban tidak terlalu panjang lebar, langsung ke poin utama supaya nyaman dibaca di panel chatbot pojok layar.`;

      // Build contents array for gemini generateContent
      // Let's filter and convert history to { role: 'user' | 'model', parts: [{ text: '...' }] }
      const contents = messages.map((m: any) => {
        return {
          role: m.role === 'assistant' ? 'model' : 'user',
          parts: [{ text: m.content }],
        };
      });

      const sleep = (ms: number) => new Promise(resolve => setTimeout(resolve, ms));
      let response: any = null;
      let lastError: any = null;

      const attempts = [
        { model: 'gemini-3.5-flash', useTools: true },
        { model: 'gemini-3.5-flash', useTools: false },
        { model: 'gemini-3.1-flash-lite', useTools: false },
        { model: 'gemini-flash-latest', useTools: false }
      ];

      for (const attempt of attempts) {
        try {
          response = await ai.models.generateContent({
            model: attempt.model,
            contents: contents,
            config: {
              systemInstruction: systemInstruction,
              temperature: 0.7,
              ...(attempt.useTools ? { tools: [{ googleSearch: {} }] } : {}),
            },
          });
          if (response && response.text) {
            lastError = null;
            break;
          }
        } catch (err: any) {
          lastError = err;
          const errStr = (err?.message || err?.toString() || '').toLowerCase();
          const isRateLimit = err?.status === 429 || err?.code === 429 || errStr.includes('429') || errStr.includes('resource_exhausted') || errStr.includes('quota') || errStr.includes('rate limit');
          
          if (isRateLimit) {
            await sleep(1000);
          } else {
            await sleep(500);
          }
        }
      }

      if (lastError && (!response || !response.text)) {
        const errStr = (lastError?.message || lastError?.toString() || '').toLowerCase();
        const isRateLimit = lastError?.status === 429 || lastError?.code === 429 || errStr.includes('429') || errStr.includes('resource_exhausted') || errStr.includes('quota') || errStr.includes('rate limit');
        
        if (isRateLimit) {
          console.warn('Gemini API rate limit/quota reached. Returning graceful fallback response to client.');
          const fallbackReply = `⚠️ **Kuota Layanan AI Sementara Tercapai (Rate Limit / Quota Exceeded)**\n\nMohon maaf, saat ini sistem Asisten AI SATRIA sedang mengalami peningkatan beban trafik atau batas kuota percakapan sementara telah tercapai.\n\n🙏 **Saran Tindakan:**\n- Mohon tunggu sekitar **1–2 menit** sebelum mencoba mengirimkan pesan kembali.\n- Untuk informasi mendesak terkait prosedur Bantuan Hukum Gratis atau verifikasi berkas rutan, Anda dapat langsung menghubungi layanan WhatsApp resmi atau mengunjungi loket **Pelayanan Terpadu Satu Pintu (PTSP) Rutan Kelas I Surakarta**.`;
          res.json({ reply: fallbackReply, sources: [], isRateLimited: true });
          return;
        }

        console.error('Error in chat API after retries:', lastError);
        res.status(500).json({ error: lastError.message || 'Terjadi kesalahan pada server saat menghubungi model Gemini.' });
        return;
      }

      const replyText = response.text || 'Maaf, saya tidak dapat memproses jawaban saat ini.';
      
      // Extract Google Search sources if available for grounding
      const sources: Array<{ title: string; uri: string }> = [];
      const chunks = response.candidates?.[0]?.groundingMetadata?.groundingChunks;
      if (chunks && Array.isArray(chunks)) {
        for (const chunk of chunks) {
          if (chunk.web?.uri) {
            // Avoid duplicate URIs
            if (!sources.some(s => s.uri === chunk.web.uri)) {
              sources.push({
                title: chunk.web.title || chunk.web.uri,
                uri: chunk.web.uri
              });
            }
          }
        }
      }

      res.json({ reply: replyText, sources });
    } catch (error: any) {
      const errStr = (error?.message || error?.toString() || '').toLowerCase();
      const isRateLimit = error?.status === 429 || error?.code === 429 || errStr.includes('429') || errStr.includes('resource_exhausted') || errStr.includes('quota') || errStr.includes('rate limit');
      
      if (isRateLimit) {
        console.warn('Gemini API quota exceeded in catch block. Returning fallback.');
        const fallbackReply = `⚠️ **Kuota Layanan AI Sementara Tercapai (Rate Limit / Quota Exceeded)**\n\nMohon maaf, saat ini sistem Asisten AI SATRIA sedang mengalami peningkatan beban trafik atau batas kuota percakapan sementara telah tercapai.\n\n🙏 **Saran Tindakan:**\n- Mohon tunggu sekitar **1–2 menit** sebelum mencoba mengirimkan pesan kembali.\n- Untuk informasi mendesak terkait prosedur Bantuan Hukum Gratis atau verifikasi berkas rutan, Anda dapat langsung menghubungi layanan WhatsApp resmi atau mengunjungi loket **Pelayanan Terpadu Satu Pintu (PTSP) Rutan Kelas I Surakarta**.`;
        res.json({ reply: fallbackReply, sources: [], isRateLimited: true });
        return;
      }

      console.error('Error in chat API:', error);
      res.status(500).json({ error: error.message || 'Terjadi kesalahan pada server saat menghubungi model Gemini.' });
    }
  });

  // Ensure the permanent uploads directory exists and is statically served
  const uploadsDir = path.join(process.cwd(), 'uploads');
  if (!fs.existsSync(uploadsDir)) {
    fs.mkdirSync(uploadsDir, { recursive: true });
  }
  app.use('/uploads', express.static(uploadsDir));

  // Permanent Direct PDF and Document upload endpoint
  app.post('/api/upload-pdf', express.json({ limit: '50mb' }), (req, res) => {
    try {
      const { filename, base64 } = req.body;
      if (!filename || !base64) {
        res.status(400).json({ error: 'Nama berkas (filename) dan data base64 wajib dikirim.' });
        return;
      }

      const buffer = Buffer.from(base64, 'base64');
      
      // Sanitize the filename to avoid directory traversal
      const ext = path.extname(filename) || '.pdf';
      const base = path.basename(filename, ext).replace(/[^a-zA-Z0-9.\-_]/g, '_');
      const safeFilename = `SATRIA_DOC_${Date.now()}_${base}${ext}`;
      const filePath = path.join(uploadsDir, safeFilename);

      fs.writeFileSync(filePath, buffer);

      // Return local URL and details
      res.json({
        success: true,
        url: `/uploads/${safeFilename}`,
        fileSize: buffer.length > 1024 * 1024 
          ? `${(buffer.length / (1024 * 1024)).toFixed(1)} MB` 
          : `${Math.round(buffer.length / 1024)} KB`
      });
    } catch (error: any) {
      console.error('Direct PDF Upload Error:', error);
      res.status(500).json({ error: error?.message || 'Gagal menyimpan berkas PDF secara langsung di server.' });
    }
  });

  // Cloud SQL Database API endpoints
  app.get('/api/sql/requests', async (req, res) => {
    try {
      const requests = await getLegalAidRequests();
      res.json(requests);
    } catch (error: any) {
      res.status(500).json({ error: error?.message || 'Gagal mengambil data permohonan dari Cloud SQL' });
    }
  });

  app.post('/api/sql/requests', async (req, res) => {
    try {
      const result = await saveLegalAidRequest(req.body);
      res.json({ success: true, data: result });
    } catch (error: any) {
      res.status(500).json({ error: error?.message || 'Gagal menyimpan data permohonan ke Cloud SQL' });
    }
  });

  app.get('/api/sql/archives', async (req, res) => {
    try {
      const archives = await getDigitalArchives();
      res.json(archives);
    } catch (error: any) {
      res.status(500).json({ error: error?.message || 'Gagal mengambil data arsip dari Cloud SQL' });
    }
  });

  app.post('/api/sql/archives', async (req, res) => {
    try {
      const result = await saveDigitalArchive(req.body);
      res.json({ success: true, data: result });
    } catch (error: any) {
      res.status(500).json({ error: error?.message || 'Gagal menyimpan data arsip ke Cloud SQL' });
    }
  });

  // Vite integration
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server SATRIA berjalan di port ${PORT}`);
  });
}

startServer();
