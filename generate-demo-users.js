import bcrypt from 'bcryptjs';
import mysql from 'mysql2/promise';
import { v4 as uuidv4 } from 'uuid';

async function generateDemoUsers() {
  let connection;
  
  try {
    console.log('🔄 Connecting to database...');
    
    connection = await mysql.createConnection({
      host: process.env.DB_HOST || 'localhost',
      user: process.env.DB_USER || 'root',
      password: process.env.DB_PASSWORD || '',
      database: process.env.DB_NAME || 'sim_bk'
    });
    
    console.log('✓ Connected to MySQL!\n');
    
    // Password yang sama untuk semua: password123
    const password = 'password123';
    const hashedPassword = await bcrypt.hash(password, 10);
    
    console.log('🔐 Password hash generated\n');
    
    // Demo users
    const demoUsers = [
      { name: 'Admin Starbhak', email: 'admin@starbhak.com', role: 'admin' },
      { name: 'Heni Guru', email: 'heni@starbhak.com', role: 'guru' },
      { name: 'Caca Guru', email: 'caca@starbhak.com', role: 'guru' },
      { name: 'Nadya Guru', email: 'nadya@starbhak.com', role: 'guru' },
      { name: 'Ika Guru', email: 'ika@starbhak.com', role: 'guru' },
      { name: 'Meutia Siswa', email: 'meutia@starbhak.com', role: 'siswa' },
    ];
    
    console.log('👥 Inserting demo users...\n');
    
    for (const user of demoUsers) {
      try {
        // Cek apakah email sudah ada
        const [existing] = await connection.query(
          'SELECT id FROM users WHERE email = ?',
          [user.email]
        );
        
        if (existing.length > 0) {
          console.log(`⚠️  ${user.email} - Already exists, skipping...`);
          continue;
        }
        
        // Insert user
        const userId = uuidv4();
        await connection.query(
          'INSERT INTO users (id, name, email, password, role) VALUES (?, ?, ?, ?, ?)',
          [userId, user.name, user.email, hashedPassword, user.role]
        );
        
        // Jika siswa, tambahkan profile
        if (user.role === 'siswa') {
          await connection.query(
            'INSERT INTO siswa_profiles (user_id, nis, kelas, jurusan) VALUES (?, ?, ?, ?)',
            [userId, '123456', 'XII', 'RPL']
          );
        }
        
        console.log(`✓ ${user.email} - Created successfully (${user.role})`);
      } catch (err) {
        console.error(`✗ ${user.email} - Failed:`, err.message);
      }
    }
    
    console.log('\n✅ Demo users setup complete!\n');
    console.log('📋 Login credentials (all use password: password123):');
    console.log('   • Admin: admin@starbhak.com');
    console.log('   • Guru: heni@starbhak.com, caca@starbhak.com, nadya@starbhak.com, ika@starbhak.com');
    console.log('   • Siswa: meutia@starbhak.com\n');
    
  } catch (error) {
    console.error('❌ Error:', error.message);
    
    if (error.code === 'ECONNREFUSED') {
      console.log('\n⚠️  MySQL server is not running!');
      console.log('   Please start MySQL server (XAMPP/WAMP) and try again.\n');
    } else if (error.code === 'ER_BAD_DB_ERROR') {
      console.log('\n⚠️  Database "sim_bk" does not exist!');
      console.log('   Please create the database first:\n');
      console.log('   CREATE DATABASE sim_bk;\n');
    }
  } finally {
    if (connection) {
      await connection.end();
    }
    process.exit();
  }
}

generateDemoUsers();
