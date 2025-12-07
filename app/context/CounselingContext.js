"use client";

import { createContext, useContext, useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { useSession } from "next-auth/react";

const CounselingContext = createContext();

export function CounselingProvider({ children }) {
  const [users, setUsers] = useState([]);
  const [sessions, setSessions] = useState([]);
  const [currentUser, setCurrentUser] = useState(null);
  const router = useRouter();
  const { data: session } = useSession();

  // Set current user dari session NextAuth
  useEffect(() => {
    if (session?.user) {
      setCurrentUser({
        id: session.user.id,
        name: session.user.name,
        email: session.user.email,
        role: session.user.role,
      });
    }
  }, [session]);

  // Load users dari localStorage atau set demo data
  useEffect(() => {
    const loadUsers = () => {
      // Cek apakah ada users di localStorage
      const savedUsers = localStorage.getItem("app_users");
      
      if (savedUsers) {
        // Load dari localStorage
        setUsers(JSON.parse(savedUsers));
      } else {
        // Set demo users (4 guru + admin)
        const demoUsers = [
          {
            id: "admin-1",
            nama: "Admin Starbhak",
            email: "admin@starbhak.com",
            role: "admin",
            nisNip: "-",
            kelas: "-"
          },
          {
            id: "guru-1",
            nama: "Heni Siswati S.Psi",
            email: "heni@starbhak.com",
            role: "guru",
            nisNip: "198501012010012001",
            kelas: "-"
          },
          {
            id: "guru-2",
            nama: "Kasandra Fitriani N S.Pd",
            email: "caca@starbhak.com",
            role: "guru",
            nisNip: "198602022011012002",
            kelas: "-"
          },
          {
            id: "guru-3",
            nama: "Ika Rafika S.Pd",
            email: "ika@starbhak.com",
            role: "guru",
            nisNip: "198703032012012003",
            kelas: "-"
          },
          {
            id: "guru-4",
            nama: "Nadya Afriliani Ariesta",
            email: "nadya@starbhak.com",
            role: "guru",
            nisNip: "198804042013012004",
            kelas: "-"
          },
          {
            id: "siswa-1",
            nama: "Meutia Warman",
            email: "meutia@starbhak.com",
            role: "siswa",
            nisNip: "09234567",
            kelas: "XII RPL 1"
          }
        ];
        setUsers(demoUsers);
        localStorage.setItem("app_users", JSON.stringify(demoUsers));
      }
    };

    loadUsers();
  }, []);

  // Save users ke localStorage saat berubah
  useEffect(() => {
    if (users.length > 0) {
      localStorage.setItem("app_users", JSON.stringify(users));
    }
  }, [users]);

  const addUser = (user) => {
    setUsers([...users, { ...user, id: Date.now().toString() }]);
  };

  const updateUser = (id, updatedData) => {
    setUsers(users.map((u) => (u.id === id ? { ...u, ...updatedData } : u)));
  };

  const deleteUser = (id) => {
    setUsers(users.filter((u) => u.id !== id));
  };

  const addSession = (session) => {
    setSessions([...sessions, { ...session, id: Date.now().toString() }]);
  };

  const updateSessionStatus = (id, status) => {
    setSessions(sessions.map((s) => (s.id === id ? { ...s, status } : s)));
  };

  const getStats = () => {
    const totalUsers = users.length;
    const teachers = users.filter((u) => u.role === "guru").length;
    const students = users.filter((u) => u.role === "siswa").length;
    const totalSessions = sessions.length;
    const pendingSessions = sessions.filter((s) => s.status === "pending").length;
    const approvedSessions = sessions.filter((s) => s.status === "approved").length;
    const completedSessions = sessions.filter((s) => s.status === "completed").length;

    return {
      totalUsers,
      teachers,      // Untuk dashboard admin
      students,      // Untuk dashboard admin
      totalGuru: teachers,
      totalSiswa: students,
      totalSessions,
      pendingSessions,
      approvedSessions,
      completedSessions,
    };
  };

  const logout = () => {
    // Redirect ke halaman logout NextAuth
    router.push("/api/auth/signout");
  };

  return (
    <CounselingContext.Provider
      value={{
        users,
        sessions,
        currentUser,
        addUser,
        updateUser,
        deleteUser,
        addSession,
        updateSessionStatus,
        getStats,
        logout,
      }}
    >
      {children}
    </CounselingContext.Provider>
  );
}

export function useCounseling() {
  const context = useContext(CounselingContext);
  if (!context) {
    throw new Error("useCounseling must be used within CounselingProvider");
  }
  return context;
}
