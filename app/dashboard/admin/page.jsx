"use client";

import React, { useState, useEffect } from "react";
import { UserPlus, Users, User, X, Home } from "lucide-react";
import { useRouter } from "next/navigation";
import { useCounseling } from "../../context/CounselingContext";
import NotificationBell from "../../../components/NotificationBell";
import ProfileDropdown from "../../../components/ProfileDropdown";
import { getNotifications, markAsRead, clearAllNotifications } from "../../../lib/notificationHelper";

export default function AdminDashboard() {
  const router = useRouter();
  const {
    users,
    addUser,
    updateUser,
    deleteUser,
    getStats,
    currentUser,
    logout,
  } = useCounseling();

  const [showModal, setShowModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [editingUser, setEditingUser] = useState(null);
  const [notifications, setNotifications] = useState([]);
  const [formData, setFormData] = useState({
    nama: "",
    email: "",
    nip: "",
    password: "",
  });
  const [editFormData, setEditFormData] = useState({
    nama: "",
    email: "",
    nisNip: "",
    kelas: "",
    role: "",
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

  const stats = getStats();

  const handleOpenModal = () => {
    setShowModal(true);
    setFormData({ nama: "", email: "", nip: "", password: "" });
  };

  const handleSubmit = () => {
    if (
      !formData.nama ||
      !formData.email ||
      !formData.nip ||
      !formData.password
    ) {
      alert("Mohon lengkapi semua field");
      return;
    }

    const newTeacher = {
      nisNip: formData.nip,
      nama: formData.nama,
      email: formData.email,
      password: formData.password,
      role: "Guru",
      kelas: "-",
    };

    addUser(newTeacher);
    alert("Guru BK berhasil ditambahkan!");
    setShowModal(false);
    setFormData({ nama: "", email: "", nip: "", password: "" });
  };

  const handleEdit = (user) => {
    setEditingUser(user);
    setEditFormData({
      nama: user.nama,
      email: user.email,
      nisNip: user.nisNip,
      kelas: user.kelas,
      role: user.role,
    });
    setShowEditModal(true);
  };

  const handleUpdateUser = () => {
    if (!editFormData.nama || !editFormData.email || !editFormData.nisNip) {
      alert("Mohon lengkapi semua field wajib");
      return;
    }

    updateUser(editingUser.id, editFormData);
    alert("Data pengguna berhasil diupdate!");
    setShowEditModal(false);
    setEditingUser(null);
  };

  const handleDelete = (id) => {
    if (confirm("Apakah Anda yakin ingin menghapus data ini?")) {
      deleteUser(id);
      alert("Data berhasil dihapus!");
    }
  };

  const handleLogout = () => {
    if (confirm("Apakah Anda yakin ingin logout?")) {
      logout();
      window.location.href = "/";
    }
  };

  return (
    <div className="min-h-screen bg-white">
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
              <h1 className="text-2xl font-bold text-blue-600">Admin Panel</h1>
              <p className="text-sm text-gray-600">
                Kelola pengguna, tambah guru BK, pantau aktivitas konseling di SMK
                Taruna Bhakti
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
        </div>
      </header>

      <section className="bg-white border-b border-gray-100">
        <div className="max-w-7xl mx-auto px-6 py-12 text-center">
          <h2 className="text-4xl font-bold text-blue-600 mb-2">
            Dashboard Admin
          </h2>
          <p className="text-blue-500 font-medium">
            Kelola Pengguna, Tambah guru BK, dan pantau aktivitas konseling di
            SMK taruna bhakti
          </p>
        </div>
      </section>

      <section className="max-w-7xl mx-auto px-6 py-10">
        <div className="grid grid-cols-3 gap-6 max-w-4xl mx-auto">
          <div className="bg-white p-8 rounded-2xl border-2 border-gray-200 text-center hover:shadow-lg transition">
            <div className="flex justify-center mb-3">
              <div className="bg-purple-100 p-4 rounded-full">
                <UserPlus size={36} className="text-purple-600" />
              </div>
            </div>
            <p className="text-gray-700 font-semibold mb-2">Siswa</p>
            <div className="text-4xl font-bold text-purple-600">
              {stats.students}
            </div>
          </div>
          <div className="bg-white p-8 rounded-2xl border-2 border-gray-200 text-center hover:shadow-lg transition">
            <div className="flex justify-center mb-3">
              <div className="bg-green-100 p-4 rounded-full">
                <User size={36} className="text-green-600" />
              </div>
            </div>
            <p className="text-gray-700 font-semibold mb-2">Guru</p>
            <div className="text-4xl font-bold text-green-600">
              {stats.teachers}
            </div>
          </div>
          <div className="bg-white p-8 rounded-2xl border-2 border-gray-200 text-center hover:shadow-lg transition">
            <div className="flex justify-center mb-3">
              <div className="bg-blue-100 p-4 rounded-full">
                <Users size={36} className="text-blue-600" />
              </div>
            </div>
            <p className="text-gray-700 font-semibold mb-2">Total Users</p>
            <div className="text-4xl font-bold text-blue-600">
              {users.length}
            </div>
          </div>
        </div>
      </section>

      <section className="max-w-7xl mx-auto px-6 py-8">
        <div className="bg-white rounded-2xl border-2 border-gray-200 p-8">
          <div className="mb-6">
            <h3 className="text-2xl font-bold text-blue-600 mb-2">
              Tambah Guru BK
            </h3>
            <p className="text-gray-600 text-sm">
              Isi data lengkap untuk membuat akun guru baru
            </p>
          </div>
          <button
            onClick={handleOpenModal}
            className="bg-blue-600 text-white px-6 py-3 rounded-lg font-semibold hover:bg-blue-700 transition"
          >
            + Tambah Guru BK
          </button>
        </div>
      </section>

      <section className="max-w-7xl mx-auto px-6 py-8 mb-8">
        <div className="bg-white rounded-2xl border-2 border-gray-200 p-8">
          <h3 className="text-2xl font-bold text-gray-900 mb-6">
            Daftar Pengguna
          </h3>
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b-2 border-gray-200">
                  <th className="text-left py-3 px-4 text-sm font-semibold text-gray-700">
                    NIS/NIP
                  </th>
                  <th className="text-left py-3 px-4 text-sm font-semibold text-gray-700">
                    Nama
                  </th>
                  <th className="text-left py-3 px-4 text-sm font-semibold text-gray-700">
                    Email
                  </th>
                  <th className="text-left py-3 px-4 text-sm font-semibold text-gray-700">
                    Role
                  </th>
                  <th className="text-left py-3 px-4 text-sm font-semibold text-gray-700">
                    Kelas
                  </th>
                  <th className="text-left py-3 px-4 text-sm font-semibold text-gray-700">
                    Aksi
                  </th>
                </tr>
              </thead>
              <tbody>
                {users.map((user) => (
                  <tr
                    key={user.id}
                    className="border-b border-gray-100 hover:bg-gray-50"
                  >
                    <td className="py-4 px-4 text-sm text-blue-600">
                      {user.nisNip}
                    </td>
                    <td className="py-4 px-4 text-sm text-gray-900">
                      {user.nama}
                    </td>
                    <td className="py-4 px-4 text-sm text-gray-600">
                      {user.email}
                    </td>
                    <td className="py-4 px-4">
                      <span
                        className={`text-xs font-semibold px-3 py-1 rounded-full ${
                          user.role === "Siswa"
                            ? "bg-green-100 text-green-700"
                            : user.role === "Admin"
                            ? "bg-yellow-100 text-yellow-700"
                            : "bg-blue-100 text-blue-700"
                        }`}
                      >
                        {user.role}
                      </span>
                    </td>
                    <td className="py-4 px-4 text-sm text-gray-600">
                      {user.kelas}
                    </td>
                    <td className="py-4 px-4">
                      <div className="flex gap-2">
                        <button
                          onClick={() => handleEdit(user)}
                          className="text-blue-600 hover:text-blue-700 font-semibold text-sm"
                        >
                          Edit
                        </button>
                        <button
                          onClick={() => handleDelete(user.id)}
                          className="text-red-600 hover:text-red-700 font-semibold text-sm"
                        >
                          Delete
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </section>

      {showModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl max-w-lg w-full p-8">
            <div className="flex justify-between items-start mb-6">
              <div>
                <h3 className="text-2xl font-bold text-blue-600 mb-2">
                  Tambah Guru BK
                </h3>
                <p className="text-sm text-gray-600">
                  Isi data lengkap untuk membuat akun guru baru
                </p>
              </div>
              <button
                onClick={() => setShowModal(false)}
                className="p-1 hover:bg-gray-100 rounded-lg"
              >
                <X size={24} className="text-gray-600" />
              </button>
            </div>
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-900 mb-2">
                    Nama Lengkap
                  </label>
                  <input
                    type="text"
                    placeholder="Nama"
                    value={formData.nama}
                    onChange={(e) =>
                      setFormData({ ...formData, nama: e.target.value })
                    }
                    className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 bg-gray-100 text-gray-900"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-900 mb-2">
                    Email
                  </label>
                  <input
                    type="email"
                    placeholder="E-mail"
                    value={formData.email}
                    onChange={(e) =>
                      setFormData({ ...formData, email: e.target.value })
                    }
                    className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 bg-gray-100 text-gray-900"
                  />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-900 mb-2">
                    NIP
                  </label>
                  <input
                    type="text"
                    placeholder="NIP"
                    value={formData.nip}
                    onChange={(e) =>
                      setFormData({ ...formData, nip: e.target.value })
                    }
                    className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 bg-gray-100 text-gray-900"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-900 mb-2">
                    Password
                  </label>
                  <input
                    type="password"
                    placeholder="Password"
                    value={formData.password}
                    onChange={(e) =>
                      setFormData({ ...formData, password: e.target.value })
                    }
                    className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 bg-gray-100 text-gray-900"
                  />
                </div>
              </div>
            </div>
            <button
              onClick={handleSubmit}
              className="w-full mt-6 px-4 py-3 bg-blue-600 text-white rounded-lg font-semibold hover:bg-blue-700 transition"
            >
              Tambah Guru
            </button>
          </div>
        </div>
      )}

      {showEditModal && editingUser && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl max-w-lg w-full p-8">
            <div className="flex justify-between items-start mb-6">
              <div>
                <h3 className="text-2xl font-bold text-blue-600 mb-2">
                  Edit Data Pengguna
                </h3>
                <p className="text-sm text-gray-600">
                  Update informasi pengguna
                </p>
              </div>
              <button
                onClick={() => setShowEditModal(false)}
                className="p-1 hover:bg-gray-100 rounded-lg"
              >
                <X size={24} className="text-gray-600" />
              </button>
            </div>
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-900 mb-2">
                  Nama Lengkap
                </label>
                <input
                  type="text"
                  value={editFormData.nama}
                  onChange={(e) =>
                    setEditFormData({ ...editFormData, nama: e.target.value })
                  }
                  className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 bg-gray-100 text-gray-900"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-900 mb-2">
                  Email
                </label>
                <input
                  type="email"
                  value={editFormData.email}
                  onChange={(e) =>
                    setEditFormData({ ...editFormData, email: e.target.value })
                  }
                  className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 bg-gray-100 text-gray-900"
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-900 mb-2">
                    NIS/NIP
                  </label>
                  <input
                    type="text"
                    value={editFormData.nisNip}
                    onChange={(e) =>
                      setEditFormData({
                        ...editFormData,
                        nisNip: e.target.value,
                      })
                    }
                    className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 bg-gray-100 text-gray-900"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-900 mb-2">
                    Role
                  </label>
                  <select
                    value={editFormData.role}
                    onChange={(e) =>
                      setEditFormData({ ...editFormData, role: e.target.value })
                    }
                    className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 bg-gray-100 text-gray-900"
                  >
                    <option value="Siswa">Siswa</option>
                    <option value="Guru">Guru</option>
                    <option value="Admin">Admin</option>
                  </select>
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-900 mb-2">
                  Kelas
                </label>
                <input
                  type="text"
                  placeholder="Kelas (contoh: XI RPL 2)"
                  value={editFormData.kelas}
                  onChange={(e) =>
                    setEditFormData({ ...editFormData, kelas: e.target.value })
                  }
                  className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 bg-gray-100 text-gray-900"
                />
              </div>
            </div>
            <div className="flex gap-3 mt-6">
              <button
                onClick={() => setShowEditModal(false)}
                className="flex-1 px-4 py-3 border-2 border-gray-300 rounded-lg font-semibold text-gray-700 hover:bg-gray-50 transition"
              >
                Batal
              </button>
              <button
                onClick={handleUpdateUser}
                className="flex-1 px-4 py-3 bg-blue-600 text-white rounded-lg font-semibold hover:bg-blue-700 transition"
              >
                Update
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
