# 🔧 Fix Import Path Error

## ❌ Masalah: File Context Tidak Terpanggil

**Error:** Module not found atau Cannot find module

**Penyebab:** Path import salah!

---

## 🔍 Root Cause Analysis

### Struktur Folder:
```
app/
├── context/
│   └── CounselingContext.js  ← Context ada di sini
└── dashboard/
    ├── admin/
    │   └── page.jsx  ← Admin dashboard di sini
    ├── guru/
    │   └── page.jsx
    └── siswa/
        └── page.jsx
```

### Path Calculation:

**Dari `app/dashboard/admin/page.jsx` ke `app/context/CounselingContext.js`:**

```
app/dashboard/admin/page.jsx
       ↓ ../ (naik 1 level)
app/dashboard/
       ↓ ../ (naik 1 level lagi)
app/
       ↓ context/ (masuk folder context)
app/context/CounselingContext.js
```

**Kesimpulan:** Butuh `../../` bukan `../`

---

## ✅ Perbaikan

### File: `app/dashboard/admin/page.jsx`

```javascript
// ❌ SALAH (hanya naik 1 level)
import { useCounseling } from "../context/CounselingContext";

// ✅ BENAR (naik 2 level)
import { useCounseling } from "../../context/CounselingContext";
```

---

## 📋 Summary Semua Perbaikan Path

### Admin Dashboard
**File:** `app/dashboard/admin/page.jsx`
- ✅ Import path: `../../context/CounselingContext`
- ✅ Uses: `useCounseling()` hook

### Guru Dashboard
**File:** `app/dashboard/guru/page.jsx`
- ✅ Tidak pakai context
- ✅ Pakai NextAuth `useSession()` langsung

### Siswa Dashboard
**File:** `app/dashboard/siswa/page.jsx`
- ✅ Tidak pakai context
- ✅ Pakai NextAuth `useSession()` langsung

---

## 🧪 Cara Test

### 1. Cek Server Running
```bash
# Dev server harus running di http://localhost:3000
npm run dev
```

### 2. Test Admin Dashboard (yang pakai context)
```bash
# Buka browser
http://localhost:3000/login

# Login dengan admin (jika database sudah setup)
Email: admin@starbhak.com
Password: password123

# Setelah login → redirect ke /dashboard/admin
# Tidak boleh ada error "Cannot find module"
```

### 3. Cek Console Browser
- Buka DevTools (F12)
- Tab Console
- ✅ Tidak ada error merah
- ✅ Tidak ada warning import

---

## 🐛 Troubleshooting

### Error: "Cannot find module '../../context/CounselingContext'"
**Penyebab:** File context tidak ada atau nama salah

**Solusi:**
```bash
# Cek apakah file ada
ls app/context/CounselingContext.js

# Jika tidak ada, file mungkin bernama lain
ls app/context/
```

### Error: "useCounseling is not a function"
**Penyebab:** Context tidak di-export dengan benar

**Solusi:** Cek file `app/context/CounselingContext.js`:
```javascript
export function useCounseling() {
  const context = useContext(CounselingContext);
  if (!context) {
    throw new Error("useCounseling must be used within CounselingProvider");
  }
  return context;
}
```

### Error: "useCounseling must be used within CounselingProvider"
**Penyebab:** Context Provider belum di-wrap di layout

**Solusi:** Cek file `app/layout.js`:
```javascript
import { CounselingProvider } from "./context/CounselingContext";

export default function RootLayout({ children }) {
  return (
    <html>
      <body>
        <SessionProvider>
          <CounselingProvider>
            {children}
          </CounselingProvider>
        </SessionProvider>
      </body>
    </html>
  );
}
```

---

## 📝 Relative Path Cheatsheet

### From Dashboard Folders:

```
app/dashboard/admin/page.jsx
  → app/context/           = ../../context/
  → app/components/        = ../../components/
  → app/lib/               = ../../lib/

app/dashboard/guru/page.jsx
  → app/context/           = ../../context/
  
app/dashboard/siswa/page.jsx
  → app/context/           = ../../context/
```

### General Rule:
- `../` = naik 1 level (ke parent folder)
- `../../` = naik 2 level (ke grandparent folder)
- `../../../` = naik 3 level (dst...)

---

## ✅ Checklist Fix

- [x] Typo nama file: CountselingContext → CounselingContext
- [x] Path import: `../` → `../../`
- [x] Context lengkap dengan semua fungsi
- [x] NextAuth integration di Context
- [x] Dev server restarted
- [x] Import path verified

---

## 🎉 Selesai!

Path import sudah diperbaiki! Sekarang:
- ✅ Admin dashboard bisa import context
- ✅ useCounseling() bisa dipanggil
- ✅ Tidak ada error "Cannot find module"

**Next Step:** Setup database dan test semua fitur!
