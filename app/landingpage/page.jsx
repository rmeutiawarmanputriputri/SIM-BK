"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { useSession, signOut } from "next-auth/react";
import { Users, Bell, FileText, MessageCircle } from "lucide-react";
import Image from "next/image";

export default function LandingPage() {
  const router = useRouter();
  const { data: session, status } = useSession();
  const [isLoggingOut, setIsLoggingOut] = useState(false);

  // Handle Logout
  const handleLogout = async () => {
    setIsLoggingOut(true);
    try {
      await signOut({
        redirect: false,
      });
      window.location.href = "/login";
    } catch (error) {
      console.error("Error logout:", error);
      setIsLoggingOut(false);
    }
  };

  // Handle Get Started - Redirect berdasarkan role
  const handleGetStarted = () => {
    if (session) {
      if (session.user?.role === "admin") {
        router.push("/dashboard/admin");
      } else if (session.user?.role === "guru") {
        router.push("/dashboard/guru");
      } else if (session.user?.role === "siswa") {
        router.push("/dashboard/siswa");
      }
    } else {
      router.push("/login");
    }
  };

  const handleRegister = () => {
    router.push("/register");
  };

  // Loading state
  if (status === "loading") {
    return (
      <div className="min-h-screen bg-white flex items-center justify-center">
        <div className="text-center">
          <div className="w-16 h-16 border-4 border-blue-500 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-xl text-gray-600">Memuat...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-white">
      {/* Navbar */}
      <nav className="fixed top-0 w-full bg-white shadow-sm z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            {/* Logo */}
            <div
              className="flex items-center space-x-2 cursor-pointer"
              onClick={() => router.push("/")}
            >
              <div className="w-8 h-8 bg-white rounded-full flex items-center justify-center">
                <Image
                  src="/images/LogoTB.png"
                  alt="Logo"
                  width={32}
                  height={32}
                  className="object-cover w-full h-full"
                />
              </div>
              <div>
                <div className="text-blue-600 font-bold">
                  STARBHAk Counseling
                </div>
                <div className="text-xs text-gray-500">
                  SMK Taruna Bhakti Counseling
                </div>
              </div>
            </div>

            {/* Menu Desktop */}
            <div className="hidden md:flex items-center space-x-6">
              <a href="#beranda" className="text-blue-600 font-medium">
                Beranda
              </a>
              <a
                href="#layanan"
                className="text-gray-600 hover:text-blue-600 transition"
              >
                Layanan
              </a>
              <a
                href="#tentang"
                className="text-gray-600 hover:text-blue-600 transition"
              >
                Tentang Kami
              </a>

              {/* Jika sudah login, tampilkan nama & logout */}
              {session ? (
                <div className="flex items-center space-x-4">
                  <div className="text-sm">
                    <span className="text-gray-600">Hi, </span>
                    <span className="font-semibold text-gray-800">
                      {session.user?.name}
                    </span>
                    <span className="ml-2 px-2 py-1 text-xs font-medium rounded-full bg-blue-100 text-blue-600">
                      {session.user?.role === "admin" && "Admin"}
                      {session.user?.role === "guru" && "Guru BK"}
                      {session.user?.role === "siswa" && "Siswa"}
                    </span>
                  </div>
                  <button
                    onClick={handleLogout}
                    disabled={isLoggingOut}
                    className="bg-red-600 text-white px-6 py-2 rounded-md hover:bg-red-700 transition disabled:bg-red-300 disabled:cursor-not-allowed"
                  >
                    {isLoggingOut ? "Logout..." : "Logout"}
                  </button>
                </div>
              ) : (
                <button
                  onClick={() => router.push("/login")}
                  className="bg-blue-600 text-white px-6 py-2 rounded-md hover:bg-blue-700 transition"
                >
                  Masuk
                </button>
              )}
            </div>
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <div id="beranda" className="relative h-screen mt-16">
        <div
          className="absolute inset-0 bg-cover bg-center"
          style={{
            backgroundImage:
              'linear-gradient(rgba(0,0,0,0.4), rgba(0,0,0,0.4)), url("https://smktarunabhakti.sch.id/wp-content/uploads/2021/11/photo_2021-11-27_09-18-34.jpg")',
          }}
        >
          <div className="flex items-center justify-center h-full">
            <div className="text-center text-white px-4">
              <h1 className="text-5xl font-bold mb-4">
                Selamat Datang Di Konseling
                <br />
                Solusi Permasalahan Psikologis
              </h1>
              <p className="text-xl mb-8">We Are Your Problem's Solution</p>

              {/* Tombol berubah berdasarkan status login */}
              {session ? (
                <div className="space-y-4">
                  <button
                    onClick={handleGetStarted}
                    className="bg-blue-600 text-white px-10 py-4 rounded-md text-lg hover:bg-blue-700 transition shadow-lg"
                  >
                    {session.user?.role === "admin" && "Kelola Sistem BK"}
                    {session.user?.role === "guru" && "Kelola Konseling"}
                    {session.user?.role === "siswa" && "Ajukan Konseling"}
                  </button>
                  <div className="mt-4 inline-block bg-green-500 bg-opacity-90 rounded-lg px-6 py-3">
                    <p className="text-white text-sm font-medium">
                      ✓ Anda login sebagai{" "}
                      {session.user?.role === "admin" && "Administrator"}
                      {session.user?.role === "guru" && "Guru BK"}
                      {session.user?.role === "siswa" && "Siswa"}
                    </p>
                  </div>
                </div>
              ) : (
                <div className="flex flex-col sm:flex-row gap-4 justify-center">
                  <button
                    onClick={handleGetStarted}
                    className="bg-blue-600 text-white px-10 py-4 rounded-md text-lg hover:bg-blue-700 transition shadow-lg"
                  >
                    Masuk
                  </button>
                  <button
                    onClick={handleRegister}
                    className="bg-white text-blue-600 px-10 py-4 rounded-md text-lg hover:bg-gray-100 transition shadow-lg"
                  >
                    Daftar Sekarang
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Tentang BK Section */}
      <div
        id="tentang"
        className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20"
      >
        <div className="grid md:grid-cols-2 gap-12 items-center">
          <div>
            <img
              src="https://smktarunabhakti.sch.id/wp-content/uploads/2023/08/DSC03123-scaled.jpg"
              alt="Konseling Illustration"
              className="rounded-lg w-full shadow-lg"
            />
          </div>
          <div>
            <h2 className="text-4xl font-bold mb-6 text-gray-800">
              Tentang BK
            </h2>
            <p className="text-gray-700 leading-relaxed text-lg mb-4">
              Layanan Bimbingan Konseling (BK) adalah bagian penting dari
              ekosistem yang bertujuan membantu peserta didik dalam mengatasi
              berbagai tantangan dan hambatan, serta berkembang secara optimal
              baik dalam aspek akademik, pribadi, sosial, maupun karier.
            </p>
            <p className="text-gray-600 leading-relaxed">
              Sistem ini memudahkan siswa untuk mengajukan konseling secara
              online, dan memudahkan guru BK dalam mengelola pengajuan serta
              membuat laporan konseling.
            </p>
          </div>
        </div>
      </div>

      {/* Fitur Unggulan */}
      <div className="bg-gray-50 py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <h2 className="text-4xl font-bold text-center mb-4 text-gray-800">
            Fitur Unggulan
          </h2>
          <p className="text-center text-gray-600 mb-12 max-w-2xl mx-auto">
            Platform digital untuk memudahkan proses konseling di sekolah
          </p>
          <div className="grid md:grid-cols-3 gap-8">
            <div className="bg-white p-8 rounded-xl shadow-sm hover:shadow-xl transition">
              <div className="w-16 h-16 bg-blue-100 rounded-lg flex items-center justify-center mx-auto mb-4">
                <FileText className="w-8 h-8 text-blue-600" />
              </div>
              <h3 className="text-black text-xl font-bold mb-3 text-center">
                Pengajuan Online
              </h3>
              <p className="text-gray-600 text-center">
                Siswa dapat mengajukan konseling kapan saja dengan kategori
                permasalahan yang jelas
              </p>
            </div>
            <div className="bg-white p-8 rounded-xl shadow-sm hover:shadow-xl transition">
              <div className="w-16 h-16 bg-green-100 rounded-lg flex items-center justify-center mx-auto mb-4">
                <Bell className="w-8 h-8 text-green-600" />
              </div>
              <h3 className="text-black text-xl font-bold mb-3 text-center">
                Notifikasi Real-time
              </h3>
              <p className="text-gray-600 text-center">
                Dapatkan notifikasi saat pengajuan diterima, ditolak, atau
                selesai
              </p>
            </div>
            <div className="bg-white p-8 rounded-xl shadow-sm hover:shadow-xl transition">
              <div className="w-16 h-16 bg-purple-100 rounded-lg flex items-center justify-center mx-auto mb-4">
                <Users className="w-8 h-8 text-purple-600" />
              </div>
              <h3 className="text-black text-xl font-bold mb-3 text-center">
                Laporan Digital
              </h3>
              <p className="text-gray-600 text-center">
                Guru BK dapat membuat laporan konseling dengan ringkasan dan
                rekomendasi
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Konselor Terpercaya */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20">
        <h2 className="text-4xl font-bold text-center mb-4 text-gray-800">
          Konselor Terpercaya
        </h2>
        <p className="text-center text-gray-600 mb-12">
          Guru BK profesional siap membantu Anda
        </p>
        <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-8">
          {[
            {
              name: "Heni Siswati S.Psi",
              title: "Guru BK",
              image: "/images/heni.png",
            },
            {
              name: "Nadya Afriliani Ariesta S.Pd",
              title: "Guru BK",
              image: "/images/nadya.jpeg",
            },
            {
              name: "Kasandra Fitriani N S.Pd",
              title: "School Counselor",
              image: "/images/kasandra.png",
            },
            {
              name: "Ika Rafika S.Pd",
              title: "Guru BK",
              image: "/images/rafika.png",
            },
          ].map((konselor, i) => (
            <div key={i} className="text-center group">
              <div className="mb-4 rounded-xl overflow-hidden shadow-md">
                <Image
                  src={konselor.image}
                  alt={konselor.name}
                  width={400}
                  height={400}
                  className="w-full h-64 object-cover group-hover:scale-105 transition duration-300"
                />
              </div>
              <h3 className="font-bold text-lg text-gray-800">
                {konselor.name}
              </h3>
              <p className="text-gray-600">{konselor.title}</p>
            </div>
          ))}
        </div>
      </div>

      {/* Layanan/Kategori Konseling Section */}
      <div id="layanan" className="bg-gray-50 py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <h2 className="text-4xl font-bold text-center mb-4 text-gray-800">
            Layanan
          </h2>
          <p className="text-center text-gray-600 mb-12 max-w-2xl mx-auto">
            Berbagai jenis layanan konseling untuk membantu perkembangan siswa
          </p>
          <div className="grid md:grid-cols-3 lg:grid-cols-6 gap-6">
            <div className="bg-white p-6 rounded-xl shadow-sm hover:shadow-lg transition">
              <div className="w-12 h-12 bg-green-100 rounded-lg flex items-center justify-center mb-4">
                <Users className="w-6 h-6 text-green-600" />
              </div>
              <h3 className="text-black font-bold mb-2">Pribadi</h3>
              <p className="text-sm text-gray-600">
                Konseling untuk masalah pribadi dan emosional
              </p>
            </div>
            <div className="bg-white p-6 rounded-xl shadow-sm hover:shadow-lg transition">
              <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center mb-4">
                <FileText className="w-6 h-6 text-blue-600" />
              </div>
              <h3 className="text-black font-bold mb-2">Belajar</h3>
              <p className="text-sm text-gray-600">
                Mengatasi kesulitan dalam proses pembelajaran
              </p>
            </div>
            <div className="bg-white p-6 rounded-xl shadow-sm hover:shadow-lg transition">
              <div className="w-12 h-12 bg-purple-100 rounded-lg flex items-center justify-center mb-4">
                <Users className="w-6 h-6 text-purple-600" />
              </div>
              <h3 className="text-black font-bold mb-2">Sosial</h3>
              <p className="text-sm text-gray-600">
                Hubungan pertemanan dan interaksi sosial
              </p>
            </div>
            <div className="bg-white p-6 rounded-xl shadow-sm hover:shadow-lg transition">
              <div className="w-12 h-12 bg-orange-100 rounded-lg flex items-center justify-center mb-4">
                <MessageCircle className="w-6 h-6 text-orange-600" />
              </div>
              <h3 className="text-black font-bold mb-2">Karier</h3>
              <p className="text-sm text-gray-600">
                Perencanaan masa depan dan pilihan karir
              </p>
            </div>
            <div className="bg-white p-6 rounded-xl shadow-sm hover:shadow-lg transition">
              <div className="w-12 h-12 bg-red-100 rounded-lg flex items-center justify-center mb-4">
                <Users className="w-6 h-6 text-red-600" />
              </div>
              <h3 className="text-black font-bold mb-2">Keluarga</h3>
              <p className="text-sm text-gray-600">
                Permasalahan yang berkaitan dengan keluarga
              </p>
            </div>
            <div className="bg-white p-6 rounded-xl shadow-sm hover:shadow-lg transition">
              <div className="w-12 h-12 bg-gray-100 rounded-lg flex items-center justify-center mb-4">
                <MessageCircle className="w-6 h-6 text-gray-600" />
              </div>
              <h3 className="text-black font-bold mb-2">Lainnya</h3>
              <p className="text-sm text-gray-600">
                Permasalahan lain yang membutuhkan konseling
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Footer */}
      <footer className="bg-gray-800 text-white py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid md:grid-cols-4 gap-8">
            <div>
              <div className="flex items-center space-x-2 mb-4">
                <div className="w-8 h-8 flex items-center justify-center">
                  <Image
                    src="/images/logotb.png"
                    alt="Logo"
                    width={32}
                    height={32}
                    className="object-cover w-full h-full"
                  />
                </div>
                <span className="font-bold">SMK TARUNA BHAKTI</span>
              </div>
              <p className="text-sm text-gray-400">
                Jl. Pekapuran, RT.02/RW.06, Curug, Kec. Cimanggis, Kota Depok,
                Jawa Barat 16953
              </p>
            </div>
            <div>
              <h4 className="font-bold mb-4">Kontak</h4>
              <p className="text-sm text-gray-400">082217074015</p>
              <p className="text-sm text-gray-400">Starbhak@GMAIL.COM</p>
            </div>
            <div>
              <h4 className="font-bold mb-4">Kategori Konseling</h4>
              <ul className="space-y-2 text-sm text-gray-400">
                <li>• Pribadi</li>
                <li>• Belajar</li>
                <li>• Sosial</li>
                <li>• Karier</li>
                <li>• Keluarga</li>
              </ul>
            </div>
            <div>
              <h4 className="font-bold mb-4">Sosial Media</h4>
              <ul className="space-y-2 text-sm text-gray-400">
                <li>Instagram</li>
                <li>Facebook</li>
                <li>Twitter</li>
              </ul>
            </div>
          </div>
          <div className="border-t border-gray-700 mt-8 pt-8 text-center text-sm text-gray-400">
            © 2025 STARBHAk Counseling | Designer By R.Meutia warman
          </div>
        </div>
      </footer>
    </div>
  );
}
