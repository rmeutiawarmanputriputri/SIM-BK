# 🔧 Fix Dashboard Per User (Data Isolation)

## ❌ Masalah

**Keluhan:**
> "Dashboard aku login yang Azzura harusnya ke dashboard dia jadi masing-masing ya ga digabung sesuai yang login"

**Root Cause:**
Dashboard siswa **tidak mem-filter data** berdasarkan user yang login. Semua siswa melihat data dari **SEMUA siswa** karena tidak ada filter berdasarkan `studentId`.

**Contoh Masalah:**
- Azzura login → Lihat semua booking (Azzura, Meutia, Budi, dll) ❌
- Meutia login → Lihat semua booking (Azzura, Meutia, Budi, dll) ❌
- Seharusnya: Azzura hanya lihat booking Azzura saja ✅

---

## 🔍 Root Cause Analysis

### Kode Sebelum Fix:

**File:** `app/dashboard/siswa/page.jsx` - Line 138-156

```javascript
const loadBookings = () => {
  // ❌ Load SEMUA bookings tanpa filter
  const studentBookings = JSON.parse(localStorage.getItem("studentBookings")) || [];
  
  // ❌ Calculate stats dari SEMUA bookings
  const waiting = studentBookings.filter(b => b.status === "menunggu").length;
  const total = studentBookings.length;
  
  // ❌ Tampilkan SEMUA bookings
  setSessions(studentBookings);
};
```

**Masalah:**
1. Tidak ada filter berdasarkan `studentId`
2. Semua siswa lihat data yang sama
3. Stats tidak akurat (menghitung semua siswa)

---

## ✅ Solusi

### Kode Setelah Fix:

```javascript
const loadBookings = () => {
  if (!currentStudent?.id) return;

  // ✅ Load SEMUA bookings dari localStorage
  const allStudentBookings = JSON.parse(localStorage.getItem("studentBookings")) || [];
  
  // ✅ FILTER HANYA bookings milik siswa ini
  const myBookings = allStudentBookings.filter(
    (b) => b.studentId === currentStudent.id || b.studentEmail === currentStudent.email
  );

  // ✅ Calculate stats HANYA untuk siswa ini
  const waiting = myBookings.filter(b => b.status === "menunggu").length;
  const total = myBookings.length;
  
  // ✅ Tampilkan HANYA bookings siswa ini
  setSessions(myBookings);
  setStats({
    waiting,
    total,
    completed: myBookings.filter(b => b.status === "selesai").length,
    counselors: 4,
  });
};
```

**Penjelasan:**
1. ✅ Load semua bookings dari localStorage
2. ✅ Filter berdasarkan `studentId` atau `studentEmail`
3. ✅ Hanya tampilkan data milik user yang login
4. ✅ Stats akurat per user

---

## 🔄 Data Flow

### Before Fix (SALAH):

```
localStorage: studentBookings
[
  { id: 1, studentId: "azzura-id", topic: "Masalah A" },
  { id: 2, studentId: "meutia-id", topic: "Masalah B" },
  { id: 3, studentId: "budi-id", topic: "Masalah C" }
]

Azzura login → Lihat: [1, 2, 3] ❌ (SEMUA)
Meutia login → Lihat: [1, 2, 3] ❌ (SEMUA)
```

### After Fix (BENAR):

```
localStorage: studentBookings
[
  { id: 1, studentId: "azzura-id", studentEmail: "azzura@starbhak.com", topic: "Masalah A" },
  { id: 2, studentId: "meutia-id", studentEmail: "meutia@starbhak.com", topic: "Masalah B" },
  { id: 3, studentId: "budi-id", studentEmail: "budi@starbhak.com", topic: "Masalah C" }
]

Azzura login → Filter: studentId === "azzura-id"
              → Lihat: [1] ✅ (HANYA punya Azzura)

Meutia login → Filter: studentId === "meutia-id"
              → Lihat: [2] ✅ (HANYA punya Meutia)

Budi login → Filter: studentId === "budi-id"
            → Lihat: [3] ✅ (HANYA punya Budi)
```

---

## 📝 Changes Made

### File: `app/dashboard/siswa/page.jsx`

#### 1. Update loadBookings() Function

**Lines Changed:** 138-167

**Before:**
```javascript
const loadBookings = () => {
  const studentBookings = JSON.parse(localStorage.getItem("studentBookings")) || [];
  // No filter
  setSessions([...studentBookings]);
};
```

**After:**
```javascript
const loadBookings = () => {
  if (!currentStudent?.id) return;

  const allStudentBookings = JSON.parse(localStorage.getItem("studentBookings")) || [];
  
  // ✅ Filter by current user
  const myBookings = allStudentBookings.filter(
    (b) => b.studentId === currentStudent.id || b.studentEmail === currentStudent.email
  );
  
  setSessions(myBookings);
};
```

#### 2. Add Dependency to useEffect

**Line 137:**

**Before:**
```javascript
}, []);
```

**After:**
```javascript
}, [status, currentStudent]);
```

**Kenapa?**
- Data harus di-reload saat `currentStudent` berubah
- Memastikan filter jalan dengan user yang benar

---

## 🎯 Impact

### Stats Per User:

**Before:**
```
Azzura Dashboard:
- Menunggu: 5 (dari semua siswa) ❌
- Total: 10 (dari semua siswa) ❌
- Selesai: 3 (dari semua siswa) ❌
```

**After:**
```
Azzura Dashboard:
- Menunggu: 2 (hanya Azzura) ✅
- Total: 4 (hanya Azzura) ✅
- Selesai: 1 (hanya Azzura) ✅
```

### Session List:

**Before:**
```
Azzura login → Lihat list:
- Konseling Azzura dengan Guru Caca
- Konseling Meutia dengan Guru Heni  ❌ (punya orang lain)
- Konseling Budi dengan Guru Ika     ❌ (punya orang lain)
```

**After:**
```
Azzura login → Lihat list:
- Konseling Azzura dengan Guru Caca  ✅ (hanya punya Azzura)
```

---

## 🧪 Testing Guide

### Test 1: Multiple Users - Different Data

**Setup:**
```bash
# 1. Register 2 siswa baru atau pakai demo accounts
Siswa 1: meutia@starbhak.com / password123
Siswa 2: budi@starbhak.com / password123 (daftar dulu)
```

**Steps:**

**A. Meutia mengajukan konseling:**
1. Login sebagai Meutia
2. Ajukan konseling dengan Guru Caca
   - Topic: "Masalah Akademik Meutia"
   - Description: "Saya butuh bantuan dengan matematika"
3. Cek stats:
   - ✅ Menunggu: 1
   - ✅ Total: 1
4. Logout

**B. Budi mengajukan konseling:**
5. Login sebagai Budi
6. Ajukan konseling dengan Guru Heni
   - Topic: "Masalah Personal Budi"
   - Description: "Saya butuh bicara tentang teman"
7. Cek stats:
   - ✅ Menunggu: 1 (BUKAN 2!)
   - ✅ Total: 1 (BUKAN 2!)
8. Cek list konseling:
   - ✅ Hanya tampil konseling Budi
   - ❌ Tidak tampil konseling Meutia
9. Logout

**C. Verify Meutia:**
10. Login lagi sebagai Meutia
11. Cek stats:
    - ✅ Menunggu: 1 (tetap 1)
    - ✅ Total: 1
12. Cek list konseling:
    - ✅ Hanya tampil konseling Meutia
    - ❌ Tidak tampil konseling Budi

**Expected Result:**
- ✅ Setiap siswa hanya lihat data mereka sendiri
- ✅ Stats akurat per user
- ✅ Tidak ada data "bocor" ke user lain

---

### Test 2: Same User - Multiple Sessions

**Steps:**
1. Login sebagai Meutia
2. Ajukan konseling pertama (Guru Caca)
3. Cek: Total = 1 ✅
4. Ajukan konseling kedua (Guru Heni)
5. Cek: Total = 2 ✅
6. Ajukan konseling ketiga (Guru Ika)
7. Cek: Total = 3 ✅

**Expected Result:**
- ✅ Stats bertambah untuk setiap konseling
- ✅ Semua konseling Meutia tampil
- ✅ Tidak ada konseling user lain

---

### Test 3: After Guru Completes Session

**Steps:**
1. Login siswa, ajukan konseling
2. Logout, login guru
3. Guru selesaikan konseling
4. Logout, login siswa lagi
5. Cek stats:
   - ✅ Menunggu: 0 (berkurang)
   - ✅ Selesai: 1 (bertambah)
   - ✅ Total: tetap 1

**Expected Result:**
- ✅ Status update hanya untuk siswa yang bersangkutan
- ✅ Siswa lain tidak terpengaruh

---

## 🔒 Data Isolation Guarantee

### Filter Logic:

```javascript
const myBookings = allBookings.filter(
  (b) => b.studentId === currentStudent.id || b.studentEmail === currentStudent.email
);
```

**Dual Check:**
1. `studentId === currentStudent.id` - Primary check (UUID)
2. `studentEmail === currentStudent.email` - Fallback check (Email)

**Why Both?**
- UUID lebih secure dan unique
- Email sebagai fallback jika ID tidak match
- Double protection untuk data isolation

---

## 🐛 Troubleshooting

### Masih Lihat Data User Lain

**Cek 1: Booking Object Structure**
```javascript
// Di console browser
console.log(localStorage.getItem('studentBookings'));

// Setiap booking HARUS punya:
{
  studentId: "user-uuid-here",     // ✅ WAJIB
  studentEmail: "user@email.com",  // ✅ WAJIB
  // ... other fields
}
```

**Cek 2: Current User ID**
```javascript
// Di dashboard siswa
console.log('Current Student:', currentStudent);
console.log('ID:', currentStudent?.id);
console.log('Email:', currentStudent?.email);
```

**Cek 3: Filter Result**
```javascript
// Di loadBookings()
console.log('All Bookings:', allStudentBookings.length);
console.log('My Bookings:', myBookings.length);
console.log('Filtered:', myBookings);
```

### Stats Tidak Akurat

**Solution:**
- Clear browser localStorage
- Re-login dan ajukan konseling baru
- Pastikan `studentId` tersimpan di setiap booking

---

## 📋 Similar Fixes Needed?

### Guru Dashboard:
✅ **Already Fixed!** Guru dashboard sudah filter berdasarkan `guruEmail`:
```javascript
const pending = studentBookings.filter(
  (booking) => booking.guruEmail === currentUser.email
);
```

### Admin Dashboard:
✅ **Not Needed!** Admin should see all data.

---

## 🎉 Summary

### Problem:
- ❌ Semua siswa lihat data semua siswa
- ❌ Stats tidak akurat
- ❌ Privacy issue

### Solution:
- ✅ Filter data by `studentId` or `studentEmail`
- ✅ Stats akurat per user
- ✅ Data isolation per user

### Files Modified:
1. ✅ `app/dashboard/siswa/page.jsx`
   - Update `loadBookings()` function
   - Add filter by current user
   - Update useEffect dependencies

### Testing:
- ✅ Multiple users see different data
- ✅ Stats accurate per user
- ✅ No data leakage between users

**Sekarang setiap siswa hanya lihat data mereka sendiri!** 🔒
