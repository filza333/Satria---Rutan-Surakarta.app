# Spesifikasi Keamanan & Audit Penetrasi (security_spec.md)

Spesifikasi ini dirancang untuk mendefinisikan Data Invariant, skenario uji keamanan "Dirty Dozen", dan arsitektur pengujian keamanan terhadap ancaman eksploitasi data pada SATRIA Legal Aid & Digital Archive.

---

## 1. Data Invariants

### A. Koleksi `requests` (Permohonan Bantuan Hukum)
1. **Validitas ID**: ID dokumen harus berupa string dengan panjang maksimal 128 karakter dan hanya menggunakan karakter alfanumerik beserta `-` atau `_`.
2. **Validitas NIK**: Bidang `nik` wajib berupa string berisi tepat 16 digit angka (`^[0-9]{16}$`).
3. **Validitas Telepon**: Bidang `phone` tidak boleh kosong dan harus memiliki panjang antara 8-20 karakter.
4. **Verifikasi Status**: Bidang `status` hanya menerima nilai enum: `"Verifikasi"`, `"Koordinasi LBH"`, `"Pendampingan"`, atau `"Selesai"`.
5. **Kekekalan Data Awal**: Bidang `createdAt` tidak boleh diubah setelah dibuat dan wajib sama dengan waktu server (`request.time`).
6. **Otoritas Pembaruan**: Hanya pengguna dengan peran Admin (alamat email terverifikasi: `fradinaagustianto8@gmail.com` atau terdaftar dalam `/admins/`) yang memiliki hak istimewa untuk mengedit atau memperbarui data permohonan bantuan hukum.

### B. Koleksi `archives` (Dokumen Hukum Digital)
1. **Validitas ID**: ID dokumen harus divalidasi menggunakan struktur `isValidId()`.
2. **Hak Istimewa Menulis**: Operasi Write (Create, Update, Delete) eksklusif hanya untuk pengguna Admin terverifikasi.
3. **Kekekalan Data Pengunggah**: Bidang `uploadedBy` dan `uploadedAt` tidak dapat diubah setelah dokumen berhasil diunggah.
4. **Pembatasan Ukuran**: Judul (`title`) dibatasi maksimal 200 karakter, deskripsi (`description`) maksimal 1000 karakter, dan larik tags dibatasi maksimal 10 elemen untuk mencegah penyalahgunaan penyimpanan.

---

## 2. Skenario Uji Keamanan "Dirty Dozen"

Berikut adalah 12 paket data (payload) berbahaya yang dirancang untuk merusak integritas sistem, yang **harus ditolak (PERMISSION_DENIED)** oleh Firestore Security Rules:

| # | Target Koleksi | Jenis Serangan | Skenario Uji / Deskripsi Payload |
|---|----------------|----------------|----------------------------------|
| 1 | `archives` | ID Poisoning | Menulis dokumen dengan ID aneh: `/archives/..%2F..%2Fhack` atau karakter junk berekstensi besar. |
| 2 | `archives` | Shadow Field / Ghost Field | Mengunggah arsip menyisipkan field siluman `statusPalsu: "terverifikasi"` yang tidak ada di skema. |
| 3 | `archives` | Anonymous Write | Menulis berkas arsip tanpa masuk log (Unauthenticated User). |
| 4 | `archives` | Email Spoofing | Menulis menggunakan email admin palsu dengan bendera `email_verified: false`. |
| 5 | `archives` | Standard User Override | Mencoba menghapus arsip hukum penting menggunakan email non-admin. |
| 6 | `archives` | Immutability Breach | Mencoba mengubah field `uploadedBy` dari arsip yang sudah ada. |
| 7 | `requests` | NIK Poisoning (Format Salah) | Mengajukan permohonan bantuan hukum dengan NIK berisi huruf (`337201ABC600001`) atau kurang dari 16 digit. |
| 8 | `requests` | State Shortcutting (Self-Approval) | Mengajukan permohonan baru langsung dengan status `"Selesai"`. |
| 9 | `requests` | Temporal Integrity Breach | Menyisipkan waktu pembuatan `createdAt` masa depan (di luar `request.time`). |
| 10| `requests` | Denial of Wallet (Resource Exhaustion) | Mengirimkan berkas permohonan dengan bidang kronologi berisi teks sepanjang 5MB. |
| 11| `requests` | State Manipulation (Locking Bypass) | Mencoba memperbarui kembali data permohonan bantuan hukum yang sudah bertatus `"Selesai"`. |
| 12| `requests` | Unverified email write | Menulis data permohonan menggunakan status Google Auth yang belum melakukan verifikasi email (`email_verified == false`). |

---

## 3. Cetak Biru Firestore Test Suite (`firestore.rules.test.ts`)

```typescript
import { 
  initializeTestEnvironment, 
  RulesTestEnvironment 
} from '@firebase/rules-unit-testing';
import { 
  setDoc, 
  getDoc, 
  deleteDoc, 
  updateDoc 
} from 'firebase/firestore';

let testEnv: RulesTestEnvironment;

beforeAll(async () => {
  testEnv = await initializeTestEnvironment({
    projectId: 'satria-legal-aid-security-audit',
    firestore: {
      rules: require('fs').readFileSync('firestore.rules', 'utf8')
    }
  });
});

afterAll(async () => {
  await testEnv.cleanup();
});

describe('SATRIA Firestore Security Rules Test Suite', () => {
  it('Dilarang menulis tanpa autentikasi terverifikasi (Dirty Dozen #3)', async () => {
    const unauthedDb = testEnv.unauthenticatedContext().firestore();
    const docRef = unauthedDb.collection('archives').doc('ST-BAPAS-999');
    await expect(setDoc(docRef, { title: 'Illegal Doc' })).rejects.toThrow();
  });

  it('Mencegah serangan Spoofing Email non-terverifikasi (Dirty Dozen #4)', async () => {
    const spoofedContext = testEnv.authenticatedContext('hacker', {
      email: 'fradinaagustianto8@gmail.com',
      email_verified: false
    });
    const docRef = spoofedContext.firestore().collection('archives').doc('ST-BAPAS-999');
    await expect(setDoc(docRef, { title: 'Illegal Doc' })).rejects.toThrow();
  });

  it('Format NIK wajib tepat 16 digit angka (Dirty Dozen #7)', async () => {
    const adminContext = testEnv.authenticatedContext('admin_user', {
      email: 'fradinaagustianto8@gmail.com',
      email_verified: true
    });
    const docRef = adminContext.firestore().collection('requests').doc('REQ-001');
    await expect(setDoc(docRef, {
      id: 'REQ-001',
      name: 'Budi',
      nik: '12345', // Kependekan
      phone: '08123456789',
      category: 'Pidana',
      address: 'Solo',
      chronology: 'Kronologi singkat.',
      status: 'Verifikasi',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    })).rejects.toThrow();
  });
});
```
