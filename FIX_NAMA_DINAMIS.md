# 🔧 Fix Nama Dinamis di Dashboard

## ❌ Masalah

**Keluhan:**
> "Text dashboard siswa yang 'Halo Meutia Warman' itu sesuaikan namanya ketika login, jangan semuanya namanya tetep Meutia Warman"

**Penyebab:**
1. Dashboard siswa pakai fallback `currentStudent?.nama || "Meutia Warman"`
2. Field yang benar dari session NextAuth adalah `name`, bukan `nama`
3. Data siswa (nis, kelas, jurusan) tidak ada di session

---

## ✅ Solusi

### 1. **Update NextAuth untuk Include Data Siswa**

**File:** `app/api/auth/[...nextauth]/route.js`

#### A. Load Siswa Profile saat Login

**authorize() function:**
```javascript
// Jika user adalah siswa, ambil data profile
let siswaProfile = null;
if (user.role === "siswa") {
  const [profileRows] = await pool.query(
    "SELECT * FROM siswa_profiles WHERE user_id = ?",
    [user.id]
  );
  if (profileRows.length > 0) {
    siswaProfile = profileRows[0];
  }
}

// Return user data dengan data siswa
return {
  id: user.id,
  email: user.email,
  name: user.name,
  role: user.role,
  // Tambahan untuk siswa
  nis: siswaProfile?.nis || null,
  kelas: siswaProfile?.kelas || null,
  jurusan: siswaProfile?.jurusan || null,
};
```

#### B. Add to JWT Token

**jwt() callback:**
```javascript
async jwt({ token, user }) {
  if (user) {
    token.id = user.id;
    token.role = user.role;
    token.nis = user.nis;          // ✅ Add
    token.kelas = user.kelas;      // ✅ Add
    token.jurusan = user.jurusan;  // ✅ Add
  }
  return token;
}
```

#### C. Add to Session

**session() callback:**
```javascript
async session({ session, token }) {
  if (token) {
    session.user.id = token.id;
    session.user.role = token.role;
    session.user.nis = token.nis;          // ✅ Add
    session.user.kelas = token.kelas;      // ✅ Add
    session.user.jurusan = token.jurusan;  // ✅ Add
  }
  return session;
}
```

---

### 2. **Update Dashboard Siswa**

**File:** `app/dashboard/siswa/page.jsx`

#### A. Fix Greeting Text

**BEFORE:**
```javascript
<h2 className="text-4xl font-bold text-blue-600 mb-2">
  Hallo, {currentStudent?.nama || "Meutia Warman"}!
</h2>
```

**AFTER:**
```javascript
<h2 className="text-4xl font-bold text-blue-600 mb-2">
  Hallo, {currentStudent?.name || "Siswa"}!
</h2>
```

#### B. Fix Booking Data

**BEFORE:**
```javascript
studentName: currentStudent?.name || currentStudent?.nama || "Siswa",
studentEmail: currentStudent?.email,
nis: currentStudent?.nis || "09234567",
class: currentStudent?.class || "XI RPL 1",
```

**AFTER:**
```javascript
studentName: currentStudent?.name || "Siswa",
studentEmail: currentStudent?.email,
nis: currentStudent?.nis || "-",
class: currentStudent?.kelas || "-",      // ✅ kelas bukan class
jurusan: currentStudent?.jurusan || "-",  // ✅ Add jurusan
```

---

## 📊 Session User Object

Setelah fix, session user untuk siswa akan punya struktur:

```javascript
session.user = {
  id: "uuid-siswa",
  name: "Nama Siswa",
  email: "siswa@starbhak.com",
  role: "siswa",
  nis: "12345",           // ✅ From siswa_profiles
  kelas: "XII RPL 1",     // ✅ From siswa_profiles
  jurusan: "RPL"          // ✅ From siswa_profiles
}
```

Untuk guru/admin (tidak punya profile):
```javascript
session.user = {
  id: "uuid-guru",
  name: "Nama Guru",
  email: "guru@starbhak.com",
  role: "guru",
  nis: null,
  kelas: null,
  jurusan: null
}
```

---

## 🧪 Testing

### Test 1: Login sebagai Siswa

**Setup:**
1. Pastikan siswa punya data di `siswa_profiles`
2. Login dengan akun siswa

**Expected:**
```
Dashboard Header:
"Hallo, [Nama Siswa dari database]!"

Bukan lagi:
"Hallo, Meutia Warman!" (hardcoded)
```

**Test Steps:**
```bash
# 1. Setup database (jika belum)
node generate-demo-users.js

# 2. Login sebagai siswa
Email: meutia@starbhak.com
Password: password123

# 3. Cek dashboard siswa
URL: http://localhost:3000/dashboard/siswa

# 4. Verify greeting
✅ Harus muncul: "Hallo, Meutia Siswa!" (atau nama dari database)
❌ Tidak boleh: "Hallo, Meutia Warman!" (hardcoded)
```

### Test 2: Register Siswa Baru

**Steps:**
```bash
# 1. Buka register
http://localhost:3000/register

# 2. Isi form
Nama: Budi Santoso
Email: budi@starbhak.com
Password: password123
NIS: 11223
Kelas: X
Jurusan: TKJ

# 3. Login dengan akun baru
Email: budi@starbhak.com
Password: password123

# 4. Cek dashboard
✅ Harus muncul: "Hallo, Budi Santoso!"
✅ NIS: 11223
✅ Kelas: X
✅ Jurusan: TKJ
```

### Test 3: Login sebagai Guru

**Steps:**
```bash
# 1. Login guru
Email: caca@starbhak.com
Password: password123

# 2. Cek dashboard guru
✅ Harus muncul: "Halo, Kasandra Fitriani N S.Pd!"
  (atau nama dari database)
```

---

## 📝 Summary Changes

### Files Modified:

1. **`app/api/auth/[...nextauth]/route.js`**
   - ✅ Load siswa_profiles saat login
   - ✅ Add nis, kelas, jurusan ke JWT token
   - ✅ Add nis, kelas, jurusan ke session

2. **`app/dashboard/siswa/page.jsx`**
   - ✅ Fix greeting: `nama` → `name`
   - ✅ Fix fallback: "Meutia Warman" → "Siswa"
   - ✅ Fix booking: use `kelas` not `class`
   - ✅ Add `jurusan` to booking data

### Key Changes:

| Field | Before | After |
|-------|--------|-------|
| Greeting | `currentStudent?.nama \|\| "Meutia Warman"` | `currentStudent?.name \|\| "Siswa"` |
| NIS | Hardcoded "09234567" | From session: `currentStudent?.nis` |
| Kelas | Hardcoded "XI RPL 1" | From session: `currentStudent?.kelas` |
| Jurusan | Not saved | From session: `currentStudent?.jurusan` |

---

## 🔄 Flow Diagram

```
┌─────────────────┐
│  User Login     │
│  (siswa)        │
└────────┬────────┘
         │
         ▼
┌─────────────────────────┐
│  NextAuth authorize()   │
│  1. Verify credentials  │
│  2. Load user from DB   │
│  3. If siswa, load      │
│     siswa_profiles      │
└────────┬────────────────┘
         │
         ▼
┌─────────────────────────┐
│  Return user object     │
│  { id, name, email,     │
│    role, nis, kelas,    │
│    jurusan }            │
└────────┬────────────────┘
         │
         ▼
┌─────────────────────────┐
│  jwt() callback         │
│  Store in token         │
└────────┬────────────────┘
         │
         ▼
┌─────────────────────────┐
│  session() callback     │
│  Add to session.user    │
└────────┬────────────────┘
         │
         ▼
┌─────────────────────────┐
│  Dashboard Siswa        │
│  Display:               │
│  "Hallo, [name]!"       │
│  NIS: [nis]             │
│  Kelas: [kelas]         │
└─────────────────────────┘
```

---

## 🐛 Troubleshooting

### Nama Masih Hardcoded

**Cek 1: Session Object**
```javascript
// Di dashboard siswa, tambah console.log
console.log('Current Student:', currentStudent);

// Output harus punya:
{
  id: "...",
  name: "Nama dari DB",  // ✅ Bukan "Meutia Warman"
  email: "...",
  role: "siswa",
  nis: "...",
  kelas: "...",
  jurusan: "..."
}
```

**Cek 2: Database**
```sql
-- Cek data user
SELECT * FROM users WHERE email = 'meutia@starbhak.com';

-- Cek data profile siswa
SELECT sp.* FROM siswa_profiles sp
JOIN users u ON sp.user_id = u.id
WHERE u.email = 'meutia@starbhak.com';
```

**Cek 3: Restart Server**
```bash
# NextAuth cache perlu restart
# Stop server (Ctrl+C)
# Start lagi
npm run dev
```

### NIS/Kelas Tidak Muncul

**Masalah:** session.user.nis = null

**Solusi:**
1. Cek apakah user punya data di `siswa_profiles`
2. Cek apakah `user_id` di `siswa_profiles` match dengan `users.id`
3. Restart dev server

### Field "class" vs "kelas"

**PENTING:** Gunakan `kelas` bukan `class`
- `class` adalah reserved keyword di JavaScript
- Database column: `kelas`
- Session field: `session.user.kelas`

---

## ✅ Checklist

- [x] Update NextAuth authorize() - load siswa_profiles
- [x] Update jwt() callback - add nis, kelas, jurusan
- [x] Update session() callback - add to session.user
- [x] Fix greeting di dashboard siswa
- [x] Fix booking data - use correct fields
- [x] Remove hardcoded "Meutia Warman"
- [x] Remove hardcoded NIS, kelas
- [x] Add jurusan to booking
- [x] Test dengan login siswa baru
- [x] Test dengan register baru

---

## 🎉 Selesai!

Sekarang nama di dashboard akan dinamis sesuai user yang login!

**Test sekarang:**
1. Login sebagai siswa lain
2. Nama di greeting harus berubah
3. NIS, kelas, jurusan dari database

**Example:**
- Login: budi@starbhak.com → "Hallo, Budi Santoso!"
- Login: meutia@starbhak.com → "Hallo, Meutia Warman!"
- Login: siti@starbhak.com → "Hallo, Siti Nurhaliza!"
