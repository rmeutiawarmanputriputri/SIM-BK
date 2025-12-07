# ✅ Checklist Setup - Ikuti Step by Step

## 📌 LANGKAH 1: Start MySQL Server

**Pilih salah satu cara:**

### Jika pakai XAMPP:
- [ ] Buka **XAMPP Control Panel**
- [ ] Klik tombol **Start** di baris **MySQL**
- [ ] Tunggu sampai background jadi hijau
- [ ] ✅ MySQL sudah berjalan!

### Jika pakai WAMP:
- [ ] Buka **WAMP**
- [ ] Klik **Start All Services**
- [ ] Icon WAMP jadi hijau
- [ ] ✅ MySQL sudah berjalan!

### Jika pakai Command/PowerShell:
```powershell
net start MySQL
# atau
net start MySQL80
```

---

## 📌 LANGKAH 2: Setup Database

### Cara 1: Pakai phpMyAdmin (Mudah)
- [ ] Buka browser: http://localhost/phpmyadmin
- [ ] Klik tab **SQL**
- [ ] Copy semua isi file `setup-database.sql`
- [ ] Paste ke kolom SQL
- [ ] Klik **Go** / **Kirim**
- [ ] ✅ Database dan tabel sudah dibuat!

### Cara 2: Pakai MySQL Workbench
- [ ] Buka MySQL Workbench
- [ ] Connect ke localhost
- [ ] File → Open SQL Script → pilih `setup-database.sql`
- [ ] Klik tombol **Execute** (petir)
- [ ] ✅ Database dan tabel sudah dibuat!

---

## 📌 LANGKAH 3: Generate Demo Users

Di terminal/PowerShell, jalankan:

```bash
node generate-demo-users.js
```

**Output yang benar:**
```
🔄 Connecting to database...
✓ Connected to MySQL!

🔐 Password hash generated

👥 Inserting demo users...

✓ admin@starbhak.com - Created successfully (admin)
✓ heni@starbhak.com - Created successfully (guru)
✓ caca@starbhak.com - Created successfully (guru)
✓ nadya@starbhak.com - Created successfully (guru)
✓ ika@starbhak.com - Created successfully (guru)
✓ meutia@starbhak.com - Created successfully (siswa)

✅ Demo users setup complete!
```

- [ ] ✅ Demo users berhasil dibuat!

---

## 📌 LANGKAH 4: Test Koneksi Database

```bash
node test-db.js
```

**Output yang benar:**
```
✓ Connected to MySQL!
✓ Query test successful
✓ Available tables
```

- [ ] ✅ Koneksi database berhasil!

---

## 📌 LANGKAH 5: Jalankan Aplikasi

```bash
npm run dev
```

**Output yang benar:**
```
  ▲ Next.js 15.x.x
  - Local:        http://localhost:3000
  
✓ Ready in 2s
```

- [ ] ✅ Aplikasi berjalan di http://localhost:3000

---

## 📌 LANGKAH 6: Test Login

### Buka browser: http://localhost:3000/login

### Test dengan akun Admin:
- [ ] Email: `admin@starbhak.com`
- [ ] Password: `password123`
- [ ] Klik **Login**
- [ ] ✅ Redirect ke `/dashboard/admin`

### Test dengan akun Guru:
- [ ] Email: `caca@starbhak.com`
- [ ] Password: `password123`
- [ ] Klik **Login**
- [ ] ✅ Redirect ke `/dashboard/guru`

### Test dengan akun Siswa:
- [ ] Email: `meutia@starbhak.com`
- [ ] Password: `password123`
- [ ] Klik **Login**
- [ ] ✅ Redirect ke `/dashboard/siswa`

---

## 📌 LANGKAH 7: Test Register (Opsional)

### Buka: http://localhost:3000/register

- [ ] Isi form dengan data baru
- [ ] Klik **Daftar**
- [ ] ✅ Redirect ke `/login`
- [ ] Login dengan akun baru
- [ ] ✅ Redirect ke `/dashboard/siswa`

---

## 🐛 Troubleshooting

### Jika muncul error "ECONNREFUSED":
❌ MySQL server belum jalan
➡️ Kembali ke **LANGKAH 1**

### Jika muncul error "ER_BAD_DB_ERROR":
❌ Database belum dibuat
➡️ Kembali ke **LANGKAH 2**

### Jika muncul error "Email tidak ditemukan":
❌ Demo users belum dibuat
➡️ Kembali ke **LANGKAH 3**

### Jika redirect tidak sesuai role:
✅ Sudah diperbaiki! Coba logout dan login lagi
➡️ Clear browser cache atau pakai incognito

---

## 📝 Summary Perbaikan

### ✅ Yang Sudah Diperbaiki:

1. **Login Error Handling** ✅
   - Error message sekarang lebih jelas
   - Tidak lagi generic "kesalahan jaringan"

2. **Redirect Sesuai Role** ✅
   - Admin → `/dashboard/admin`
   - Guru → `/dashboard/guru`
   - Siswa → `/dashboard/siswa`

3. **Middleware Protection** ✅
   - Path dashboard sudah benar
   - Proteksi akses sesuai role

4. **Register Flow** ✅
   - Error handling lebih baik
   - Success message jelas

### 📁 File yang Diubah:
- `app/login/page.jsx`
- `app/register/page.jsx`
- `middleware.js`

### 🆕 File Baru:
- `PANDUAN_SETUP.md` - Panduan lengkap
- `CHECKLIST_SETUP.md` - Checklist ini
- `generate-demo-users.js` - Script generate users
- `setup-database.sql` - SQL setup database
- `tmp_rovodev_test-db-simple.js` - Test koneksi

---

## 🎉 Selesai!

Jika semua checklist sudah ✅, aplikasi Anda siap digunakan!

**Akun Demo:**
- Admin: admin@starbhak.com / password123
- Guru: caca@starbhak.com / password123
- Siswa: meutia@starbhak.com / password123
