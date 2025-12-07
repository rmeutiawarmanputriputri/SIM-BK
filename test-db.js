// test-db.js
import pool from "./lib/database.js";

async function test() {
  try {
    const [rows] = await pool.query("SELECT 1+1 AS result");
    console.log("DB connected! Result:", rows);
    
    // Test users table
    const [users] = await pool.query("SELECT COUNT(*) as count FROM users");
    console.log("Users count:", users);
    
    process.exit(0);
  } catch (err) {
    console.error("DB connection failed:", err.message);
    process.exit(1);
  }
}

test();
