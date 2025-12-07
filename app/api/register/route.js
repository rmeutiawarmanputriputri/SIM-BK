import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import pool from "/lib/database";
import { v4 as uuidv4 } from "uuid";

export async function POST(request) {
  try {
    const { name, email, password, nis, kelas, jurusan } = await request.json();

    const role = "siswa"; // fix

    if (!name || !email || !password || !nis || !kelas) {
      return NextResponse.json(
        { error: "Semua field wajib diisi" },
        { status: 400 }
      );
    }

    const [existing] = await pool.query(
      "SELECT id FROM users WHERE email = ?",
      [email]
    );

    if (existing.length > 0) {
      return NextResponse.json(
        { error: "Email sudah terdaftar" },
        { status: 400 }
      );
    }

    const hashed = await bcrypt.hash(password, 10);
    const userId = uuidv4();

    await pool.query(
      "INSERT INTO users (id, name, email, password, role) VALUES (?, ?, ?, ?, ?)",
      [userId, name, email, hashed, role]
    );

    await pool.query(
      "INSERT INTO siswa_profiles (user_id, nis, kelas, jurusan) VALUES (?, ?, ?, ?)",
      [userId, nis, kelas, jurusan || null]
    );

    return NextResponse.json(
      { message: "Registrasi siswa berhasil", userId },
      { status: 201 }
    );
  } catch (error) {
    console.error("Register error:", error);
    return NextResponse.json(
      { error: "Terjadi kesalahan server" },
      { status: 500 }
    );
  }
}
