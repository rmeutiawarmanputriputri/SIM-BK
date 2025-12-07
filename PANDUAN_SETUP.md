# 🚀 Panduan Setup dan Perbaikan Login/Register

## ✅ Perbaikan yang Sudah Dilakukan

Saya telah memperbaiki beberapa bug di aplikasi Anda:

### 1. **Login Error Handling**
- ✅ Error sekarang menampilkan pesan spesifik dari server
- ✅ Login berhasil akan redirect ke dashboard sesuai role
- ✅ Console log untuk debugging

### 2. **Redirect Sesuai Role**
- ✅ Admin → `/dashboard/admin`
- ✅ Guru → `/dashboard/guru`
- ✅ Siswa → `/dashboard/siswa`

### 3. **Middleware Protection**
- ✅ Path dashboard sudah benar
- ✅ User yang belum login akan diredirect ke `/login`
- ✅ User yang sudah login tidak bisa akses halaman login/register

### 4. **Register Error Handling**
- ✅ Error message lebih informatif
- ✅ Console log untuk debugging

---

## ⚠️ MASALAH UTAMA: MySQL Server Tidak Berjalan

Error "kesalahan jaringan" terjadi karena **MySQL server belum berjalan**.

### 🔧 Cara Menjalankan MySQL Server

#### **Pilihan 1: Menggunakan XAMPP**
1. Buka **XAMPP Control Panel**
2. Klik tombol **Start** pada baris **MySQL**
3. Tunggu hingga status berubah menjadi hijau
4. MySQL akan berjalan di port 3306

#### **Pilihan 2: Menggunakan MySQL Workbench/Command**
```bash
# Windows (jika installed sebagai service)
net start MySQL80
# atau
net start MySQL

# Cek service MySQL
Get-Service -Name "MySQL*"
```

#### **Pilihan 3: Menggunakan WAMP/MAMP**
1. Buka WAMP/MAMP
2. Start All Services
3. Pastikan MySQL icon hijau

---

## 📋 Langkah-Langkah Setup Database

### 1. **Jalankan MySQL Server** (lihat cara di atas)

### 2. **Buat Database dan Tabel**

Jalankan SQL berikut di phpMyAdmin atau MySQL Workbench:

```sql
-- Buat database
CREATE DATABASE IF NOT EXISTS sim_bk;
USE sim_bk;

-- Tabel users
CREATE TABLE IF NOT EXISTS users (
  id VARCHAR(36) PRIMARY KEY,
  name VARCHAR(255) NOT NULL,
  email VARCHAR(255) UNIQUE NOT NULL,
  password VARCHAR(255) NOT NULL,
  role ENUM('admin', 'guru', 'siswa') NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Tabel siswa_profiles
CREATE TABLE IF NOT EXISTS siswa_profiles (
  id INT AUTO_INCREMENT PRIMARY KEY,
  user_id VARCHAR(36) NOT NULL,
  nis VARCHAR(50) NOT NULL,
  kelas VARCHAR(10) NOT NULL,
  jurusan VARCHAR(50),
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

-- Insert data demo
INSERT INTO users (id, name, email, password, role) VALUES
  (UUID(), 'Admin Starbhak', 'admin@starbhak.com', '$2a$10$YourHashedPassword', 'admin'),
  (UUID(), 'Heni Guru', 'heni@starbhak.com', '$2a$10$YourHashedPassword', 'guru'),
  (UUID(), 'Caca Guru', 'caca@starbhak.com', '$2a$10$YourHashedPassword', 'guru'),
  (UUID(), 'Meutia Siswa', 'meutia@starbhak.com', '$2a$10$YourHashedPassword', 'siswa');
```

**Note**: Password hash di atas adalah contoh. Gunakan password yang di-hash dengan bcrypt.

### 3. **Generate Password Hash untuk Demo Accounts**

Saya sudah membuat script untuk generate password. Jalankan:

```bash
node generate-demo-users.js
```

### 4. **Test Koneksi Database**

```bash
node test-db.js
```

Jika sukses, akan muncul:
```
✓ Connected to MySQL!
✓ Query test successful
✓ Available tables
```

---

## 🧪 Testing Login/Register

### **Test Register (Siswa)**
1. Buka http://localhost:3000/register
2. Isi form:
   - Nama: Test Siswa
   - Email: test@starbhak.com
   - Password: password123
   - NIS: 12345
   - Kelas: X
   - Jurusan: RPL
3. Klik **Daftar**
4. Jika berhasil → redirect ke `/login`

### **Test Login**
1. Buka http://localhost:3000/login
2. Login dengan akun demo:
   - **Admin**: admin@starbhak.com / password123
   - **Guru**: caca@starbhak.com / password123
   - **Siswa**: meutia@starbhak.com / password123
3. Setelah login → otomatis redirect ke dashboard sesuai role

---

## 🐛 Troubleshooting

### Error: "kesalahan jaringan"
- ✅ Pastikan MySQL server berjalan
- ✅ Cek file `.env` → kredensial database benar
- ✅ Test koneksi dengan `node test-db.js`

### Error: "Email tidak ditemukan"
- ✅ User belum terdaftar di database
- ✅ Cek tabel `users` di database

### Error: "Password salah"
- ✅ Password tidak cocok dengan hash di database
- ✅ Gunakan password123 untuk akun demo

### Redirect tidak sesuai role
- ✅ Sudah diperbaiki! Login akan redirect otomatis ke:
  - Admin → `/dashboard/admin`
  - Guru → `/dashboard/guru`
  - Siswa → `/dashboard/siswa`

### Session tidak tersimpan
- ✅ Cek `NEXTAUTH_SECRET` di file `.env`
- ✅ Restart development server: `npm run dev`

---

## 🚀 Cara Menjalankan Aplikasi

```bash
# 1. Install dependencies (jika belum)
npm install

# 2. Pastikan MySQL server berjalan

# 3. Jalankan development server
npm run dev

# 4. Buka browser
http://localhost:3000/login
```

---

## 📝 File yang Sudah Diperbaiki

1. ✅ `app/login/page.jsx` - Error handling dan redirect sesuai role
2. ✅ `app/register/page.jsx` - Error message lebih informatif
3. ✅ `middleware.js` - Path dashboard dan redirect yang benar
4. ✅ `app/api/auth/[...nextauth]/route.js` - Sudah benar
5. ✅ `lib/database.js` - Konfigurasi database sudah benar

---

## 🎯 Next Steps

1. **Jalankan MySQL Server** (XAMPP/WAMP/MySQL Service)
2. **Setup database** dengan SQL di atas
3. **Generate demo users** dengan script yang saya buat
4. **Test login** dengan akun demo
5. **Test register** dengan data baru

Jika masih ada masalah, jalankan `node test-db.js` dan screenshot hasilnya!
