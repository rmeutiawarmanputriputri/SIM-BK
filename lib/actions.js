// lib/actions.js
import mysql from "mysql2/promise";

// Konfigurasi Database
const dbConfig = {
  host: process.env.DB_HOST || "localhost",
  user: process.env.DB_USER || "root",
  password: process.env.DB_PASSWORD || "",
  database: process.env.DB_NAME || "sim_bk",
};

// Function untuk get user by email (LEGACY - untuk backward compatibility)
export async function getUserByEmail(email) {
  let connection;

  try {
    connection = await mysql.createConnection(dbConfig);

    // Query user dari tabel users
    const [users] = await connection.execute(
      `SELECT u.id, u.name, u.email, u.password, u.role,
              sp.nis, sp.kelas, sp.jurusan,
              gp.nip, gp.jabatan
       FROM users u
       LEFT JOIN siswa_profiles sp ON u.id = sp.user_id
       LEFT JOIN guru_profiles gp ON u.id = gp.user_id
       WHERE u.email = ?`,
      [email]
    );

    await connection.end();

    if (users.length === 0) {
      return null;
    }

    return users[0];
  } catch (error) {
    console.error("Error getting user:", error);
    if (connection) {
      await connection.end();
    }
    return null;
  }
}

// Function untuk get user by ID
export async function getUserById(userId) {
  let connection;

  try {
    connection = await mysql.createConnection(dbConfig);

    const [users] = await connection.execute(
      `SELECT u.id, u.name, u.email, u.role,
              sp.nis, sp.kelas, sp.jurusan,
              gp.nip, gp.jabatan
       FROM users u
       LEFT JOIN siswa_profiles sp ON u.id = sp.user_id
       LEFT JOIN guru_profiles gp ON u.id = gp.user_id
       WHERE u.id = ?`,
      [userId]
    );

    await connection.end();

    if (users.length === 0) {
      return null;
    }

    return users[0];
  } catch (error) {
    console.error("Error getting user by ID:", error);
    if (connection) {
      await connection.end();
    }
    return null;
  }
}

// Function untuk get all guru (untuk dropdown pilih guru di form konseling)
export async function getAllGuru() {
  let connection;

  try {
    connection = await mysql.createConnection(dbConfig);

    const [gurus] = await connection.execute(
      `SELECT u.id, u.name, gp.nip, gp.jabatan
       FROM users u
       INNER JOIN guru_profiles gp ON u.id = gp.user_id
       WHERE u.role = 'guru'
       ORDER BY u.name ASC`
    );

    await connection.end();
    return gurus;
  } catch (error) {
    console.error("Error getting all guru:", error);
    if (connection) {
      await connection.end();
    }
    return [];
  }
}
