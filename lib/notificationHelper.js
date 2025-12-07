// Helper functions untuk manage notifications di localStorage

const NOTIFICATION_KEY = "app_notifications";

/**
 * Get all notifications dari localStorage
 */
export const getNotifications = (userId) => {
  if (typeof window === "undefined") return [];
  
  try {
    const allNotifs = JSON.parse(localStorage.getItem(NOTIFICATION_KEY) || "{}");
    return allNotifs[userId] || [];
  } catch (error) {
    console.error("Error getting notifications:", error);
    return [];
  }
};

/**
 * Add new notification
 */
export const addNotification = (userId, notification) => {
  if (typeof window === "undefined") return;
  
  try {
    const allNotifs = JSON.parse(localStorage.getItem(NOTIFICATION_KEY) || "{}");
    const userNotifs = allNotifs[userId] || [];
    
    const newNotif = {
      id: Date.now(),
      timestamp: new Date().toISOString(),
      read: false,
      ...notification,
    };
    
    userNotifs.unshift(newNotif); // Add to beginning
    
    // Keep only last 50 notifications
    if (userNotifs.length > 50) {
      userNotifs.splice(50);
    }
    
    allNotifs[userId] = userNotifs;
    localStorage.setItem(NOTIFICATION_KEY, JSON.stringify(allNotifs));
    
    return newNotif;
  } catch (error) {
    console.error("Error adding notification:", error);
  }
};

/**
 * Mark notification as read
 */
export const markAsRead = (userId, notificationId) => {
  if (typeof window === "undefined") return;
  
  try {
    const allNotifs = JSON.parse(localStorage.getItem(NOTIFICATION_KEY) || "{}");
    const userNotifs = allNotifs[userId] || [];
    
    const updated = userNotifs.map((n) =>
      n.id === notificationId ? { ...n, read: true } : n
    );
    
    allNotifs[userId] = updated;
    localStorage.setItem(NOTIFICATION_KEY, JSON.stringify(allNotifs));
  } catch (error) {
    console.error("Error marking as read:", error);
  }
};

/**
 * Clear all notifications for user
 */
export const clearAllNotifications = (userId) => {
  if (typeof window === "undefined") return;
  
  try {
    const allNotifs = JSON.parse(localStorage.getItem(NOTIFICATION_KEY) || "{}");
    allNotifs[userId] = [];
    localStorage.setItem(NOTIFICATION_KEY, JSON.stringify(allNotifs));
  } catch (error) {
    console.error("Error clearing notifications:", error);
  }
};

/**
 * Notify guru when siswa books consultation
 */
export const notifyGuruNewBooking = (guruEmail, siswaName, topic) => {
  // Get guru user ID from demo accounts mapping
  const guruMapping = {
    "heni@starbhak.com": "guru_heni",
    "caca@starbhak.com": "guru_caca",
    "ika@starbhak.com": "guru_ika",
    "nadya@starbhak.com": "guru_nadya",
  };
  
  const guruId = guruMapping[guruEmail] || guruEmail;
  
  addNotification(guruId, {
    type: "info",
    title: "Pengajuan Konseling Baru",
    message: `${siswaName} mengajukan konseling dengan topik: ${topic}`,
  });
};

/**
 * Notify siswa when booking is approved
 */
export const notifySiswaBookingApproved = (siswaId, guruName, date) => {
  addNotification(siswaId, {
    type: "success",
    title: "Pengajuan Disetujui",
    message: `Konseling Anda dengan ${guruName} telah disetujui untuk tanggal ${date}`,
  });
};

/**
 * Notify siswa when booking is rejected
 */
export const notifySiswaBookingRejected = (siswaId, guruName, reason) => {
  addNotification(siswaId, {
    type: "warning",
    title: "Pengajuan Ditolak",
    message: `Konseling Anda dengan ${guruName} ditolak. ${reason || ""}`,
  });
};

/**
 * Notify siswa when counseling is completed
 */
export const notifySiswaCounselingCompleted = (siswaId, guruName) => {
  addNotification(siswaId, {
    type: "success",
    title: "Konseling Selesai",
    message: `Sesi konseling dengan ${guruName} telah selesai. Laporan sudah tersedia.`,
  });
};

/**
 * Notify admin of new user registration
 */
export const notifyAdminNewUser = (userName, userRole) => {
  addNotification("admin", {
    type: "info",
    title: "User Baru Terdaftar",
    message: `${userName} telah mendaftar sebagai ${userRole}`,
  });
};
