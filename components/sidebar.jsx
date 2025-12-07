"use client";

import { useSession, signOut } from "next-auth/react";
import Link from "next/link";

export default function Sidebar() {
  const { data: session } = useSession();

  return (
    <aside className="w-64 bg-purple-800 text-white min-h-screen p-6">
      <div className="mb-8">
        <h2 className="text-xl font-bold">STARBHAN</h2>
        <p className="text-sm text-purple-200">{session?.user?.name}</p>
        <p className="text-xs text-purple-300">{session?.user?.role}</p>
      </div>

      <nav className="space-y-2">
        <Link href="/" className="block px-4 py-2 rounded hover:bg-purple-700">
          Dashboard
        </Link>
        <Link
          href="/profile"
          className="block px-4 py-2 rounded hover:bg-purple-700"
        >
          Profile
        </Link>
      </nav>

      <button
        onClick={() => signOut({ callbackUrl: "/login" })}
        className="w-full mt-8 px-4 py-2 bg-red-500 hover:bg-red-600 rounded-lg transition"
      >
        Logout
      </button>
    </aside>
  );
}
