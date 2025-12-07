# 👤 Profile Dropdown di Navbar

## 📋 Overview

Profile dropdown yang muncul di navbar semua dashboard dengan fitur:
- ✅ Avatar dengan inisial nama
- ✅ Dropdown popup saat klik avatar
- ✅ Info user lengkap
- ✅ Role-specific information
- ✅ Edit Profile & Logout button
- ✅ Auto-close saat klik di luar
- ✅ Gradient design yang konsisten

---

## 🎨 Fitur Dropdown

### 1. **Avatar Button**
- Bulat dengan gradient purple-blue
- Inisial nama (2 huruf)
- Hover effect
- Size: 40x40px

### 2. **Dropdown Content**
- Cover gradient (purple-pink-blue)
- Avatar lebih besar di dalam dropdown
- Role badge dengan warna
- User info (nama, email)
- Role-specific info (NIS/NIP, Kelas, dll)
- Action buttons (Edit Profile, Logout)

### 3. **Auto-close**
- Klik di luar dropdown → close
- Klik backdrop → close
- Klik action button → close

---

## 📊 Info Per Role

### **Siswa:**
```
┌─────────────────────────────┐
│ ▓▓▓ Gradient Cover ▓▓▓      │
│   ┌───┐                      │
│   │MW │  [SISWA]             │
│   └───┘                      │
│                              │
│ Meutia Warman                │
│ ✉ meutia@starbhak.com       │
│ ─────────────────────        │
│ NIS:     09234567            │
│ Kelas:   XII RPL 1           │
│ Jurusan: RPL                 │
│ ─────────────────────        │
│ [⚙ Edit Profile]            │
│ [🚪 Logout]                  │
└─────────────────────────────┘
```

### **Guru:**
```
┌─────────────────────────────┐
│ ▓▓▓ Gradient Cover ▓▓▓      │
│   ┌───┐                      │
│   │KF │  [GURU]              │
│   └───┘                      │
│                              │
│ Kasandra Fitriani N S.Pd     │
│ ✉ caca@starbhak.com         │
│ ─────────────────────        │
│ NIP:     198602022011012002  │
│ Jabatan: Guru BK             │
│ ─────────────────────        │
│ [⚙ Edit Profile]            │
│ [🚪 Logout]                  │
└─────────────────────────────┘
```

### **Admin:**
```
┌─────────────────────────────┐
│ ▓▓▓ Gradient Cover ▓▓▓      │
│   ┌───┐                      │
│   │AS │  [ADMIN]             │
│   └───┘                      │
│                              │
│ Admin Starbhak               │
│ ✉ admin@starbhak.com        │
│ ─────────────────────        │
│ Role: Administrator          │
│ ─────────────────────        │
│ [⚙ Edit Profile]            │
│ [🚪 Logout]                  │
└─────────────────────────────┘
```

---

## 🔧 Implementation

### File: `components/ProfileDropdown.jsx`

**Props:**
```javascript
<ProfileDropdown 
  currentUser={currentUser}   // User object dari session
  onLogout={handleLogout}     // Logout function
/>
```

**User Object Structure:**
```javascript
{
  name: "Meutia Warman",
  email: "meutia@starbhak.com",
  role: "siswa",
  nis: "09234567",        // for siswa
  kelas: "XII RPL 1",     // for siswa
  jurusan: "RPL",         // for siswa
  nip: "1986...",         // for guru
}
```

---

## 🎯 Integration

### Admin Dashboard
**File:** `app/dashboard/admin/page.jsx`

```jsx
import ProfileDropdown from "../../../components/ProfileDropdown";

// In header:
<div className="flex items-center gap-4">
  <NotificationBell {...} />
  <ProfileDropdown currentUser={currentUser} onLogout={handleLogout} />
</div>
```

### Guru Dashboard
**File:** `app/dashboard/guru/page.jsx`

```jsx
import ProfileDropdown from "../../../components/ProfileDropdown";

// In navbar:
<div className="flex items-center gap-4">
  <NotificationBell {...} />
  <ProfileDropdown currentUser={currentUser} onLogout={handleLogout} />
</div>
```

### Siswa Dashboard
**File:** `app/dashboard/siswa/page.jsx`

```jsx
import ProfileDropdown from "../../../components/ProfileDropdown";

// In header:
<div className="flex items-center gap-4">
  <NotificationBell {...} />
  <ProfileDropdown currentUser={currentStudent} onLogout={handleLogout} />
</div>
```

---

## 🧪 Testing

### Test 1: Open/Close Dropdown (Siswa)

**Steps:**
1. Login sebagai siswa: meutia@starbhak.com / password123
2. Dashboard siswa loads
3. Klik avatar di navbar (pojok kanan atas)

**Expected:**
- ✅ Dropdown muncul
- ✅ Cover gradient purple-pink-blue
- ✅ Avatar MW dengan gradient
- ✅ Badge SISWA (blue)
- ✅ Nama: Meutia Warman
- ✅ Email: meutia@starbhak.com
- ✅ NIS, Kelas, Jurusan muncul
- ✅ Edit Profile button
- ✅ Logout button (red)

**Close Test:**
4. Klik di luar dropdown
   - ✅ Dropdown closes

5. Klik avatar lagi → dropdown open
6. Klik backdrop/area luar
   - ✅ Dropdown closes

---

### Test 2: Edit Profile Action

**Steps:**
1. Buka dropdown
2. Klik "Edit Profile"

**Expected:**
- ✅ Dropdown closes
- ✅ Navigate ke `/profile` page

---

### Test 3: Logout Action

**Steps:**
1. Buka dropdown
2. Klik "Logout" (red button)

**Expected:**
- ✅ Dropdown closes
- ✅ Logout confirmation atau direct logout
- ✅ Redirect ke login page
- ✅ Session cleared

---

### Test 4: Different Roles

**Guru:**
```
Login: caca@starbhak.com / password123
✅ Badge: GURU (green)
✅ NIP muncul
✅ Jabatan: Guru BK
```

**Admin:**
```
Login: admin@starbhak.com / password123
✅ Badge: ADMIN (red)
✅ Role: Administrator
```

---

### Test 5: Responsive Design

**Desktop:**
- ✅ Dropdown width: 320px (w-80)
- ✅ Position: Right-aligned
- ✅ Smooth animations

**Mobile:**
- ✅ Dropdown width: 320px
- ✅ Position: Right-aligned from avatar
- ✅ Full content visible

---

## 🎨 Design Details

### Colors

**Role Badges:**
- Admin: `bg-red-100 text-red-700`
- Guru: `bg-green-100 text-green-700`
- Siswa: `bg-blue-100 text-blue-700`

**Avatar:**
- Background: `bg-gradient-to-br from-purple-600 to-blue-600`
- Text: White
- Size: 40x40px (navbar), 64x64px (dropdown)

**Cover:**
- Gradient: `from-purple-600 via-pink-500 to-blue-500`
- Height: 80px (h-20)

**Buttons:**
- Edit Profile: Gray background, hover gray-100
- Logout: Red text, hover red-50

### Layout

**Dropdown:**
- Width: 320px (w-80)
- Border radius: 12px (rounded-xl)
- Shadow: `shadow-2xl`
- Border: `border-gray-200`

**Spacing:**
- Padding: px-6 pb-6
- Gap between elements: gap-4, gap-2

---

## 📝 Component API

### Props

| Prop | Type | Required | Description |
|------|------|----------|-------------|
| currentUser | Object | Yes | User object with name, email, role, etc |
| onLogout | Function | No | Logout handler. Defaults to `/api/auth/signout` |

### Methods

**getInitials(name)**
- Input: "Meutia Warman"
- Output: "MW"
- Logic: First letter of each word, max 2 letters

**getRoleBadgeColor(role)**
- Input: "siswa" | "guru" | "admin"
- Output: Tailwind classes for badge
- Returns: "bg-{color}-100 text-{color}-700"

---

## 🔄 Behavior

### Open/Close Logic

1. **Open:**
   - Click avatar button
   - `isOpen` state → true
   - Dropdown renders
   - Backdrop renders

2. **Close:**
   - Click avatar again
   - Click backdrop
   - Click outside dropdown
   - Click action button
   - `isOpen` state → false
   - Dropdown & backdrop removed

### Outside Click Detection

```javascript
useEffect(() => {
  const handleClickOutside = (event) => {
    if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
      setIsOpen(false);
    }
  };

  if (isOpen) {
    document.addEventListener("mousedown", handleClickOutside);
  }

  return () => {
    document.removeEventListener("mousedown", handleClickOutside);
  };
}, [isOpen]);
```

---

## 🚀 Features

### Current Features:
- ✅ Avatar dengan inisial
- ✅ Dropdown popup
- ✅ User info display
- ✅ Role-specific info
- ✅ Edit Profile link
- ✅ Logout button
- ✅ Auto-close
- ✅ Responsive

### Future Enhancements:
- [ ] Upload avatar image
- [ ] Status indicator (online/offline)
- [ ] Quick settings menu
- [ ] Theme toggle
- [ ] Notification preferences

---

## 📊 Summary

### Files Created:
1. ✅ `components/ProfileDropdown.jsx` - Dropdown component

### Files Modified:
2. ✅ `app/dashboard/admin/page.jsx` - Add ProfileDropdown
3. ✅ `app/dashboard/guru/page.jsx` - Add ProfileDropdown
4. ✅ `app/dashboard/siswa/page.jsx` - Add ProfileDropdown

### Replaced Components:
- ❌ Text nama + Logout button
- ✅ ProfileDropdown dengan avatar + popup

### Benefits:
- ✅ Cleaner navbar (less text)
- ✅ More info in dropdown
- ✅ Better UX (profile + logout in one place)
- ✅ Consistent design across dashboards
- ✅ Professional look

---

## 🎉 Selesai!

Profile dropdown sudah terintegrasi di semua dashboard!

**Test sekarang:**
1. Login dengan user apapun
2. Klik avatar di navbar (pojok kanan)
3. Dropdown muncul dengan info lengkap
4. Klik "Edit Profile" → ke halaman profile
5. Klik "Logout" → logout dan redirect

**Location:** Navbar di setiap dashboard (Admin, Guru, Siswa)
