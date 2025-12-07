"use client";

import { useEffect } from "react";

export default function PopupNotification({ message, onClose }) {
// Otomatis tutup popup setelah 2 detik
useEffect(() => {
const timer = setTimeout(() => {
    onClose();
}, 2000);

return () => clearTimeout(timer);
}, [onClose]);

return (
<div className="fixed inset-0 flex items-center justify-center z-50 bg-black bg-opacity-50">
    <div className="bg-white rounded-2xl shadow-2xl p-8 max-w-sm mx-4 animate-bounce-in">
    <div className="flex flex-col items-center gap-4">
        {/* Icon Check */}
        <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center">
        <svg
            className="w-8 h-8 text-green-500"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
        >
            <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={2}
            d="M5 13l4 4L19 7"
            />
        </svg>
        </div>

        {/* Pesan */}
        <p className="text-gray-800 font-semibold text-center text-lg">
        {message}
        </p>

        {/* Tombol Close */}
        <button
        onClick={onClose}
        className="mt-2 px-6 py-2 bg-blue-500 text-white rounded-full hover:bg-blue-600 transition-colors"
        >
        OK
        </button>
    </div>
    </div>
</div>
);
}
