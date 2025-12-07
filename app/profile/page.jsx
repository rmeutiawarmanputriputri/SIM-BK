"use client";

import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { User, Mail, Phone, MapPin, Calendar, Edit2, Save, X, ArrowLeft, Camera } from "lucide-react";

export default function ProfilePage() {
  const { data: session, status } = useSession();
  const router = useRouter();
  const [isEditing, setIsEditing] = useState(false);
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    phone: "",
    address: "",
    bio: "",
  });
  const [loading, setLoading] = useState(false);

  const currentUser = session?.user;

  // Initialize form data when session loads
  useState(() => {
    if (currentUser) {
      setFormData({
        name: currentUser.name || "",
        email: currentUser.email || "",
        phone: currentUser.phone || "",
        address: currentUser.address || "",
        bio: currentUser.bio || "",
      });
    }
  }, [currentUser]);

  if (status === "loading") {
    return (
      <div className="min-h-screen bg-gradient-to-br from-purple-50 to-blue-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-purple-600 mx-auto"></div>
          <p className="mt-4 text-gray-600">Loading profile...</p>
        </div>
      </div>
    );
  }

  if (status === "unauthenticated") {
    router.push("/login");
    return null;
  }

  const handleEdit = () => {
    setIsEditing(true);
  };

  const handleCancel = () => {
    setIsEditing(false);
    // Reset form data
    setFormData({
      name: currentUser?.name || "",
      email: currentUser?.email || "",
      phone: currentUser?.phone || "",
      address: currentUser?.address || "",
      bio: currentUser?.bio || "",
    });
  };

  const handleSave = async () => {
    setLoading(true);
    // TODO: Implement API call to update profile
    // For now, just simulate save
    setTimeout(() => {
      setLoading(false);
      setIsEditing(false);
      alert("Profile updated successfully!");
    }, 1000);
  };

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  const getRoleBadgeColor = (role) => {
    switch (role) {
      case "admin":
        return "bg-red-100 text-red-800";
      case "guru":
        return "bg-green-100 text-green-800";
      case "siswa":
        return "bg-blue-100 text-blue-800";
      default:
        return "bg-gray-100 text-gray-800";
    }
  };

  const getInitials = (name) => {
    if (!name) return "U";
    return name
      .split(" ")
      .map((n) => n[0])
      .join("")
      .toUpperCase()
      .slice(0, 2);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-50 via-pink-50 to-blue-50">
      {/* Header */}
      <div className="bg-white border-b border-gray-200 shadow-sm">
        <div className="max-w-5xl mx-auto px-6 py-4">
          <button
            onClick={() => router.back()}
            className="flex items-center gap-2 text-gray-600 hover:text-gray-900 transition"
          >
            <ArrowLeft size={20} />
            <span className="font-medium">Back to Dashboard</span>
          </button>
        </div>
      </div>

      {/* Main Content */}
      <div className="max-w-5xl mx-auto px-6 py-8">
        {/* Profile Card */}
        <div className="bg-white rounded-2xl shadow-xl overflow-hidden">
          {/* Cover Image */}
          <div className="h-32 bg-gradient-to-r from-purple-600 via-pink-500 to-blue-500"></div>

          {/* Profile Header */}
          <div className="px-8 pb-8">
            <div className="flex flex-col sm:flex-row items-start sm:items-end gap-6 -mt-16">
              {/* Avatar */}
              <div className="relative">
                <div className="w-32 h-32 rounded-full bg-white p-2 shadow-lg">
                  <div className="w-full h-full rounded-full bg-gradient-to-br from-purple-600 to-blue-600 flex items-center justify-center text-white text-3xl font-bold">
                    {getInitials(currentUser?.name)}
                  </div>
                </div>
                <button className="absolute bottom-2 right-2 bg-white rounded-full p-2 shadow-lg hover:bg-gray-100 transition">
                  <Camera size={18} className="text-gray-600" />
                </button>
              </div>

              {/* User Info */}
              <div className="flex-1">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mt-4">
                  <div>
                    <h1 className="text-3xl font-bold text-gray-900">
                      {currentUser?.name || "User"}
                    </h1>
                    <p className="text-gray-600 mt-1">{currentUser?.email}</p>
                  </div>
                  <div className="flex gap-3">
                    <span
                      className={`px-4 py-2 rounded-full text-sm font-semibold ${getRoleBadgeColor(
                        currentUser?.role
                      )}`}
                    >
                      {currentUser?.role?.toUpperCase()}
                    </span>
                    {!isEditing ? (
                      <button
                        onClick={handleEdit}
                        className="flex items-center gap-2 px-4 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700 transition"
                      >
                        <Edit2 size={18} />
                        Edit Profile
                      </button>
                    ) : (
                      <div className="flex gap-2">
                        <button
                          onClick={handleSave}
                          disabled={loading}
                          className="flex items-center gap-2 px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition disabled:opacity-50"
                        >
                          <Save size={18} />
                          {loading ? "Saving..." : "Save"}
                        </button>
                        <button
                          onClick={handleCancel}
                          className="flex items-center gap-2 px-4 py-2 bg-gray-600 text-white rounded-lg hover:bg-gray-700 transition"
                        >
                          <X size={18} />
                          Cancel
                        </button>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </div>

            {/* Profile Details */}
            <div className="mt-8 grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* Basic Information */}
              <div className="space-y-4">
                <h2 className="text-xl font-bold text-gray-900 mb-4">
                  Basic Information
                </h2>

                {/* Name */}
                <div>
                  <label className="flex items-center gap-2 text-sm font-semibold text-gray-700 mb-2">
                    <User size={16} />
                    Full Name
                  </label>
                  {isEditing ? (
                    <input
                      type="text"
                      name="name"
                      value={formData.name}
                      onChange={handleChange}
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                    />
                  ) : (
                    <p className="text-gray-900">{currentUser?.name || "-"}</p>
                  )}
                </div>

                {/* Email */}
                <div>
                  <label className="flex items-center gap-2 text-sm font-semibold text-gray-700 mb-2">
                    <Mail size={16} />
                    Email
                  </label>
                  <p className="text-gray-900">{currentUser?.email || "-"}</p>
                </div>

                {/* Phone */}
                <div>
                  <label className="flex items-center gap-2 text-sm font-semibold text-gray-700 mb-2">
                    <Phone size={16} />
                    Phone Number
                  </label>
                  {isEditing ? (
                    <input
                      type="tel"
                      name="phone"
                      value={formData.phone}
                      onChange={handleChange}
                      placeholder="08xx-xxxx-xxxx"
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                    />
                  ) : (
                    <p className="text-gray-900">
                      {currentUser?.phone || "Not set"}
                    </p>
                  )}
                </div>

                {/* Address */}
                <div>
                  <label className="flex items-center gap-2 text-sm font-semibold text-gray-700 mb-2">
                    <MapPin size={16} />
                    Address
                  </label>
                  {isEditing ? (
                    <textarea
                      name="address"
                      value={formData.address}
                      onChange={handleChange}
                      rows={3}
                      placeholder="Enter your address"
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                    />
                  ) : (
                    <p className="text-gray-900">
                      {currentUser?.address || "Not set"}
                    </p>
                  )}
                </div>
              </div>

              {/* Role Specific Information */}
              <div className="space-y-4">
                <h2 className="text-xl font-bold text-gray-900 mb-4">
                  {currentUser?.role === "siswa"
                    ? "Student Information"
                    : currentUser?.role === "guru"
                    ? "Teacher Information"
                    : "Additional Information"}
                </h2>

                {/* Siswa Info */}
                {currentUser?.role === "siswa" && (
                  <>
                    <div>
                      <label className="text-sm font-semibold text-gray-700 mb-2 block">
                        NIS
                      </label>
                      <p className="text-gray-900">{currentUser?.nis || "-"}</p>
                    </div>
                    <div>
                      <label className="text-sm font-semibold text-gray-700 mb-2 block">
                        Kelas
                      </label>
                      <p className="text-gray-900">
                        {currentUser?.kelas || "-"}
                      </p>
                    </div>
                    <div>
                      <label className="text-sm font-semibold text-gray-700 mb-2 block">
                        Jurusan
                      </label>
                      <p className="text-gray-900">
                        {currentUser?.jurusan || "-"}
                      </p>
                    </div>
                  </>
                )}

                {/* Guru Info */}
                {currentUser?.role === "guru" && (
                  <>
                    <div>
                      <label className="text-sm font-semibold text-gray-700 mb-2 block">
                        NIP
                      </label>
                      <p className="text-gray-900">{currentUser?.nip || "-"}</p>
                    </div>
                    <div>
                      <label className="text-sm font-semibold text-gray-700 mb-2 block">
                        Mata Pelajaran
                      </label>
                      <p className="text-gray-900">
                        Bimbingan Konseling
                      </p>
                    </div>
                  </>
                )}

                {/* Bio */}
                <div>
                  <label className="text-sm font-semibold text-gray-700 mb-2 block">
                    Bio
                  </label>
                  {isEditing ? (
                    <textarea
                      name="bio"
                      value={formData.bio}
                      onChange={handleChange}
                      rows={4}
                      placeholder="Tell us about yourself..."
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                    />
                  ) : (
                    <p className="text-gray-900">
                      {currentUser?.bio || "No bio yet"}
                    </p>
                  )}
                </div>

                {/* Member Since */}
                <div>
                  <label className="flex items-center gap-2 text-sm font-semibold text-gray-700 mb-2">
                    <Calendar size={16} />
                    Member Since
                  </label>
                  <p className="text-gray-900">
                    {new Date().toLocaleDateString("id-ID", {
                      year: "numeric",
                      month: "long",
                    })}
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Statistics Card (for Siswa) */}
        {currentUser?.role === "siswa" && (
          <div className="mt-6 bg-white rounded-2xl shadow-xl p-8">
            <h2 className="text-xl font-bold text-gray-900 mb-6">
              My Statistics
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
              <div className="text-center p-6 bg-blue-50 rounded-xl">
                <p className="text-3xl font-bold text-blue-600">0</p>
                <p className="text-gray-600 mt-2">Konseling Aktif</p>
              </div>
              <div className="text-center p-6 bg-green-50 rounded-xl">
                <p className="text-3xl font-bold text-green-600">0</p>
                <p className="text-gray-600 mt-2">Konseling Selesai</p>
              </div>
              <div className="text-center p-6 bg-purple-50 rounded-xl">
                <p className="text-3xl font-bold text-purple-600">0</p>
                <p className="text-gray-600 mt-2">Total Konseling</p>
              </div>
            </div>
          </div>
        )}

        {/* Statistics Card (for Guru) */}
        {currentUser?.role === "guru" && (
          <div className="mt-6 bg-white rounded-2xl shadow-xl p-8">
            <h2 className="text-xl font-bold text-gray-900 mb-6">
              My Statistics
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-4 gap-6">
              <div className="text-center p-6 bg-yellow-50 rounded-xl">
                <p className="text-3xl font-bold text-yellow-600">0</p>
                <p className="text-gray-600 mt-2">Menunggu</p>
              </div>
              <div className="text-center p-6 bg-blue-50 rounded-xl">
                <p className="text-3xl font-bold text-blue-600">0</p>
                <p className="text-gray-600 mt-2">Jadwal Aktif</p>
              </div>
              <div className="text-center p-6 bg-green-50 rounded-xl">
                <p className="text-3xl font-bold text-green-600">0</p>
                <p className="text-gray-600 mt-2">Selesai</p>
              </div>
              <div className="text-center p-6 bg-purple-50 rounded-xl">
                <p className="text-3xl font-bold text-purple-600">0</p>
                <p className="text-gray-600 mt-2">Total Siswa</p>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
