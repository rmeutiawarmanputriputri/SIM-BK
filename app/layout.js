import { Inter } from "next/font/google";
import "./globals.css";
import Providers from "./provider";
import { CounselingProvider } from "./context/CounselingContext";

const inter = Inter({ subsets: ["latin"] });

export const metadata = {
  title: "STARBHAN Counseling - Sistem Bimbingan Konseling",
  description: "Sistem Informasi Bimbingan Konseling SMK Taruna Bhakti",
};

export default function RootLayout({ children }) {
  return (
    <html lang="id">
      <body className={inter.className}>
        <Providers>
          <CounselingProvider>{children}</CounselingProvider>
        </Providers>
      </body>
    </html>
  );
}
