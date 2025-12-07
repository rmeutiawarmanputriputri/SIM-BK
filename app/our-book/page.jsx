"use client";

import { addToWishlist, addToCollections } from "@/utils/storage";
import { useRouter } from "next/navigation";
import { useState } from "react";
import PopupNotification from "../../components/PopupNotification";
import Link from "next/link";

export default function OurBookPage() {
const router = useRouter();
const [sidebarOpen, setSidebarOpen] = useState(false);
const [showPopup, setShowPopup] = useState(false);
const [popupMessage, setPopupMessage] = useState("");
const [searchQuery, setSearchQuery] = useState("");

// Data semua buku
const allBooks = [
  {
    id: 1,
    title: "Laskar Pelangi",
    author: "Andrea Hirata",
    cover: "/images/novel-laskarpelangi.png",
    category: "Roman",
  },
  {
    id: 2,
    title: "Bumi Manusia",
    author: "Pramoedya Ananta Toer",
    cover: "/images/novel-bumimanusia.png",
    category: "Roman",
  },
  {
    id: 3,
    title: "Harry Potter and The Philosopher's Stone",
    author: "J.K Rowling",
    cover: "/images/harry-potter.png",
    category: "Roman",
  },
  {
    id: 4,
    title: "It Ends With Us",
    author: "Colleen Hoover",
    cover: "/images/it-ends-with-us.jpg",
    category: "Roman",
  },
  {
    id: 5,
    title: "Delta Of Venus",
    author: "Anais Nin",
    cover: "/images/delta-of-venus.jpeg",
    category: "Roman",
  },
  {
    id: 6,
    title: "Sapiens: A Brief History of Humankind",
    author: "Yuval Noah Harari",
    cover: "/images/a-brief-history.jpg",
    category: "Roman",
  },
  {
    id: 7,
    title: "The Thorn Bird",
    author: "Colleen McCullough",
    cover: "/images/the-thorn-birds.jpg",
    category: "Roman",
  },
  {
    id: 8,
    title: "The Wedding Date",
    author: "Jasmine Guillory",
    cover: "/images/the-wedding-date.jpg",
    category: "Roman",
  },
  {
    id: 9,
    title: "Algoritma Pemrograman",
    author: "Rinaldi Munir",
    cover: "/images/algoritma-pemrogaman.png",
    category: "Roman",
  },
  {
    id: 10,
    title: "The Siren",
    author: "Kiera Cass",
    cover: "/images/the-siren.webp",
    category: "Roman",
  },
  {
    id: 11,
    title: "Pengantin Remaja",
    author: "Mari Ternate",
    cover: "/images/pengantin-remaja.jpg",
    category: "Roman",
  },
  {
    id: 12,
    title: "Different",
    author: "Suci Aprilia Ramadhani",
    cover: "/images/different.jpg",
    category: "Roman",
  },
  {
    id: 13,
    title: "Dilan 1990",
    author: "Pidi Baiq",
    cover: "/images/dilan-1990.jpg",
    category: "Roman",
  },
  {
    id: 14,
    title: "Elon Musk: Tesla, SpaceX, and the Quest for a Fantastic Future",
    author: "Ashlee Vance",
    cover: "/images/elon-musk.jpg",
    category: "Roman",
  },
  {
    id: 15,
    title: "Atomic Habits",
    author: "James Clear",
    cover: "/images/atomic-habits.jpeg",
    category: "Roman",
  },
  {
    id: 16,
    title: "A Brief History Of Time",
    author: "Stephen Hawking",
    cover: "/images/a-brief-history.jpg",
    category: "Roman",
  },
];

const handleBookmark = (book) => {
  addToCollections(book);
  setPopupMessage(`"${book.title}" berhasil ditambahkan ke Bookmark!`);
  setShowPopup(true);
};

const handleWishlist = (book) => {
  addToWishlist(book);
  setPopupMessage(`"${book.title}" berhasil ditambahkan ke Wishlist!`);
  setShowPopup(true);
};

const goToTransaction = () => {
  router.push("/transaction");
};

// LOGOUT BERSIH TOTAL (ini yang baru ditambahin!)
const handleLogout = async () => {
  try {
    // 1. Logout dari next-auth
    await fetch("/api/auth/signout", { method: "POST" });

    // 2. Hapus semua cookie
    document.cookie.split(";").forEach((c) => {
      document.cookie = c
        .replace(/^ +/, "")
        .replace(/=.*/, "=;expires=" + new Date().toUTCString() + ";path=/");
    });

    // 3. Hapus localStorage (wishlist, collections, dll)
    localStorage.clear();

    // 4. Redirect ke login + hard refresh
    window.location.href = "/login";
  } catch (error) {
    console.error("Logout error:", error);
    window.location.href = "/login";
  }
};

// Filter books
const filteredBooks = allBooks.filter(
  (book) =>
    book.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
    book.author.toLowerCase().includes(searchQuery.toLowerCase())
);

return (
  <div className="min-h-screen bg-white flex">
    {/* Popup Notification */}
    {showPopup && (
      <PopupNotification
        message={popupMessage}
        onClose={() => setShowPopup(false)}
      />
    )}

    {/* SIDEBAR */}
    <aside
      className={`w-64 bg-white border-r border-gray-200 fixed h-full z-50 transform transition-transform duration-300 ${
        sidebarOpen ? "translate-x-0" : "-translate-x-full"
      } lg:translate-x-0`}
    >
      <div className="flex flex-col h-full">
        {/* HEADER */}
        <header className="px-6 py-6">
          <div className="max-w-7xl mx-auto flex items-center gap-3">
            <div className="w-10 h-10 overflow-hidden">
              <img
                src="/images/Logo Perpus.png"
                alt="Nai's Library Logo"
                className="w-full h-full object-cover"
              />
            </div>
            <span className="text-xl font-bold text-gray-800">
              Nai&apos;s Library
            </span>
          </div>
        </header>

        {/* Navigation */}
        <nav className="flex-1 px-4 py-6 space-y-2">
          <Link
            href="/"
            className="w-full flex items-center gap-3 px-4 py-3 text-gray-700 hover:bg-gray-100 rounded-lg transition-colors"
          >
            <svg
              className="w-5 h-5"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6"
              />
            </svg>
            <span className="font-medium">Landing</span>
          </Link>

          <Link
            href="/wishlist"
            className="w-full flex items-center gap-3 px-4 py-3 text-gray-700 hover:bg-gray-100 rounded-lg transition-colors"
          >
            <svg
              className="w-5 h-5"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z"
              />
            </svg>
            <span className="font-medium">Wishlist</span>
          </Link>

          <Link
            href="/collections"
            className="w-full flex items-center gap-3 px-4 py-3 text-gray-700 hover:bg-gray-100 rounded-lg transition-colors"
          >
            <svg
              className="w-5 h-5"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M5 5a2 2 0 012-2h10a2 2 0 012 2v16l-7-3.5L5 21V5z"
              />
            </svg>
            <span className="font-medium">Collections</span>
          </Link>

          <Link
            href="/profile"
            className="w-full flex items-center gap-3 px-4 py-3 text-gray-700 hover:bg-gray-100 rounded-lg transition-colors"
          >
            <svg
              className="w-5 h-5"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z"
              />
            </svg>
            <span className="font-medium">Profile</span>
          </Link>
        </nav>

        {/* Bottom Actions - LOGOUT SUDAH DIPERBAIKI DI SINI */}
        <div className="p-4 border-t border-gray-200 space-y-3">
          <button className="w-full text-left px-4 py-2 text-sm text-gray-700 hover:bg-gray-100 rounded-lg transition-colors">
            Contact
          </button>
          <button className="w-full text-left px-4 py-2 text-sm text-gray-700 hover:bg-gray-100 rounded-lg transition-colors">
            Settings
          </button>

          {/* TOMBOL LOGOUT YANG BARU & AMAN 100% */}
          <button
            onClick={handleLogout}
            className="w-full flex items-center gap-3 px-4 py-3 text-red-600 hover:bg-red-50 rounded-lg transition-colors font-medium"
          >
            <svg
              className="w-5 h-5"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1"
              />
            </svg>
            Log Out
          </button>
        </div>
      </div>
    </aside>

    {/* MOBILE MENU BUTTON */}
    <button
      onClick={() => setSidebarOpen(!sidebarOpen)}
      className="lg:hidden fixed top-4 left-4 z-50 w-10 h-10 bg-white rounded-lg shadow-lg flex items-center justify-center"
    >
      <svg
        className="w-6 h-6"
        fill="none"
        stroke="currentColor"
        viewBox="0 0 24 24"
      >
        <path
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeWidth={2}
          d="M4 6h16M4 12h16M4 18h16"
        />
      </svg>
    </button>

    {/* OVERLAY */}
    {sidebarOpen && (
      <div
        onClick={() => setSidebarOpen(false)}
        className="lg:hidden fixed inset-0 bg-black bg-opacity-50 z-40"
      ></div>
    )}

    {/* MAIN CONTENT */}
    <div className="flex-1 lg:ml-64">
      <div className="p-6 lg:p-10">
        <h2 className="text-4xl font-bold text-gray-800 text-center mb-8">
          Our Book !
        </h2>

        <div className="max-w-2xl mx-auto mb-10">
          <div className="relative">
            <input
              type="text"
              placeholder="Search a book"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="text-black w-full px-6 py-3 border border-gray-300 rounded-full focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            />
            <button className="absolute right-4 top-1/2 transform -translate-y-1/2">
              <svg
                className="w-5 h-5 text-gray-400"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"
                />
              </svg>
            </button>
          </div>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
          {filteredBooks.map((book) => (
            <div
              key={book.id}
              className="bg-white rounded-xl shadow-md overflow-hidden hover:shadow-xl transition-all cursor-pointer"
              onClick={() => router.push(`/detail-book/${book.id}`)}
            >
              <div className="h-80 bg-gray-100 overflow-hidden relative">
                <img
                  src={book.cover}
                  alt={book.title}
                  className="w-full h-full object-cover hover:scale-105 transition-transform duration-300"
                  onError={(e) => {
                    e.target.src =
                      "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='200' height='300'%3E%3Crect width='200' height='300' fill='%23ddd'/%3E%3Ctext x='50%25' y='50%25' text-anchor='middle' dy='0.3em' fill='%23999' font-family='sans-serif' font-size='16'%3ENo Image%3C/text%3E%3C/svg%3E";
                  }}
                />
              </div>

              <div className="p-4">
                <h4 className="font-bold text-gray-800 text-sm mb-1 line-clamp-2">
                  {book.title}
                </h4>
                <p className="text-xs text-gray-600 mb-1">
                  Pengarang: {book.author}
                </p>
                <p className="text-xs text-gray-500 mb-3">{book.category}</p>

                <div className="flex gap-2">
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      goToTransaction();
                    }}
                    className="flex-1 bg-gray-200 text-gray-700 py-2 px-4 rounded-md text-sm font-medium hover:bg-gray-300 transition-colors"
                  >
                    Borrow
                  </button>
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      handleBookmark(book);
                    }}
                    className="w-10 h-10 bg-gray-200 rounded-md flex items-center justify-center hover:bg-blue-50 transition-colors"
                    title="Bookmark"
                  >
                    <svg
                      className="w-5 h-5 text-gray-700"
                      fill="none"
                      stroke="currentColor"
                      viewBox="0 0 24 24"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                        d="M5 5a2 2 0 012-2h10a2 2 0 012 2v16l-7-3.5L5 21V5z"
                      />
                    </svg>
                  </button>
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      handleWishlist(book);
                    }}
                    className="w-10 h-10 bg-gray-200 rounded-md flex items-center justify-center hover:bg-red-50 transition-colors"
                    title="Wishlist"
                  >
                    <svg
                      className="w-5 h-5 text-red-600"
                      fill="currentColor"
                      viewBox="0 0 24 24"
                    >
                      <path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z" />
                    </svg>
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* FOOTER */}
      <footer className="bg-gray-700 text-white py-12 mt-20">
        <div className="max-w-7xl mx-auto px-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mb-8">
            <div>
              <h3 className="font-bold text-lg mb-4">Alamat</h3>
              <p className="text-sm text-gray-300">
                Jl. Pelabuhan, RT.02/RW.06,
                <br />
                Curug, Kec. Cimanggis, Kota
                <br />
                Depok, Jawa Barat 16953
              </p>
            </div>
            <div>
              <h3 className="font-bold text-lg mb-4">Contact</h3>
              <p className="text-sm text-gray-300">
                0811-9892-324
                <br />
                staribhak_official
                <br />
                staribhak.ppdb
                <br />
                taruna@smktarunabhakti.net
              </p>
            </div>
          </div>
          <div className="border-t border-gray-600 pt-6">
            <p className="text-sm text-gray-300 mb-4 text-center">
              www.smktarunabhakti.sch.id
            </p>
            <div className="text-center mb-4">
              <h4 className="font-semibold text-sm mb-3">Sosial Media</h4>
              <div className="flex gap-3 justify-center">
                {/* Social icons tetap sama */}
              </div>
            </div>
          </div>
        </div>
      </footer>
    </div>
  </div>
);
}
