"use client";

import { useState, useEffect, useRef } from "react";
import { User, Mail, LogOut, Settings, X } from "lucide-react";
import { useRouter } from "next/navigation";

export default function ProfileDropdown({ currentUser, onLogout }) {
  const [isOpen, setIsOpen] = useState(false);
  const router = useRouter();
  const dropdownRef = useRef(null);

  // Close dropdown when clicking outside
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

  const getInitials = (name) => {
    if (!name) return "U";
    return name
      .split(" ")
      .map((n) => n[0])
      .join("")
      .toUpperCase()
      .slice(0, 2);
  };

  const getRoleBadgeColor = (role) => {
    switch (role) {
      case "admin":
        return "bg-red-100 text-red-700";
      case "guru":
        return "bg-green-100 text-green-700";
      case "siswa":
        return "bg-blue-100 text-blue-700";
      default:
        return "bg-gray-100 text-gray-700";
    }
  };

  const handleLogout = () => {
    setIsOpen(false);
    if (onLogout) {
      onLogout();
    } else {
      router.push("/api/auth/signout");
    }
  };

  return (
    <div className="relative" ref={dropdownRef}>
      {/* Profile Button */}
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="flex items-center gap-2 p-2 rounded-full hover:bg-gray-100 transition-colors"
      >
        <div className="w-10 h-10 rounded-full bg-gradient-to-br from-purple-600 to-blue-600 flex items-center justify-center text-white font-bold text-sm shadow-lg">
          {getInitials(currentUser?.name)}
        </div>
      </button>

      {/* Dropdown Panel */}
      {isOpen && (
        <>
          {/* Backdrop */}
          <div
            className="fixed inset-0 z-40"
            onClick={() => setIsOpen(false)}
          ></div>

          {/* Dropdown Content */}
          <div className="absolute right-0 mt-2 w-80 bg-white rounded-xl shadow-2xl z-50 border border-gray-200 overflow-hidden">
            {/* Header with gradient */}
            <div className="h-20 bg-gradient-to-r from-purple-600 via-pink-500 to-blue-500"></div>

            {/* Profile Info */}
            <div className="px-6 pb-6 -mt-8">
              {/* Avatar */}
              <div className="flex items-end gap-4">
                <div className="w-16 h-16 rounded-full bg-white p-1 shadow-lg">
                  <div className="w-full h-full rounded-full bg-gradient-to-br from-purple-600 to-blue-600 flex items-center justify-center text-white font-bold text-xl">
                    {getInitials(currentUser?.name)}
                  </div>
                </div>
                <div className="flex-1 mb-2">
                  <span
                    className={`px-3 py-1 rounded-full text-xs font-semibold ${getRoleBadgeColor(
                      currentUser?.role
                    )}`}
                  >
                    {currentUser?.role?.toUpperCase()}
                  </span>
                </div>
              </div>

              {/* User Details */}
              <div className="mt-4">
                <h3 className="text-lg font-bold text-gray-900">
                  {currentUser?.name || "User"}
                </h3>
                <p className="text-sm text-gray-600 mt-1 flex items-center gap-2">
                  <Mail size={14} />
                  {currentUser?.email}
                </p>
              </div>

              {/* Role Specific Info */}
              <div className="mt-4 pt-4 border-t border-gray-200">
                {currentUser?.role === "siswa" && (
                  <div className="space-y-2 text-sm">
                    <div className="flex justify-between">
                      <span className="text-gray-600">NIS:</span>
                      <span className="font-semibold text-gray-900">
                        {currentUser?.nis || "-"}
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-600">Kelas:</span>
                      <span className="font-semibold text-gray-900">
                        {currentUser?.kelas || "-"}
                      </span>
                    </div>
                    {currentUser?.jurusan && (
                      <div className="flex justify-between">
                        <span className="text-gray-600">Jurusan:</span>
                        <span className="font-semibold text-gray-900">
                          {currentUser.jurusan}
                        </span>
                      </div>
                    )}
                  </div>
                )}

                {currentUser?.role === "guru" && (
                  <div className="space-y-2 text-sm">
                    <div className="flex justify-between">
                      <span className="text-gray-600">NIP:</span>
                      <span className="font-semibold text-gray-900">
                        {currentUser?.nip || "-"}
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-600">Jabatan:</span>
                      <span className="font-semibold text-gray-900">
                        Guru BK
                      </span>
                    </div>
                  </div>
                )}

                {currentUser?.role === "admin" && (
                  <div className="text-sm">
                    <div className="flex justify-between">
                      <span className="text-gray-600">Role:</span>
                      <span className="font-semibold text-gray-900">
                        Administrator
                      </span>
                    </div>
                  </div>
                )}
              </div>

              {/* Action Buttons */}
              <div className="mt-4 pt-4 border-t border-gray-200 space-y-2">
                {/* Settings Button (Optional) */}
                <button
                  onClick={() => {
                    setIsOpen(false);
                    router.push("/profile");
                  }}
                  className="w-full flex items-center gap-3 px-4 py-2.5 text-sm font-medium text-gray-700 hover:bg-gray-100 rounded-lg transition-colors"
                >
                  <Settings size={18} />
                  <span>Edit Profile</span>
                </button>

                {/* Logout Button */}
                <button
                  onClick={handleLogout}
                  className="w-full flex items-center gap-3 px-4 py-2.5 text-sm font-medium text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                >
                  <LogOut size={18} />
                  <span>Logout</span>
                </button>
              </div>
            </div>
          </div>
        </>
      )}
    </div>
  );
}
