# 🔔 Sistem Notifikasi Dashboard

## 📋 Overview

Sistem notifikasi real-time untuk semua dashboard (Admin, Guru, Siswa) dengan fitur:
- ✅ Bell icon dengan badge counter unread
- ✅ Dropdown notifikasi yang elegant
- ✅ Auto-refresh setiap 5 detik
- ✅ Mark as read individual
- ✅ Clear all notifications
- ✅ Timestamp relatif (e.g., "2 menit yang lalu")
- ✅ Icon berbeda per tipe notifikasi

---

## 🎨 Components

### 1. NotificationBell Component
**File:** `components/NotificationBell.jsx`

**Features:**
- Bell icon dengan badge counter
- Dropdown panel dengan animasi
- List notifikasi dengan scroll
- Format waktu relatif
- Icon berdasarkan tipe (success, warning, info)
- Mark as read / Clear all actions

**Props:**
```javascript
<NotificationBell
  notifications={[]}        // Array of notification objects
  onMarkAsRead={(id) => {}} // Function to mark notification as read
  onClearAll={() => {}}     // Function to clear all notifications
/>
```

**Notification Object Structure:**
```javascript
{
  id: 1234567890,
  type: "success" | "warning" | "info",
  title: "Notification Title",
  message: "Notification message content",
  timestamp: "2024-01-15T10:30:00.000Z",
  read: false
}
```

---

### 2. Notification Helper Functions
**File:** `lib/notificationHelper.js`

#### Core Functions:

**getNotifications(userId)**
- Get all notifications for specific user
- Returns: Array of notification objects

**addNotification(userId, notification)**
- Add new notification for user
- Auto-generates ID and timestamp
- Keeps last 50 notifications
- Returns: Created notification object

**markAsRead(userId, notificationId)**
- Mark specific notification as read
- Updates read status in localStorage

**clearAllNotifications(userId)**
- Remove all notifications for user

#### Specialized Functions:

**notifyGuruNewBooking(guruEmail, siswaName, topic)**
- Notify guru when siswa books consultation
- Type: info
- Auto-triggers when siswa submits booking

**notifySiswaBookingApproved(siswaId, guruName, date)**
- Notify siswa when booking approved
- Type: success

**notifySiswaBookingRejected(siswaId, guruName, reason)**
- Notify siswa when booking rejected
- Type: warning

**notifySiswaCounselingCompleted(siswaId, guruName)**
- Notify siswa when counseling completed
- Type: success

**notifyAdminNewUser(userName, userRole)**
- Notify admin of new user registration
- Type: info

---

## 🎯 Implementation per Dashboard

### Admin Dashboard
**File:** `app/dashboard/admin/page.jsx`

**Notifications:**
- User baru register
- Konseling completed
- Summary aktifitas harian

**Integration:**
```javascript
import NotificationBell from "../../../components/NotificationBell";
import { getNotifications, markAsRead, clearAllNotifications } from "../../../lib/notificationHelper";

// State
const [notifications, setNotifications] = useState([]);

// Load notifications
useEffect(() => {
  if (currentUser?.id) {
    const notifs = getNotifications(currentUser.id);
    setNotifications(notifs);
  }
}, [currentUser]);

// Auto-refresh every 5 seconds
useEffect(() => {
  const interval = setInterval(() => {
    if (currentUser?.id) {
      const notifs = getNotifications(currentUser.id);
      setNotifications(notifs);
    }
  }, 5000);

  return () => clearInterval(interval);
}, [currentUser]);

// Handlers
const handleMarkAsRead = (notifId) => {
  if (currentUser?.id) {
    markAsRead(currentUser.id, notifId);
    const updated = getNotifications(currentUser.id);
    setNotifications(updated);
  }
};

const handleClearAll = () => {
  if (currentUser?.id) {
    clearAllNotifications(currentUser.id);
    setNotifications([]);
  }
};

// In JSX
<NotificationBell
  notifications={notifications}
  onMarkAsRead={handleMarkAsRead}
  onClearAll={handleClearAll}
/>
```

---

### Guru Dashboard
**File:** `app/dashboard/guru/page.jsx`

**Notifications:**
- Pengajuan konseling baru dari siswa ✅
- Reminder jadwal konseling hari ini
- Siswa membatalkan pengajuan

**Auto-Notification:**
Saat siswa mengajukan konseling:
```javascript
// Di app/dashboard/siswa/page.jsx
notifyGuruNewBooking(
  selectedCounselor.email,
  currentStudent?.name,
  formData.topic
);
```

**Location in UI:**
- Navbar, sebelah kiri profile guru
- Badge merah menunjukkan jumlah unread

---

### Siswa Dashboard
**File:** `app/dashboard/siswa/page.jsx`

**Notifications:**
- Pengajuan konseling disetujui
- Pengajuan konseling ditolak
- Hasil konseling dari guru tersedia
- Reminder jadwal mendatang

**Auto-Notification:**
Saat siswa mengajukan konseling:
```javascript
// Siswa dapat notifikasi konfirmasi
notifyGuruNewBooking(
  selectedCounselor.email,
  currentStudent?.name,
  formData.topic
);
```

**Location in UI:**
- Header, menggantikan bell icon lama
- Badge merah untuk unread count

---

## 🔄 Notification Flow

### Flow 1: Siswa Mengajukan Konseling

```
1. Siswa pilih guru & isi form konseling
   ↓
2. Submit form → Save to localStorage
   ↓
3. Auto-trigger: notifyGuruNewBooking()
   ↓
4. Guru ID mapped dari email
   ↓
5. Notification added to guru's localStorage
   ↓
6. Guru dashboard auto-refresh (5 detik)
   ↓
7. Bell icon badge update otomatis
   ↓
8. Guru klik bell → Lihat notifikasi baru
```

### Flow 2: Guru Selesaikan Konseling

```
1. Guru klik "Selesaikan Konseling"
   ↓
2. Isi laporan & motivasi
   ↓
3. Submit → Update status booking
   ↓
4. Auto-trigger: notifySiswaCounselingCompleted()
   ↓
5. Notification added to siswa's localStorage
   ↓
6. Siswa dashboard auto-refresh
   ↓
7. Bell badge update
   ↓
8. Siswa lihat notifikasi "Konseling Selesai"
```

### Flow 3: Admin Monitoring

```
1. User baru register
   ↓
2. Auto-trigger: notifyAdminNewUser()
   ↓
3. Admin dashboard refresh
   ↓
4. Admin lihat notifikasi user baru
```

---

## 🎨 UI/UX Features

### Bell Icon
- **Default:** Gray bell icon
- **With unread:** Red badge with count (animate pulse)
- **Max count:** Shows "9+" if more than 9

### Dropdown Panel
- **Width:** 384px (w-96)
- **Max Height:** 384px with scroll
- **Position:** Right-aligned from bell
- **Animation:** Smooth fade-in
- **Backdrop:** Click outside to close

### Notification Item
- **Unread:** Blue background (bg-blue-50)
- **Read:** White background
- **Hover:** Gray background (hover:bg-gray-50)
- **Blue dot:** Unread indicator

### Timestamp Format
- "Baru saja" - < 1 minute
- "5 menit yang lalu" - < 60 minutes
- "2 jam yang lalu" - < 24 hours
- "3 hari yang lalu" - < 7 days
- "15/01/2024" - > 7 days

### Icons by Type
- **Success:** Green CheckCircle
- **Warning:** Yellow AlertCircle
- **Info:** Blue Clock
- **Default:** Gray Bell

---

## 📦 Data Storage

**Storage Method:** localStorage
**Key:** `app_notifications`

**Structure:**
```javascript
{
  "user-id-1": [
    {
      id: 1234567890,
      type: "info",
      title: "Pengajuan Konseling Baru",
      message: "Meutia mengajukan konseling...",
      timestamp: "2024-01-15T10:30:00.000Z",
      read: false
    },
    // ... more notifications
  ],
  "user-id-2": [...],
  // ... more users
}
```

**Retention:**
- Max 50 notifications per user
- Older notifications auto-deleted
- Persists across page refresh
- Cleared on logout (optional)

---

## 🧪 Testing Guide

### Test 1: Pengajuan Konseling (Siswa → Guru)

**Steps:**
1. Login sebagai siswa
   ```
   Email: meutia@starbhak.com
   Password: password123
   ```

2. Pilih guru BK (Kasandra)
3. Klik "Book Now"
4. Isi form:
   - Topic: "Test Notifikasi"
   - Description: "Testing notification system"
   - Date: Pilih tanggal
5. Submit

**Expected Result:**
- ✅ Alert: "Konseling berhasil dijadwalkan!"
- ✅ Logout siswa

**Verify Guru Notifikasi:**
6. Login sebagai guru Caca
   ```
   Email: caca@starbhak.com
   Password: password123
   ```

7. Cek bell icon di navbar
   - ✅ Badge merah dengan angka "1"
   - ✅ Badge animate pulse

8. Klik bell icon
   - ✅ Dropdown muncul
   - ✅ Notifikasi muncul dengan:
     - Title: "Pengajuan Konseling Baru"
     - Message: "Meutia mengajukan konseling dengan topik: Test Notifikasi"
     - Timestamp: "Baru saja"
     - Blue background (unread)
     - Blue dot indicator

9. Klik notifikasi
   - ✅ Background berubah putih (read)
   - ✅ Blue dot hilang
   - ✅ Badge counter berkurang

---

### Test 2: Auto-Refresh

**Steps:**
1. Login guru di Tab 1
2. Login siswa di Tab 2 (incognito)
3. Siswa ajukan konseling
4. Tunggu 5 detik di Tab 1 (guru)

**Expected Result:**
- ✅ Bell badge update otomatis (tanpa refresh page)
- ✅ Counter bertambah

---

### Test 3: Clear All

**Steps:**
1. Login dengan akun yang punya beberapa notifikasi
2. Klik bell icon
3. Klik "Hapus Semua"

**Expected Result:**
- ✅ Semua notifikasi hilang
- ✅ Badge counter = 0
- ✅ Tampil "Tidak ada notifikasi"

---

### Test 4: Mark All as Read

**Steps:**
1. Login dengan beberapa unread notifications
2. Klik bell icon
3. Klik "Tandai Semua Sudah Dibaca"

**Expected Result:**
- ✅ Semua background jadi putih
- ✅ Blue dots hilang
- ✅ Badge counter = 0
- ✅ Notifikasi masih ada (tidak dihapus)

---

## 🐛 Troubleshooting

### Badge Tidak Muncul

**Cek:**
1. Console log notifications
   ```javascript
   console.log('Notifications:', notifications);
   ```

2. Cek localStorage
   ```javascript
   console.log(localStorage.getItem('app_notifications'));
   ```

3. Verify user ID
   ```javascript
   console.log('Current User ID:', currentUser?.id);
   ```

**Solution:**
- Pastikan notifikasi disimpan dengan user ID yang benar
- Refresh browser atau clear cache

---

### Auto-Refresh Tidak Jalan

**Cek:**
- useEffect cleanup berjalan dengan benar
- Interval tidak ter-clear prematur
- currentUser?.id tersedia

**Solution:**
```javascript
useEffect(() => {
  if (!currentUser?.id) return;
  
  const interval = setInterval(() => {
    const notifs = getNotifications(currentUser.id);
    setNotifications(notifs);
  }, 5000);

  return () => clearInterval(interval);
}, [currentUser]);
```

---

### Notifikasi Tidak Muncul di Guru

**Cek:**
1. Email mapping di notificationHelper.js
   ```javascript
   const guruMapping = {
     "heni@starbhak.com": "guru_heni",
     "caca@starbhak.com": "guru_caca",
     // ...
   };
   ```

2. Booking object punya guruEmail
   ```javascript
   console.log('Booking:', newBooking);
   // Harus ada: guruEmail: "caca@starbhak.com"
   ```

**Solution:**
- Update guruMapping sesuai email di database
- Atau gunakan user ID langsung dari session

---

## 📝 Future Enhancements

### Phase 2:
- [ ] Push notifications (browser API)
- [ ] Sound notification
- [ ] Email notification
- [ ] Notification preferences (settings)

### Phase 3:
- [ ] WebSocket untuk real-time
- [ ] Database storage (replace localStorage)
- [ ] Notification history page
- [ ] Search & filter notifications

### Phase 4:
- [ ] In-app notification center
- [ ] Notification templates
- [ ] Scheduled notifications
- [ ] Notification analytics

---

## 🎉 Summary

### Files Created:
1. ✅ `components/NotificationBell.jsx` - UI Component
2. ✅ `lib/notificationHelper.js` - Helper Functions

### Files Modified:
3. ✅ `app/dashboard/admin/page.jsx` - Admin notifications
4. ✅ `app/dashboard/guru/page.jsx` - Guru notifications
5. ✅ `app/dashboard/siswa/page.jsx` - Siswa notifications

### Features Implemented:
- ✅ Real-time notification bell with badge
- ✅ Dropdown notification panel
- ✅ Auto-refresh every 5 seconds
- ✅ Mark as read / Clear all
- ✅ Timestamp formatting
- ✅ Icon per notification type
- ✅ Auto-notify guru on booking
- ✅ LocalStorage persistence

### Ready to Use:
- ✅ Admin Dashboard
- ✅ Guru Dashboard  
- ✅ Siswa Dashboard

**Test sekarang untuk lihat notifikasi in action!** 🚀
