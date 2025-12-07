-- ============================================
-- Database Setup untuk SIM BK Starbhak
-- ============================================

-- Buat database
CREATE DATABASE IF NOT EXISTS sim_bk;
USE sim_bk;

-- ============================================
-- Tabel: users
-- ============================================
CREATE TABLE IF NOT EXISTS users (
  id VARCHAR(36) PRIMARY KEY,
  name VARCHAR(255) NOT NULL,
  email VARCHAR(255) UNIQUE NOT NULL,
  password VARCHAR(255) NOT NULL,
  role ENUM('admin', 'guru', 'siswa') NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- ============================================
-- Tabel: siswa_profiles
-- ============================================
CREATE TABLE IF NOT EXISTS siswa_profiles (
  id INT AUTO_INCREMENT PRIMARY KEY,
  user_id VARCHAR(36) NOT NULL,
  nis VARCHAR(50) NOT NULL UNIQUE,
  kelas VARCHAR(10) NOT NULL,
  jurusan VARCHAR(50),
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- ============================================
-- Tabel: guru_profiles (opsional untuk data guru)
-- ============================================
CREATE TABLE IF NOT EXISTS guru_profiles (
  id INT AUTO_INCREMENT PRIMARY KEY,
  user_id VARCHAR(36) NOT NULL,
  nip VARCHAR(50),
  mata_pelajaran VARCHAR(100),
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- ============================================
-- Tabel: konseling_sessions (untuk track konseling)
-- ============================================
CREATE TABLE IF NOT EXISTS konseling_sessions (
  id INT AUTO_INCREMENT PRIMARY KEY,
  siswa_id VARCHAR(36) NOT NULL,
  guru_id VARCHAR(36) NOT NULL,
  tanggal DATE NOT NULL,
  waktu TIME NOT NULL,
  status ENUM('pending', 'approved', 'rejected', 'completed') DEFAULT 'pending',
  catatan TEXT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (siswa_id) REFERENCES users(id) ON DELETE CASCADE,
  FOREIGN KEY (guru_id) REFERENCES users(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- ============================================
-- Index untuk performa
-- ============================================
CREATE INDEX idx_users_email ON users(email);
CREATE INDEX idx_users_role ON users(role);
CREATE INDEX idx_siswa_nis ON siswa_profiles(nis);
CREATE INDEX idx_konseling_siswa ON konseling_sessions(siswa_id);
CREATE INDEX idx_konseling_guru ON konseling_sessions(guru_id);
CREATE INDEX idx_konseling_status ON konseling_sessions(status);

-- ============================================
-- Selesai! 
-- Sekarang jalankan: node generate-demo-users.js
-- ============================================

SELECT 'Database setup complete! Now run: node generate-demo-users.js' AS message;
