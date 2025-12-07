import NextAuth from "next-auth";
import CredentialsProvider from "next-auth/providers/credentials";
import bcrypt from "bcryptjs";
import pool from "/lib/database";

export const authOptions = {
  providers: [
    CredentialsProvider({
      name: "Credentials",
      credentials: {
        email: { label: "Email", type: "email" },
        password: { label: "Password", type: "password" },
      },
      async authorize(credentials) {
        try {
          const [rows] = await pool.query(
            "SELECT * FROM users WHERE email = ?",
            [credentials.email]
          );

          if (rows.length === 0) {
            throw new Error("Email tidak ditemukan");
          }

          const user = rows[0];

          // Verifikasi password
          const isPasswordValid = await bcrypt.compare(
            credentials.password,
            user.password
          );

          if (!isPasswordValid) {
            throw new Error("Password salah");
          }

          // Jika user adalah siswa, ambil data profile
          let siswaProfile = null;
          if (user.role === "siswa") {
            const [profileRows] = await pool.query(
              "SELECT * FROM siswa_profiles WHERE user_id = ?",
              [user.id]
            );
            if (profileRows.length > 0) {
              siswaProfile = profileRows[0];
            }
          }

          // Return user data
          return {
            id: user.id,
            email: user.email,
            name: user.name,
            role: user.role,
            // Tambahan untuk siswa
            nis: siswaProfile?.nis || null,
            kelas: siswaProfile?.kelas || null,
            jurusan: siswaProfile?.jurusan || null,
          };
        } catch (error) {
          console.error("Auth error:", error);
          throw new Error(error.message || "Login gagal");
        }
      },
    }),
  ],
  callbacks: {
    async jwt({ token, user }) {
      if (user) {
        token.id = user.id;
        token.role = user.role;
        token.nis = user.nis;
        token.kelas = user.kelas;
        token.jurusan = user.jurusan;
      }
      return token;
    },
    async session({ session, token }) {
      if (token) {
        session.user.id = token.id;
        session.user.role = token.role;
        session.user.nis = token.nis;
        session.user.kelas = token.kelas;
        session.user.jurusan = token.jurusan;
      }
      return session;
    },
  },
  pages: {
    signIn: "/login",
  },
  session: {
    strategy: "jwt",
  },
  secret: process.env.NEXTAUTH_SECRET,
};

const handler = NextAuth(authOptions);

export { handler as GET, handler as POST };
