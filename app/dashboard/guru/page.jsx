"use client";

import React, { useEffect, useState } from "react";
import { Bell, Calendar,FileText, Users,Clock,Plus,User,Download,Home,} from "lucide-react";
import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import NotificationBell from "../../../components/NotificationBell";
import ProfileDropdown from "../../../components/ProfileDropdown";
import { getNotifications, markAsRead, clearAllNotifications, notifyGuruNewBooking } from "../../../lib/notificationHelper";

export default function GuruDashboard() {
  const { data: session, status } = useSession();
  const router = useRouter();
  const currentUser = session?.user;
  const [pendingRequests, setPendingRequests] = useState([]);
  const [schedules, setSchedules] = useState([]);
  const [completedSessions, setCompletedSessions] = useState([]);
  const [notifications, setNotifications] = useState([]);

  // modal & form state
  const [showScheduleModal, setShowScheduleModal] = useState(false);
  const [newSchedule, setNewSchedule] = useState({
    day: "Senin",
    startTime: "",
    endTime: "",
  });

  const [showCompleteModal, setShowCompleteModal] = useState(false);
  const [selectedRequest, setSelectedRequest] = useState(null);
  const [sessionReport, setSessionReport] = useState({
    description: "",
    motivation: "",
  });

  // Load notifications
  useEffect(() => {
    if (currentUser?.id) {
      const notifs = getNotifications(currentUser.id);
      setNotifications(notifs);
    }
  }, [currentUser]);

  // Refresh notifications every 5 seconds
  useEffect(() => {
    const interval = setInterval(() => {
      if (currentUser?.id) {
        const notifs = getNotifications(currentUser.id);
        setNotifications(notifs);
      }
    }, 5000);

    return () => clearInterval(interval);
  }, [currentUser]);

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

  // stats derived
  const stats = {
    menungguKonfirmasi: pendingRequests.filter(
      (p) => p.status === "pending" || p.status === "menunggu"
    ).length,
    jadwalAktif: schedules.length,
    totalPengajuan: pendingRequests.length,
    konselingSelesai: completedSessions.length,
  };

  // Load data dari localStorage saat mount
  useEffect(() => {
    // Redirect jika belum login
    if (status === "unauthenticated") {
      router.push("/login");
      return;
    }
    
    // Load data jika sudah ada currentUser
    if (!currentUser?.id) {
      return;
    }

    // Load jadwal guru BERDASARKAN USER ID
    const scheduleKey = `teacherSchedules_${currentUser.id}`;
    const savedSchedules = JSON.parse(localStorage.getItem(scheduleKey));
    
    if (savedSchedules && Array.isArray(savedSchedules)) {
      setSchedules(savedSchedules);
    } else {
      // Default schedules untuk guru ini
      const defaultSchedules = [
        { id: 1, day: "Senin", time: "10:00 - 13:00" },
        { id: 2, day: "Selasa", time: "13:30 - 15:00" },
        { id: 3, day: "Rabu", time: "08:30 - 13:00" },
      ];
      setSchedules(defaultSchedules);
      localStorage.setItem(scheduleKey, JSON.stringify(defaultSchedules));
    }

    // Load completed sessions BERDASARKAN USER ID
    const completedKey = `completedSessions_${currentUser.id}`;
    const savedCompleted = JSON.parse(localStorage.getItem(completedKey));
    
    if (savedCompleted && Array.isArray(savedCompleted)) {
      setCompletedSessions(savedCompleted);
    } else {
      setCompletedSessions([]);
    }

    // Load pending requests untuk GURU INI SAJA
    // Gunakan email sebagai identifier karena lebih reliable
    const guruIdentifier = currentUser.email || currentUser.id;
    loadPendingRequests(guruIdentifier);

    // Setup listener untuk perubahan localStorage
    const handleStorageChange = (e) => {
      if (e.key === "studentBookings") {
        loadPendingRequests(guruIdentifier);
      }
    };

    window.addEventListener("storage", handleStorageChange);

    // Polling setiap 2 detik
    const interval = setInterval(() => {
      loadPendingRequests(guruIdentifier);
    }, 2000);

    return () => {
      window.removeEventListener("storage", handleStorageChange);
      clearInterval(interval);
    };
  }, [status, currentUser]);

  // Fungsi untuk load pending requests HANYA UNTUK GURU INI
  const loadPendingRequests = (guruId) => {
    const studentBookings = JSON.parse(localStorage.getItem("studentBookings"));

    if (studentBookings && Array.isArray(studentBookings)) {
      // Filter HANYA pengajuan yang ditujukan ke guru ini dan statusnya menunggu
      const pending = studentBookings.filter(
        (booking) =>
          (booking.status === "menunggu" || booking.status === "pending") &&
          (booking.guruId === guruId || booking.guruEmail === guruId) // FILTER BERDASARKAN GURU ID atau EMAIL
      );
      setPendingRequests(pending);
    } else {
      setPendingRequests([]);
    }
  };

  // Save schedules saat berubah - PER USER
  useEffect(() => {
    if (schedules.length > 0 && currentUser) {
      const scheduleKey = `teacherSchedules_${currentUser.id}`;
      localStorage.setItem(scheduleKey, JSON.stringify(schedules));
    }
  }, [schedules, currentUser]);

  // Save completed sessions saat berubah - PER USER
  useEffect(() => {
    if (currentUser) {
      const completedKey = `completedSessions_${currentUser.id}`;
      localStorage.setItem(completedKey, JSON.stringify(completedSessions));
    }
  }, [completedSessions, currentUser]);

  const handleLogout = () => {
    if (confirm("Apakah Anda yakin ingin logout?")) {
      router.push("/api/auth/signout");
    }
  };

  const openCompleteModal = (request) => {
    setSelectedRequest(request);
    setSessionReport({ description: "", motivation: "" });
    setShowCompleteModal(true);
  };

  const handleCompleteSession = () => {
    if (!sessionReport.description || !sessionReport.motivation) {
      alert("Mohon lengkapi laporan dan motivasi");
      return;
    }

    const completed = {
      id: Date.now(),
      title: selectedRequest.title || selectedRequest.topic,
      student: selectedRequest.student || selectedRequest.studentName || "Siswa",
      nis: selectedRequest.nis || "-",
      class: selectedRequest.class || "-",
      date: new Date().toLocaleDateString("id-ID"),
      description: `Hasil Konseling:\n${sessionReport.description}`,
      motivation: sessionReport.motivation,
    };

    // Tambah ke completed sessions GURU INI
    const newCompleted = [completed, ...completedSessions];
    setCompletedSessions(newCompleted);

    // Update status di studentBookings
    const studentBookings =
      JSON.parse(localStorage.getItem("studentBookings")) || [];
    const updatedBookings = studentBookings.map((booking) => {
      if (booking.id === selectedRequest.id) {
        return { ...booking, status: "selesai" };
      }
      return booking;
    });
    localStorage.setItem("studentBookings", JSON.stringify(updatedBookings));

    // Refresh pending requests
    if (currentUser) {
      const guruIdentifier = currentUser.email || currentUser.id;
      loadPendingRequests(guruIdentifier);
    }

    setShowCompleteModal(false);
    alert("Sesi konseling berhasil diselesaikan!");
  };

  const handleAddSchedule = () => {
    if (!newSchedule.startTime || !newSchedule.endTime) {
      alert("Lengkapi jam mulai & selesai.");
      return;
    }
    const schedule = {
      id: Date.now(),
      day: newSchedule.day,
      time: `${newSchedule.startTime} - ${newSchedule.endTime}`,
    };
    setSchedules([...schedules, schedule]);
    setNewSchedule({ day: "Senin", startTime: "", endTime: "" });
    setShowScheduleModal(false);
  };

  const handleDeleteSchedule = (scheduleId) => {
    if (confirm("Hapus jadwal ini?")) {
      setSchedules(schedules.filter(s => s.id !== scheduleId));
    }
  };

  const handleDownloadReport = (session) => {
    const content = `Laporan Konseling\n\nJudul: ${session.title}\nSiswa: ${session.student}\nTanggal: ${session.date}\n\n${session.description}\n\nMotivasi:\n${session.motivation}`;
    const blob = new Blob([content], { type: "text/plain" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${session.student.replace(/\s+/g, "_")}_laporan.txt`;
    a.click();
    URL.revokeObjectURL(url);
    alert("File laporan berhasil diunduh.");
  };

  return (
    <div className="min-h-screen bg-white text-gray-800 pb-20">
      {/* NAVBAR */}
      <nav className="w-full border-b border-gray-200 px-6 py-3 flex items-center justify-between">
        <div className="flex items-center gap-4">
          <button
            onClick={() => router.push("/landingpage")}
            className="flex items-center gap-2 px-4 py-2 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors shadow-sm"
            title="Kembali ke Home"
          >
            <Home size={20} className="text-gray-600" />
            <span className="font-medium text-gray-700">Home</span>
          </button>
          <div>
            <h1 className="text-lg font-semibold text-purple-700">
              Dashboard Guru BK
            </h1>
            <p className="text-xs text-gray-500">
              Kelola pengajuan, jadwal, dan laporan konseling
            </p>
          </div>
        </div>

        <div className="flex items-center gap-4">
          <NotificationBell
            notifications={notifications}
            onMarkAsRead={handleMarkAsRead}
            onClearAll={handleClearAll}
          />
          <ProfileDropdown currentUser={currentUser} onLogout={handleLogout} />
        </div>
      </nav>

      {/* MAIN */}
      <main className="max-w-6xl mx-auto px-6">
        {/* Welcome */}
        <header className="text-center my-10">
          <h2 className="text-3xl md:text-4xl font-extrabold text-purple-700">
            Halo, {currentUser?.name || "Guru BK"}!
          </h2>
          <p className="text-sm text-gray-600 mt-2">
            Selamat datang kembali di dashboard konseling digital SMK Taruna Bhakti
          </p>
        </header>

        {/* STAT CARDS */}
        <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-12">
          <StatCard
            title="Menunggu Konfirmasi"
            value={stats.menungguKonfirmasi}
            color="purple"
          >
            <Bell className="w-8 h-8 text-purple-600" />
          </StatCard>

          <StatCard
            title="Jadwal Aktif"
            value={stats.jadwalAktif}
            color="green"
          >
            <Calendar className="w-8 h-8 text-green-600" />
          </StatCard>

          <StatCard
            title="Total Pengajuan"
            value={stats.totalPengajuan}
            color="blue"
          >
            <FileText className="w-8 h-8 text-blue-600" />
          </StatCard>

          <StatCard
            title="Konseling Selesai"
            value={stats.konselingSelesai}
            color="indigo"
          >
            <Users className="w-8 h-8 text-indigo-600" />
          </StatCard>
        </section>

        {/* Jadwal Konseling */}
        <section className="bg-white border rounded-lg p-6 mb-12">
          <div className="flex items-start justify-between gap-6">
            <div>
              <h3 className="text-xl font-semibold text-purple-700">
                Jadwal Konseling Anda
              </h3>
              <p className="text-sm text-gray-600">
                Atur kesediaan waktu untuk siswa
              </p>
            </div>

            <button
              onClick={() => setShowScheduleModal(true)}
              className="px-4 py-2 bg-purple-600 text-white rounded-full shadow hover:bg-purple-700 flex items-center gap-2"
            >
              <Plus className="w-4 h-4" />
              <span>Tambah Jadwal</span>
            </button>
          </div>

          <div className="mt-6 grid grid-cols-1 sm:grid-cols-3 gap-6">
            {schedules.map((s) => (
              <div
                key={s.id}
                className="bg-gradient-to-b from-white to-purple-100 rounded-xl p-6 shadow-sm relative"
              >
                <button
                  onClick={() => handleDeleteSchedule(s.id)}
                  className="absolute top-2 right-2 text-red-500 hover:text-red-700"
                  title="Hapus jadwal"
                >
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                  </svg>
                </button>
                <h4 className="text-lg font-semibold text-purple-700">
                  {s.day}
                </h4>
                <div className="mt-4 flex items-center gap-3">
                  <Clock className="w-5 h-5 text-purple-600" />
                  <p className="text-xl font-bold text-indigo-700">{s.time}</p>
                </div>
              </div>
            ))}
          </div>

          {schedules.length === 0 && (
            <div className="mt-6 text-center text-gray-500 py-8">
              Belum ada jadwal. Klik tombol "Tambah Jadwal" untuk membuat jadwal baru.
            </div>
          )}
        </section>

        {/* Pengajuan Baru */}
        <section className="mb-12">
          <h3 className="text-xl font-semibold text-purple-700 mb-4">
            Pengajuan Konseling Baru ({stats.menungguKonfirmasi})
          </h3>

          {pendingRequests.length === 0 ? (
            <div className="bg-white border rounded-lg p-6 text-gray-500 text-center">
              Tidak ada pengajuan baru untuk Anda
            </div>
          ) : (
            pendingRequests.map((req) => (
              <div key={req.id} className="bg-white border rounded-lg p-6 mb-4 shadow-sm">
                <div className="flex justify-between items-start">
                  <div>
                    <h4 className="text-lg font-bold text-gray-800">
                      {req.topic || req.title}
                    </h4>
                    <p className="text-sm text-gray-600 mt-1">
                      Siswa: {req.studentName || req.student || "Siswa"}
                    </p>
                    <p className="text-xs text-gray-400 mt-1">
                      Tanggal Pengajuan: {req.date || req.preferredDate || new Date().toLocaleDateString('id-ID')}
                    </p>
                  </div>
                  <span className="px-3 py-1 bg-yellow-100 text-yellow-700 rounded-full text-xs font-medium">
                    Menunggu
                  </span>
                </div>

                <div className="mt-4 p-4 bg-gray-50 rounded">
                  <p className="text-sm font-medium text-gray-700 mb-2">Permasalahan:</p>
                  <p className="text-gray-700">{req.description}</p>
                </div>

                <div className="mt-4 flex gap-3">
                  <button
                    onClick={() => openCompleteModal(req)}
                    className="px-4 py-2 bg-green-600 text-white rounded hover:bg-green-700 flex items-center gap-2"
                  >
                    ✓ Selesaikan Konseling
                  </button>
                  <button
                    className="px-4 py-2 bg-red-600 text-white rounded hover:bg-red-700"
                    onClick={() => {
                      if (confirm("Tolak pengajuan ini?")) {
                        const studentBookings =
                          JSON.parse(localStorage.getItem("studentBookings")) ||
                          [];
                        const updatedBookings = studentBookings.filter(
                          (b) => b.id !== req.id
                        );
                        localStorage.setItem(
                          "studentBookings",
                          JSON.stringify(updatedBookings)
                        );
                        if (currentUser) {
                          const guruIdentifier = currentUser.email || currentUser.id;
                          loadPendingRequests(guruIdentifier);
                        }
                        alert("Pengajuan ditolak");
                      }
                    }}
                  >
                    ✗ Tolak
                  </button>
                </div>
              </div>
            ))
          )}
        </section>

        {/* Riwayat Konseling */}
        <section className="mb-20">
          <h3 className="text-xl font-semibold text-purple-700 mb-4">
            Riwayat Konseling Terbaru
          </h3>

          <div className="bg-white border rounded-lg p-4">
            {completedSessions.slice(0, 5).map((session) => (
              <div
                key={session.id}
                className="bg-purple-50 rounded-lg p-5 mb-4 border border-purple-200"
              >
                <div className="flex justify-between items-start">
                  <div>
                    <p className="font-semibold text-lg text-purple-800">{session.title}</p>
                    <p className="text-sm text-gray-600 mt-1">
                      {session.student} • {session.nis} • {session.class}
                    </p>
                  </div>
                  <div className="text-xs text-gray-500 flex items-center gap-2">
                    <span className="px-2 py-1 bg-green-100 text-green-700 rounded">Selesai</span>
                    <span>{session.date}</span>
                  </div>
                </div>

                <div className="mt-4 text-gray-700">
                  <p className="mb-3 whitespace-pre-line text-sm">
                    {session.description}
                  </p>

                  <div className="bg-yellow-100 p-3 rounded mb-3">
                    <p className="text-xs font-medium text-yellow-800 mb-1">💬 Motivasi:</p>
                    <p className="text-sm italic">
                      "{session.motivation}"
                    </p>
                  </div>

                  <button
                    onClick={() => handleDownloadReport(session)}
                    className="px-4 py-2 bg-purple-600 text-white rounded flex items-center gap-2 hover:bg-purple-700"
                  >
                    <Download className="w-4 h-4" /> Download Laporan
                  </button>
                </div>
              </div>
            ))}

            {completedSessions.length === 0 && (
              <p className="text-center text-gray-500 py-8">
                Belum ada riwayat konseling yang diselesaikan
              </p>
            )}
          </div>
        </section>
      </main>

      {/* Modal: Atur Jadwal */}
      {showScheduleModal && (
        <div className="fixed inset-0 z-40 flex items-center justify-center p-4">
          <div
            className="absolute inset-0 bg-black opacity-40"
            onClick={() => setShowScheduleModal(false)}
          />
          <div className="relative bg-white rounded-lg shadow-lg max-w-lg w-full p-6 z-50">
            <h4 className="text-lg font-semibold mb-4">
              Tambah Jadwal Konseling
            </h4>

            <div className="space-y-4">
              <div>
                <label className="text-sm text-gray-600 block mb-1">Hari</label>
                <select
                  value={newSchedule.day}
                  onChange={(e) =>
                    setNewSchedule({ ...newSchedule, day: e.target.value })
                  }
                  className="w-full px-3 py-2 border rounded"
                >
                  {["Senin", "Selasa", "Rabu", "Kamis", "Jumat", "Sabtu"].map(
                    (d) => (
                      <option key={d} value={d}>
                        {d}
                      </option>
                    )
                  )}
                </select>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-sm text-gray-600 block mb-1">Jam Mulai</label>
                  <input
                    type="time"
                    value={newSchedule.startTime}
                    onChange={(e) =>
                      setNewSchedule({
                        ...newSchedule,
                        startTime: e.target.value,
                      })
                    }
                    className="w-full px-3 py-2 border rounded"
                  />
                </div>

                <div>
                  <label className="text-sm text-gray-600 block mb-1">Jam Selesai</label>
                  <input
                    type="time"
                    value={newSchedule.endTime}
                    onChange={(e) =>
                      setNewSchedule({ ...newSchedule, endTime: e.target.value })
                    }
                    className="w-full px-3 py-2 border rounded"
                  />
                </div>
              </div>
            </div>

            <div className="mt-6 flex justify-end gap-3">
              <button
                onClick={() => setShowScheduleModal(false)}
                className="px-4 py-2 border rounded hover:bg-gray-50"
              >
                Batal
              </button>
              <button
                onClick={handleAddSchedule}
                className="px-4 py-2 bg-purple-600 text-white rounded hover:bg-purple-700"
              >
                Simpan Jadwal
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Modal: Complete Request */}
      {showCompleteModal && selectedRequest && (
        <div className="fixed inset-0 z-40 flex items-center justify-center p-4">
          <div
            className="absolute inset-0 bg-black opacity-40"
            onClick={() => setShowCompleteModal(false)}
          />
          <div className="relative bg-white rounded-lg shadow-lg max-w-2xl w-full p-6 z-50 max-h-[90vh] overflow-y-auto">
            <h4 className="text-lg font-semibold mb-4">
              Selesaikan Sesi Konseling
            </h4>

            <div className="bg-gray-50 p-4 rounded mb-4">
              <h5 className="font-semibold text-purple-700">
                {selectedRequest.topic || selectedRequest.title}
              </h5>
              <p className="text-sm text-gray-600 mt-1">
                Siswa: {selectedRequest.studentName || selectedRequest.student}
              </p>
              <div className="mt-3 p-3 bg-white rounded">
                <p className="text-xs text-gray-500 mb-1">Permasalahan:</p>
                <p className="text-gray-700">{selectedRequest.description}</p>
              </div>
            </div>

            <div className="space-y-4">
              <div>
                <label className="text-sm font-medium text-gray-700 block mb-2">
                  Hasil Konseling <span className="text-red-500">*</span>
                </label>
                <textarea
                  rows={5}
                  value={sessionReport.description}
                  onChange={(e) =>
                    setSessionReport({
                      ...sessionReport,
                      description: e.target.value,
                    })
                  }
                  className="w-full px-3 py-2 border rounded focus:ring-2 focus:ring-purple-500"
                  placeholder="Jelaskan hasil konseling dengan siswa..."
                />
              </div>
              <div>
                <label className="text-sm font-medium text-gray-700 block mb-2">
                  Motivasi untuk Siswa <span className="text-red-500">*</span>
                </label>
                <textarea
                  rows={3}
                  value={sessionReport.motivation}
                  onChange={(e) =>
                    setSessionReport({
                      ...sessionReport,
                      motivation: e.target.value,
                    })
                  }
                  className="w-full px-3 py-2 border rounded focus:ring-2 focus:ring-purple-500"
                  placeholder="Berikan kata-kata motivasi untuk siswa..."
                />
              </div>
            </div>

            <div className="mt-6 flex justify-end gap-3">
              <button
                onClick={() => setShowCompleteModal(false)}
                className="px-4 py-2 border rounded hover:bg-gray-50"
              >
                Batal
              </button>
              <button
                onClick={handleCompleteSession}
                className="px-4 py-2 bg-green-600 text-white rounded hover:bg-green-700"
              >
                ✓ Selesaikan Sesi
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function StatCard({ children, title, value, color = "purple" }) {
  return (
    <div className="bg-white rounded-xl p-6 shadow-sm flex flex-col items-center text-center border">
      <div>{children}</div>
      <p className="mt-3 text-sm text-gray-600">{title}</p>
      <div className={`mt-2 text-3xl font-bold text-${color}-600`}>{value}</div>
    </div>
  );
}