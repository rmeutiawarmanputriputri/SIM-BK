# 🔧 Fix Pengajuan Konseling Siswa ke Guru

## ❌ Masalah

**Keluhan:**
> "Saat aku ajukan konseling sebagai siswa ko ga masuk dih dashboard gurunya di pengajuan konseling"

**Root Cause:**
Saat siswa mengajukan konseling ke guru tertentu, data pengajuan **tidak muncul** di dashboard guru yang dipilih.

**Penyebab Teknis:**
1. Siswa mengajukan konseling tapi **tidak menyimpan `guruId`**
2. Guru filter pengajuan berdasarkan `guruId`
3. Filter tidak cocok → pengajuan tidak muncul

---

## 🔍 Analisis Masalah

### Flow Sebelum Fix:

**Siswa Dashboard (`app/dashboard/siswa/page.jsx`):**
```javascript
const newBooking = {
  id: Date.now(),
  topic: formData.topic,
  counselor: selectedCounselor.name,  // ❌ Hanya nama
  // ❌ TIDAK ADA guruId!
  studentName: currentStudent?.nama,
  description: formData.description,
  status: "menunggu",
};
```

**Guru Dashboard (`app/dashboard/guru/page.jsx`):**
```javascript
const pending = studentBookings.filter(
  (booking) =>
    booking.status === "menunggu" &&
    booking.guruId === guruId  // ✅ Filter by guruId
);
// HASILNYA: [] (empty) karena guruId tidak ada di booking
```

---

## ✅ Solusi

### 1. Tambah Email di Data Counselors

**File:** `app/dashboard/siswa/page.jsx`

```javascript
const [counselors] = useState([
  {
    id: 1,
    name: "Heni Siswati S.Psi",
    email: "heni@starbhak.com", // ✅ Tambah email
    statusType: "online",
    // ...
  },
  {
    id: 2,
    name: "Kasandra Fitriani N S.Pd",
    email: "caca@starbhak.com", // ✅ Tambah email
    // ...
  },
  // ... dst
]);
```

**Kenapa pakai email?**
- Email unique dan tidak berubah
- Lebih reliable daripada UUID (yang bisa berbeda tiap generate)
- Mudah untuk mapping

---

### 2. Simpan guruId Saat Booking

**File:** `app/dashboard/siswa/page.jsx` - Line 139-150

**BEFORE:**
```javascript
const newBooking = {
  id: Date.now(),
  topic: formData.topic,
  counselor: selectedCounselor.name,
  studentName: currentStudent?.nama || "Meutia Warman",
  // ❌ Tidak ada guruId
  // ❌ Tidak ada info lengkap
};
```

**AFTER:**
```javascript
const newBooking = {
  id: Date.now(),
  topic: formData.topic,
  counselor: selectedCounselor.name,
  // ✅ Info Guru
  guruId: selectedCounselor.email,
  guruEmail: selectedCounselor.email,
  guruName: selectedCounselor.name,
  // ✅ Info Siswa lengkap
  studentId: currentStudent?.id,
  studentName: currentStudent?.name || currentStudent?.nama || "Siswa",
  studentEmail: currentStudent?.email,
  nis: currentStudent?.nis || "09234567",
  class: currentStudent?.class || "XI RPL 1",
  description: formData.description,
  preferredDate: formData.preferredDate,
  date: new Date().toLocaleDateString("id-ID"),
  status: "menunggu",
};
```

---

### 3. Update Filter di Guru Dashboard

**File:** `app/dashboard/guru/page.jsx`

**Filter Function (Line 104-118):**
```javascript
const loadPendingRequests = (guruId) => {
  const studentBookings = JSON.parse(localStorage.getItem("studentBookings"));

  if (studentBookings && Array.isArray(studentBookings)) {
    const pending = studentBookings.filter(
      (booking) =>
        (booking.status === "menunggu" || booking.status === "pending") &&
        (booking.guruId === guruId || booking.guruEmail === guruId) // ✅ Filter by ID atau Email
    );
    setPendingRequests(pending);
  } else {
    setPendingRequests([]);
  }
};
```

**UseEffect (Line 79-95):**
```javascript
// ✅ Gunakan email sebagai identifier
const guruIdentifier = currentUser.email || currentUser.id;
loadPendingRequests(guruIdentifier);

// Polling setiap 2 detik untuk auto-refresh
const interval = setInterval(() => {
  loadPendingRequests(guruIdentifier);
}, 2000);
```

---

## 🎯 Flow Setelah Fix

### 1. **Siswa Pilih Guru**
```
Siswa buka dashboard → Lihat daftar guru BK
→ Pilih "Kasandra Fitriani N S.Pd"
→ Klik "Book Now"
```

### 2. **Siswa Isi Form Konseling**
```
Modal muncul:
- Topic: "Masalah Akademik"
- Description: "Saya kesulitan mengikuti pelajaran matematika"
- Preferred Date: "2024-01-15"
→ Klik "Kirim Pengajuan"
```

### 3. **Data Disimpan ke localStorage**
```javascript
{
  id: 1705123456789,
  topic: "Masalah Akademik",
  counselor: "Kasandra Fitriani N S.Pd",
  guruId: "caca@starbhak.com",        // ✅ ID Guru
  guruEmail: "caca@starbhak.com",     // ✅ Email Guru
  guruName: "Kasandra Fitriani N S.Pd",
  studentId: "uuid-siswa-123",        // ✅ ID Siswa
  studentName: "Meutia Warman",
  studentEmail: "meutia@starbhak.com",
  description: "Saya kesulitan...",
  status: "menunggu",
  // ...
}
```

### 4. **Guru Login dan Lihat Pengajuan**
```
Guru (caca@starbhak.com) login
→ Dashboard Guru otomatis load pending requests
→ Filter: booking.guruEmail === "caca@starbhak.com"
→ ✅ Pengajuan dari Meutia muncul!
```

### 5. **Guru Proses Pengajuan**
```
Guru bisa:
- ✓ Selesaikan Konseling (buat laporan)
- ✗ Tolak Pengajuan
```

---

## 🧪 Cara Testing

### Setup Database (Jika Belum)
```bash
# 1. Start MySQL
# 2. Generate demo users
node generate-demo-users.js

# 3. Jalankan dev server
npm run dev
```

### Test Flow Lengkap:

#### **Step 1: Login sebagai Siswa**
```
URL: http://localhost:3000/login
Email: meutia@starbhak.com
Password: password123
```

#### **Step 2: Ajukan Konseling**
1. Di dashboard siswa, scroll ke "Guru BK Kami"
2. Pilih salah satu guru, misal **"Kasandra Fitriani N S.Pd"**
3. Klik **"Book Now"**
4. Isi form:
   - Topic: "Test Pengajuan"
   - Description: "Ini adalah test pengajuan konseling"
   - Preferred Date: Pilih tanggal
5. Klik **"Kirim Pengajuan"**
6. ✅ Alert: "Konseling berhasil dijadwalkan!"

#### **Step 3: Logout dan Login sebagai Guru**
1. Logout dari siswa
2. Login sebagai guru Caca:
   ```
   Email: caca@starbhak.com
   Password: password123
   ```

#### **Step 4: Cek Dashboard Guru**
1. Di dashboard guru, bagian **"Pengajuan Konseling Baru"**
2. ✅ **Harus muncul pengajuan dari Meutia Warman**
3. Detail yang muncul:
   - Topic: "Test Pengajuan"
   - Siswa: "Meutia Warman"
   - Description: "Ini adalah test pengajuan konseling"
   - Status: Menunggu

#### **Step 5: Proses Pengajuan**
1. Klik **"✓ Selesaikan Konseling"**
2. Isi laporan hasil konseling
3. Isi motivasi untuk siswa
4. Klik **"Selesaikan Sesi"**
5. ✅ Pengajuan hilang dari daftar pending
6. ✅ Muncul di "Riwayat Konseling Terbaru"

---

## 📊 Mapping Guru

| No | Nama Guru | Email | Status di Siswa Dashboard |
|----|-----------|-------|---------------------------|
| 1 | Heni Siswati S.Psi | heni@starbhak.com | Online |
| 2 | Kasandra Fitriani N S.Pd | caca@starbhak.com | Offline |
| 3 | Ika Rafika S.Pd | ika@starbhak.com | Offline |
| 4 | Nadya Afriliani Ariesta | nadya@starbhak.com | Offline |

**Demo Accounts:**
- Password semua: `password123`

---

## 🐛 Troubleshooting

### Pengajuan Tidak Muncul di Guru Dashboard

**Cek 1: Data di localStorage**
```javascript
// Buka DevTools Console (F12)
console.log(JSON.parse(localStorage.getItem('studentBookings')));

// Cek apakah ada guruEmail
// Output harus punya field: guruEmail, guruId
```

**Cek 2: Email Guru yang Login**
```javascript
// Di guru dashboard, console.log
console.log(session?.user?.email);

// Harus cocok dengan guruEmail di booking
```

**Cek 3: Filter Function**
```javascript
// Di loadPendingRequests, tambah console.log
console.log('Guru ID:', guruId);
console.log('Bookings:', studentBookings);
console.log('Filtered:', pending);
```

### Pengajuan Muncul di Semua Guru

**Masalah:** Filter tidak jalan, semua guru lihat semua pengajuan

**Solusi:** Cek apakah `guruEmail` tersimpan dengan benar
```javascript
// Pastikan di handleSubmitBooking ada:
guruId: selectedCounselor.email,
guruEmail: selectedCounselor.email,
```

### Polling Tidak Jalan

**Masalah:** Pengajuan baru tidak muncul otomatis

**Solusi:** Refresh manual atau tunggu 2 detik (polling interval)

---

## 📝 Summary

### Files Modified:
1. ✅ `app/dashboard/siswa/page.jsx`
   - Tambah email di counselors data
   - Simpan guruId saat booking

2. ✅ `app/dashboard/guru/page.jsx`
   - Update filter pakai email
   - Gunakan email sebagai identifier

### Key Changes:
- ✅ Counselors sekarang punya field `email`
- ✅ Booking object punya `guruId`, `guruEmail`, `guruName`
- ✅ Filter di guru dashboard cek `guruId` atau `guruEmail`
- ✅ Auto-refresh setiap 2 detik dengan polling

### Benefits:
- ✅ Pengajuan siswa langsung muncul di guru yang dipilih
- ✅ Tidak muncul di guru lain
- ✅ Real-time update dengan polling
- ✅ Data lengkap (info siswa + info guru)

---

## 🎉 Selesai!

Sekarang pengajuan konseling siswa akan muncul di dashboard guru yang dipilih!

**Test sekarang:**
1. Login sebagai siswa
2. Ajukan konseling ke guru Caca
3. Login sebagai guru Caca
4. ✅ Pengajuan muncul di dashboard!
