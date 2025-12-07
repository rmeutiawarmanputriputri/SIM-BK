"use client";

import React, { useState, useEffect } from "react";
import {
  Bell,
  Calendar,
  Users,
  Search,
  FileText,
  X,
  Check,
  Home,
} from "lucide-react";
import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import NotificationBell from "../../../components/NotificationBell";
import ProfileDropdown from "../../../components/ProfileDropdown";
import { getNotifications, markAsRead, clearAllNotifications, notifyGuruNewBooking } from "../../../lib/notificationHelper";

export default function HomePage() {
  const { data: session, status } = useSession();
  const router = useRouter();
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCounselor, setSelectedCounselor] = useState(null);
  const [showModal, setShowModal] = useState(false);
  const [sessions, setSessions] = useState([]);
  const [notifications, setNotifications] = useState([]);
  const currentStudent = session?.user;

  const [counselors] = useState([
    {
      id: 1,
      name: "Heni Siswati S.Psi",
      email: "heni@starbhak.com", // Email untuk mapping ke user ID
      statusType: "online",
      bio: '"Setiap siswa adalah cerita yang sedang tumbuh. Tugas kita bukan mengubah mereka, tetapi membantu hingga mereka menemukan versi terbaik dari dirinya."',
      availability: "2 JAM",
      image: "/images/heni.png",
    },
    {
      id: 2,
      name: "Kasandra Fitriani N S.Pd",
      email: "caca@starbhak.com", // Email untuk mapping ke user ID
      statusType: "offline",
      bio: '"Menjadi guru BK berarti menjadi cahaya di lorong yang gelap—tak termasuk bersinar, tapi selalu hadir saat dibutuhkan."',
      availability: "1 HARI",
      image: "/images/kasandra.png",
    },
    {
      id: 3,
      name: "Ika Rafika S.Pd",
      email: "ika@starbhak.com", // Email untuk mapping ke user ID
      statusType: "offline",
      bio: '"Tidak seorang gurupun harus dilewatkan hari ini. Yang penting, siswa tahu bahwa ada tempat aman untuk bercerita—dan itu adalah kita."',
      availability: "3 HARI",
      image: "/images/rafika.png",
    },
    {
      id: 4,
      name: "Nadya Afriliani Ariesta",
      email: "nadya@starbhak.com", // Email untuk mapping ke user ID
      statusType: "offline",
      bio: '"Ketika seorang siswa merasa didengar, di situlah proses pemulihan dimulai. Dengarkan dengan hati, dampingi dengan sabar."',
      availability: "2 HARI",
      image: "/images/nadya.jpeg",
    },
  ]);

  const [formData, setFormData] = useState({
    topic: "",
    description: "",
    preferredDate: "",
  });

  const [stats, setStats] = useState({
    waiting: 0,
    total: 0,
    completed: 0,
    counselors: 4,
  });

  // Load notifications
  useEffect(() => {
    if (currentStudent?.id) {
      const notifs = getNotifications(currentStudent.id);
      setNotifications(notifs);
    }
  }, [currentStudent]);

  // Refresh notifications every 5 seconds
  useEffect(() => {
    const interval = setInterval(() => {
      if (currentStudent?.id) {
        const notifs = getNotifications(currentStudent.id);
        setNotifications(notifs);
      }
    }, 5000);

    return () => clearInterval(interval);
  }, [currentStudent]);

  const handleMarkAsRead = (notifId) => {
    if (currentStudent?.id) {
      markAsRead(currentStudent.id, notifId);
      const updated = getNotifications(currentStudent.id);
      setNotifications(updated);
    }
  };

  const handleClearAll = () => {
    if (currentStudent?.id) {
      clearAllNotifications(currentStudent.id);
      setNotifications([]);
    }
  };

  // Load data saat mount
  useEffect(() => {
    // Redirect jika belum login
    if (status === "unauthenticated") {
      router.push("/login");
      return;
    }
    
    // Load data jika sudah ada currentStudent
    if (!currentStudent?.id) {
      return;
    }

    // Load bookings
    loadBookings();

    // Setup polling untuk update status
    const interval = setInterval(() => {
      loadBookings();
    }, 2000);

    return () => clearInterval(interval);
  }, [status, currentStudent]);

  const loadBookings = () => {
    if (!currentStudent?.id) return;

    // Load SEMUA bookings dari localStorage
    const allStudentBookings =
      JSON.parse(localStorage.getItem("studentBookings")) || [];
    
    // ✅ FILTER HANYA bookings milik siswa ini berdasarkan studentId atau studentEmail
    const myBookings = allStudentBookings.filter(
      (b) => b.studentId === currentStudent.id || b.studentEmail === currentStudent.email
    );

    const completedFromGuru =
      JSON.parse(localStorage.getItem("completedSessions")) || [];

    // Gabungkan data booking dengan completed sessions
    const allSessions = [...myBookings];

    // Update stats - HANYA untuk siswa ini
    const waiting = myBookings.filter(
      (b) => b.status === "menunggu"
    ).length;
    const completed =
      myBookings.filter((b) => b.status === "selesai").length +
      completedFromGuru.length;
    const total = myBookings.length;

    setSessions(allSessions);
    setStats({
      waiting,
      total,
      completed,
      counselors: 4,
    });
  };

  const filteredCounselors = counselors.filter((c) =>
    c.name.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const handleBookCounseling = (counselor) => {
    setSelectedCounselor(counselor);
    setShowModal(true);
    setFormData({ topic: "", description: "", preferredDate: "" });
  };

  const handleSubmitBooking = () => {
    if (!formData.topic || !formData.description || !formData.preferredDate) {
      alert("Mohon lengkapi semua field");
      return;
    }

    const newBooking = {
      id: Date.now(),
      topic: formData.topic,
      counselor: selectedCounselor.name,
      guruId: selectedCounselor.email, // Gunakan email sebagai identifier
      guruEmail: selectedCounselor.email,
      guruName: selectedCounselor.name,
      studentId: currentStudent?.id,
      studentName: currentStudent?.name || "Siswa",
      studentEmail: currentStudent?.email,
      nis: currentStudent?.nis || "-",
      class: currentStudent?.kelas || "-",
      jurusan: currentStudent?.jurusan || "-",
      description: formData.description,
      preferredDate: formData.preferredDate,
      date: new Date().toLocaleDateString("id-ID"),
      status: "menunggu",
    };

    // Simpan ke localStorage untuk guru
    const existingBookings =
      JSON.parse(localStorage.getItem("studentBookings")) || [];
    const updatedBookings = [...existingBookings, newBooking];
    localStorage.setItem("studentBookings", JSON.stringify(updatedBookings));

    // Notify guru about new booking
    notifyGuruNewBooking(selectedCounselor.email, currentStudent?.name || "Siswa", formData.topic);

    // Update local state
    loadBookings();

    setShowModal(false);
    alert("Konseling berhasil dijadwalkan! Tunggu konfirmasi dari guru BK.");
  };

  const handleLogout = () => {
    if (confirm("Apakah Anda yakin ingin logout?")) {
      router.push("/api/auth/signout");
    }
  };

  const downloadReport = (session) => {
    // Cari di completed sessions untuk laporan lengkap
    const completedSessions =
      JSON.parse(localStorage.getItem("completedSessions")) || [];
    const fullReport = completedSessions.find(
      (s) => s.title === session.topic && s.student === session.studentName
    );

    let content = `Laporan Konseling\n\n`;
    content += `Topik: ${session.topic}\n`;
    content += `Siswa: ${session.studentName}\n`;
    content += `Guru BK: ${session.counselor}\n`;
    content += `Tanggal: ${session.date}\n\n`;
    content += `Deskripsi Masalah:\n${session.description}\n\n`;

    if (fullReport) {
      content += `${fullReport.description}\n\n`;
      content += `Motivasi:\n${fullReport.motivation}`;
    } else {
      content += `Status: ${
        session.status === "selesai" ? "Selesai" : "Menunggu"
      }`;
    }

    const blob = new Blob([content], { type: "text/plain" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `Laporan_${session.topic.replace(/\s+/g, "_")}.txt`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="min-h-screen bg-white">
      {/* Header */}
      <header className="bg-white border-b border-gray-200 sticky top-0 z-40">
        <div className="max-w-7xl mx-auto px-6 py-4 flex items-center justify-between">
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
              <h1 className="text-2xl font-bold text-blue-600">
                Home Page Siswa
              </h1>
              <p className="text-sm text-gray-600">
                Ajukan konseling dan lihat riwayat
              </p>
            </div>
          </div>
          <div className="flex items-center gap-4">
            <NotificationBell
              notifications={notifications}
              onMarkAsRead={handleMarkAsRead}
              onClearAll={handleClearAll}
            />
            <ProfileDropdown currentUser={currentStudent} onLogout={handleLogout} />
          </div>
        </div>
      </header>

      {/* Welcome Section */}
      <section className="bg-white border-b border-gray-100">
        <div className="max-w-7xl mx-auto px-6 py-12 text-center">
          <h2 className="text-4xl font-bold text-blue-600 mb-2">
            Hallo, {currentStudent?.name || "Siswa"}!
          </h2>
          <p className="text-blue-500 font-medium mb-4">
            Selamat Datang di Starbhak Konseling
          </p>
          <p className="text-gray-600 text-sm max-w-2xl mx-auto">
            Ajukan konseling dengan mudah, pilih guru dan ikuti jadwal yang
            tersedia serta lihat riwayat
          </p>
        </div>
      </section>

      {/* Stats Cards */}
      <section className="max-w-7xl mx-auto px-6 py-10">
        <div className="grid grid-cols-4 gap-6">
          <div className="bg-white p-8 rounded-2xl border-2 border-gray-200 text-center hover:shadow-lg transition">
            <div className="flex justify-center mb-3">
              <div className="bg-purple-100 p-4 rounded-full">
                <Bell size={36} className="text-purple-600" />
              </div>
            </div>
            <p className="text-gray-700 font-semibold mb-2">Menunggu</p>
            <div className="text-4xl font-bold text-purple-600">
              {stats.waiting}
            </div>
          </div>
          <div className="bg-white p-8 rounded-2xl border-2 border-gray-200 text-center hover:shadow-lg transition">
            <div className="flex justify-center mb-3">
              <div className="bg-green-100 p-4 rounded-full">
                <Calendar size={36} className="text-green-600" />
              </div>
            </div>
            <p className="text-gray-700 font-semibold mb-2">Total</p>
            <div className="text-4xl font-bold text-green-600">
              {stats.total}
            </div>
          </div>
          <div className="bg-white p-8 rounded-2xl border-2 border-gray-200 text-center hover:shadow-lg transition">
            <div className="flex justify-center mb-3">
              <div className="bg-blue-100 p-4 rounded-full">
                <Check size={36} className="text-blue-600" />
              </div>
            </div>
            <p className="text-gray-700 font-semibold mb-2">Selesai</p>
            <div className="text-4xl font-bold text-blue-600">
              {stats.completed}
            </div>
          </div>
          <div className="bg-white p-8 rounded-2xl border-2 border-gray-200 text-center hover:shadow-lg transition">
            <div className="flex justify-center mb-3">
              <div className="bg-indigo-100 p-4 rounded-full">
                <Users size={36} className="text-indigo-600" />
              </div>
            </div>
            <p className="text-gray-700 font-semibold mb-2">Guru BK</p>
            <div className="text-4xl font-bold text-indigo-600">
              {stats.counselors}
            </div>
          </div>
        </div>
      </section>

      {/* Counselor Selection */}
      <section className="max-w-7xl mx-auto px-6 py-8">
        <h3 className="text-3xl font-bold text-blue-600 mb-8 text-center">
          Pilih Guru untuk Konseling
        </h3>

        <div className="mb-8">
          <div className="relative max-w-2xl mx-auto">
            <Search
              className="absolute left-5 top-1/2 transform -translate-y-1/2 text-gray-500"
              size={20}
            />
            <input
              type="text"
              placeholder="Cari nama guru BK"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-14 pr-4 py-3.5 rounded-full border-2 border-gray-300 bg-gray-50 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:bg-white text-gray-500"
            />
          </div>
        </div>

        <div className="grid grid-cols-3 gap-6">
          {filteredCounselors.map((counselor) => (
            <CounselorCard
              key={counselor.id}
              counselor={counselor}
              onBook={() => handleBookCounseling(counselor)}
            />
          ))}
        </div>

        {filteredCounselors.length === 0 && (
          <div className="text-center py-8 text-gray-500">
            Guru "{searchQuery}" tidak ditemukan
          </div>
        )}
      </section>

      {/* History Section */}
      <section className="max-w-7xl mx-auto px-6 py-8 mb-8">
        <div className="bg-white rounded-2xl border-2 border-gray-100 p-8 shadow-sm">
          <h3 className="text-2xl font-bold text-blue-600 mb-6">
            Riwayat Konseling
          </h3>

          {sessions.length > 0 ? (
            sessions.map((session) => {
              // Cari completed session untuk detail lengkap
              const completedSessions =
                JSON.parse(localStorage.getItem("completedSessions")) || [];
              const fullReport = completedSessions.find(
                (s) =>
                  s.title === session.topic && s.student === session.studentName
              );

              return (
                <div
                  key={session.id}
                  className={`rounded-2xl p-6 mb-4 border ${
                    session.status === "selesai"
                      ? "bg-purple-50 border-purple-100"
                      : "bg-yellow-50 border-yellow-100"
                  }`}
                >
                  <div className="flex justify-between items-start mb-4">
                    <div>
                      <h4 className="text-xl font-bold text-gray-900">
                        {session.topic}
                      </h4>
                      <p className="text-sm text-gray-600 mt-1">
                        Guru: {session.counselor}
                      </p>
                    </div>
                    <span
                      className={`text-xs font-semibold px-4 py-1.5 rounded-full ${
                        session.status === "selesai"
                          ? "bg-purple-200 text-purple-700"
                          : "bg-yellow-200 text-yellow-700"
                      }`}
                    >
                      {session.status === "selesai" ? "Selesai" : "Menunggu"} •{" "}
                      {session.date}
                    </span>
                  </div>

                  <div className="space-y-3">
                    <div>
                      <p className="text-sm font-semibold text-gray-900 mb-2">
                        Deskripsi Masalah:
                      </p>
                      <p className="text-sm text-gray-700">
                        {session.description}
                      </p>
                    </div>

                    {fullReport && (
                      <>
                        <div>
                          <p className="text-sm font-semibold text-gray-900 mb-2">
                            Hasil Konseling:
                          </p>
                          <p className="text-sm text-gray-700">
                            {fullReport.description}
                          </p>
                        </div>
                        <div className="bg-yellow-100 p-4 rounded-xl border border-yellow-200">
                          <p className="text-sm font-medium text-gray-900">
                            Motivasi:
                          </p>
                          <p className="text-sm text-gray-800 mt-1">
                            "{fullReport.motivation}"
                          </p>
                        </div>
                      </>
                    )}

                    {session.status === "menunggu" && (
                      <div className="bg-blue-100 p-4 rounded-xl border border-blue-200">
                        <p className="text-sm font-medium text-blue-900">
                          ⏳ Menunggu konfirmasi dari guru BK
                        </p>
                      </div>
                    )}
                  </div>

                  {session.status === "selesai" && (
                    <div className="mt-5">
                      <button
                        onClick={() => downloadReport(session)}
                        className="bg-blue-600 text-white px-6 py-2.5 rounded-lg font-medium hover:bg-blue-700 transition flex items-center gap-2"
                      >
                        <FileText size={18} />
                        Download pdf Laporan
                      </button>
                    </div>
                  )}
                </div>
              );
            })
          ) : (
            <div className="text-center py-8 text-gray-500">
              Belum ada riwayat konseling
            </div>
          )}
        </div>
      </section>

      {/* Modal Booking */}
      {showModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl max-w-md w-full p-6">
            <div className="flex justify-between items-center mb-4">
              <h3 className="text-xl font-bold text-gray-900">
                Ajukan Konseling
              </h3>
              <button
                onClick={() => setShowModal(false)}
                className="p-1 hover:bg-gray-100 rounded-lg"
              >
                <X size={24} />
              </button>
            </div>

            {selectedCounselor && (
              <div className="mb-4 p-3 bg-blue-50 rounded-lg border border-blue-100">
                <p className="text-sm font-medium text-gray-900">
                  Guru BK Terpilih:
                </p>
                <p className="text-sm text-blue-600 font-semibold mt-1">
                  {selectedCounselor.name}
                </p>
              </div>
            )}

            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-900 mb-2">
                  Topik Konseling
                </label>
                <input
                  type="text"
                  placeholder="Cth: Akademik, Pribadi, Sosial, Karir"
                  value={formData.topic}
                  onChange={(e) =>
                    setFormData({ ...formData, topic: e.target.value })
                  }
                  className="w-full px-4 py-2.5 border-2 border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 bg-white text-gray-900 placeholder-gray-500"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-900 mb-2">
                  Deskripsi Masalah
                </label>
                <textarea
                  placeholder="Jelaskan masalah yang ingin Anda bicarakan..."
                  value={formData.description}
                  onChange={(e) =>
                    setFormData({ ...formData, description: e.target.value })
                  }
                  rows="3"
                  className="w-full px-4 py-2.5 border-2 border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 bg-white text-gray-900 placeholder-gray-500"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-900 mb-2">
                  Tanggal Preferensi
                </label>
                <input
                  type="date"
                  value={formData.preferredDate}
                  onChange={(e) =>
                    setFormData({ ...formData, preferredDate: e.target.value })
                  }
                  className="w-full px-4 py-2.5 border-2 border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 bg-white text-gray-900"
                />
              </div>
            </div>

            <div className="flex gap-3 mt-6">
              <button
                onClick={() => setShowModal(false)}
                className="flex-1 px-4 py-2.5 border-2 border-gray-300 rounded-lg font-medium text-gray-700 hover:bg-gray-50 transition"
              >
                Batal
              </button>
              <button
                onClick={handleSubmitBooking}
                className="flex-1 px-4 py-2.5 bg-blue-600 text-white rounded-lg font-medium hover:bg-blue-700 transition flex items-center justify-center gap-2"
              >
                <Check size={18} />
                Jadwalkan
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function CounselorCard({ counselor, onBook }) {
  const statusBadge =
    counselor.statusType === "online"
      ? {
          icon: "🟢",
          text: counselor.availability,
          bg: "bg-green-500/20",
          text_color: "text-white",
        }
      : {
          icon: "🔴",
          text: counselor.availability,
          bg: "bg-red-500/20",
          text_color: "text-white",
        };

  return (
    <div className="bg-white rounded-2xl overflow-hidden shadow-md hover:shadow-xl transition-all border border-gray-200">
      <div className="aspect-[4/3] bg-gradient-to-br from-blue-400 to-blue-600 flex items-end relative overflow-hidden">
        <img
          src={counselor.image}
          alt={counselor.name}
          className="absolute inset-0 w-full h-full object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/30 to-transparent"></div>

        <div className="relative z-10 p-5 w-full">
          <h4 className="text-white font-bold text-lg mb-2">
            {counselor.name}
          </h4>
          <div
            className={`inline-flex items-center gap-1.5 ${statusBadge.bg} backdrop-blur-sm ${statusBadge.text_color} text-xs font-bold px-3 py-1.5 rounded-full`}
          >
            <span>{statusBadge.icon}</span>
            <span>{statusBadge.text}</span>
          </div>
        </div>
      </div>
      <div className="p-5">
        <p className="text-sm text-gray-600 mb-4 line-clamp-3 leading-relaxed">
          {counselor.bio}
        </p>
        <button
          onClick={onBook}
          className="w-full bg-blue-600 text-white py-3 rounded-xl font-semibold hover:bg-blue-700 transition-colors"
        >
          Ajukan Konseling
        </button>
      </div>
    </div>
  );
}
