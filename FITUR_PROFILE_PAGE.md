# 👤 Fitur Profile Page

## 📋 Overview

Halaman profile lengkap untuk setiap user dengan fitur:
- ✅ Avatar dengan inisial nama
- ✅ Cover image gradient
- ✅ Info basic (nama, email, phone, address)
- ✅ Info role-specific (NIS/NIP, kelas, jurusan)
- ✅ Edit profile mode
- ✅ Bio section
- ✅ Statistics per role
- ✅ Responsive design

---

## 🎨 Features

### 1. **Profile Header**
- Avatar bulat dengan gradient
- Inisial nama (2 huruf pertama)
- Camera button untuk upload foto (placeholder)
- Cover image gradient purple-pink-blue
- Role badge (Admin/Guru/Siswa)

### 2. **Basic Information**
- Full Name (editable)
- Email (read-only)
- Phone Number (editable)
- Address (editable)

### 3. **Role-Specific Info**

**Siswa:**
- NIS
- Kelas
- Jurusan

**Guru:**
- NIP
- Mata Pelajaran

**Admin:**
- Additional info

### 4. **Edit Mode**
- Toggle edit dengan tombol "Edit Profile"
- Form editable untuk:
  - Name
  - Phone
  - Address
  - Bio
- Save/Cancel buttons
- Loading state saat save

### 5. **Statistics Cards**

**Siswa Stats:**
- Konseling Aktif
- Konseling Selesai
- Total Konseling

**Guru Stats:**
- Menunggu
- Jadwal Aktif
- Selesai
- Total Siswa

---

## 🎯 Usage

### Access Profile Page

**URL:** `http://localhost:3000/profile`

**From Dashboard:**
Add profile link di navbar/header setiap dashboard

---

## 📝 Implementation Details

### File: `app/profile/page.jsx`

**Main Features:**

1. **Session-based Data:**
```javascript
const { data: session, status } = useSession();
const currentUser = session?.user;
```

2. **Edit State:**
```javascript
const [isEditing, setIsEditing] = useState(false);
const [formData, setFormData] = useState({...});
```

3. **Avatar Initials:**
```javascript
const getInitials = (name) => {
  if (!name) return "U";
  return name
    .split(" ")
    .map((n) => n[0])
    .join("")
    .toUpperCase()
    .slice(0, 2);
};
```

4. **Role Badge Color:**
```javascript
const getRoleBadgeColor = (role) => {
  switch (role) {
    case "admin": return "bg-red-100 text-red-800";
    case "guru": return "bg-green-100 text-green-800";
    case "siswa": return "bg-blue-100 text-blue-800";
  }
};
```

---

## 🔗 Add Profile Link to Dashboards

### Admin Dashboard

**File:** `app/dashboard/admin/page.jsx`

**Add to header (near logout button):**
```jsx
<Link href="/profile" className="text-gray-600 hover:text-gray-900">
  <User size={20} />
</Link>
```

### Guru Dashboard

**File:** `app/dashboard/guru/page.jsx`

**Add to navbar:**
```jsx
<Link 
  href="/profile"
  className="flex items-center gap-2 text-sm text-gray-600 hover:text-gray-900"
>
  <User className="w-5 h-5" />
  Profile
</Link>
```

### Siswa Dashboard

**File:** `app/dashboard/siswa/page.jsx`

**Add to header:**
```jsx
<Link href="/profile">
  <button className="p-2 hover:bg-gray-100 rounded-lg transition">
    <User size={24} className="text-gray-600" />
  </button>
</Link>
```

---

## 🧪 Testing

### Test 1: View Profile (Siswa)

**Steps:**
1. Login sebagai siswa: meutia@starbhak.com / password123
2. Navigate to: http://localhost:3000/profile
3. Verify display:
   - ✅ Avatar dengan inisial "MW"
   - ✅ Nama: Meutia Warman
   - ✅ Email: meutia@starbhak.com
   - ✅ Role badge: SISWA (blue)
   - ✅ NIS, Kelas, Jurusan muncul
   - ✅ Statistics cards untuk siswa

---

### Test 2: Edit Profile

**Steps:**
1. Klik "Edit Profile" button
2. Update fields:
   - Phone: 08123456789
   - Address: Jl. Raya No. 123, Jakarta
   - Bio: Siswa kelas XII RPL
3. Klik "Save"
4. Verify:
   - ✅ Loading state muncul
   - ✅ Alert "Profile updated successfully!"
   - ✅ Form kembali ke read mode
   - ✅ Data ter-update (simulated)

---

### Test 3: View Profile (Guru)

**Steps:**
1. Login sebagai guru: caca@starbhak.com / password123
2. Navigate to: http://localhost:3000/profile
3. Verify display:
   - ✅ Avatar dengan inisial "KF"
   - ✅ Nama: Kasandra Fitriani N S.Pd
   - ✅ Role badge: GURU (green)
   - ✅ NIP muncul
   - ✅ Mata Pelajaran: Bimbingan Konseling
   - ✅ Statistics cards untuk guru (4 metrics)

---

### Test 4: Cancel Edit

**Steps:**
1. Klik "Edit Profile"
2. Ubah beberapa field
3. Klik "Cancel"
4. Verify:
   - ✅ Form kembali ke read mode
   - ✅ Data tidak berubah (reset ke original)

---

### Test 5: Back Button

**Steps:**
1. Di profile page, klik "Back to Dashboard"
2. Verify:
   - ✅ Redirect ke dashboard sesuai role
   - ✅ Admin → /dashboard/admin
   - ✅ Guru → /dashboard/guru
   - ✅ Siswa → /dashboard/siswa

---

## 📊 Profile Layout

```
┌─────────────────────────────────────────────────┐
│ [←Back to Dashboard]                            │
├─────────────────────────────────────────────────┤
│ ▓▓▓▓▓▓▓▓ Cover Image (Gradient) ▓▓▓▓▓▓▓▓▓▓▓▓▓  │
│                                                 │
│   ┌───────┐                                     │
│   │  MW   │  Meutia Warman           [SISWA]   │
│   │       │  meutia@starbhak.com    [Edit]     │
│   └───────┘                                     │
│                                                 │
│  ┌─────────────────────┬─────────────────────┐ │
│  │ Basic Information   │ Student Information │ │
│  │                     │                     │ │
│  │ • Full Name         │ • NIS               │ │
│  │ • Email             │ • Kelas             │ │
│  │ • Phone Number      │ • Jurusan           │ │
│  │ • Address           │ • Bio               │ │
│  │                     │ • Member Since      │ │
│  └─────────────────────┴─────────────────────┘ │
│                                                 │
│  My Statistics                                  │
│  ┌──────────┬──────────┬──────────┐           │
│  │  Active  │ Completed│  Total   │           │
│  │    0     │    0     │    0     │           │
│  └──────────┴──────────┴──────────┘           │
└─────────────────────────────────────────────────┘
```

---

## 🎨 Design System

### Colors

**Role Badges:**
- Admin: Red (bg-red-100 text-red-800)
- Guru: Green (bg-green-100 text-green-800)
- Siswa: Blue (bg-blue-100 text-blue-800)

**Avatar Gradient:**
- from-purple-600 to-blue-600

**Cover Gradient:**
- from-purple-600 via-pink-500 to-blue-500

**Background:**
- from-purple-50 via-pink-50 to-blue-50

### Typography
- Heading: text-3xl font-bold
- Section: text-xl font-bold
- Label: text-sm font-semibold text-gray-700
- Value: text-gray-900

---

## 🔮 Future Enhancements

### Phase 1 (Current):
- ✅ View profile
- ✅ Edit mode (simulated)
- ✅ Statistics display

### Phase 2:
- [ ] Save to database via API
- [ ] Upload avatar image
- [ ] Change password
- [ ] Real statistics from data

### Phase 3:
- [ ] Profile picture crop/resize
- [ ] Cover image upload
- [ ] Activity timeline
- [ ] Achievements/badges

### Phase 4:
- [ ] Social links
- [ ] Privacy settings
- [ ] Notification preferences
- [ ] Two-factor authentication

---

## 📝 Summary

### Features Implemented:

1. ✅ **Profile Display**
   - Avatar dengan inisial
   - Cover image gradient
   - Basic info + role-specific info

2. ✅ **Edit Mode**
   - Toggle edit/view
   - Form validation
   - Save/cancel actions

3. ✅ **Statistics Cards**
   - Different per role
   - Siswa: 3 metrics
   - Guru: 4 metrics

4. ✅ **Navigation**
   - Back to dashboard button
   - Protected route (requires auth)

### Access:
- **URL:** `/profile`
- **Protected:** Yes (requires login)
- **Accessible by:** All roles (admin, guru, siswa)

### Responsive:
- ✅ Mobile friendly
- ✅ Tablet optimized
- ✅ Desktop full layout

---

## 🎉 Ready to Use!

Halaman profile sudah lengkap dan siap digunakan!

**Test sekarang:**
1. Login dengan user apapun
2. Navigate ke: http://localhost:3000/profile
3. Coba edit profile
4. Lihat statistics

**Next:** Tambahkan link profile di navbar setiap dashboard!
