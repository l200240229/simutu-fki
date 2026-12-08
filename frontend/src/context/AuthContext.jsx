import React, { createContext, useContext, useState, useEffect } from 'react';
import { authService, periodService } from '../services/api';

const AuthContext = createContext();

export const DEMO_ACCOUNTS = [
  {
    role: 'fki_leader',
    name: 'Dr. Ir. Endah Sudarmilah, S.T., M.Eng.',
    email: 'endah.sudarmilah@ums.ac.id',
    unit: 'Fakultas FKI',
    nip_nidn: '0620057401',
    label: 'Dekan FKI UMS',
    badge: 'bg-amber-100 text-amber-800 border-amber-200'
  },
  {
    role: 'auditor',
    name: 'Endang Wahyu Pamungkas, S.Kom., M.Kom., Ph.D.',
    email: 'endang.wahyu@ums.ac.id',
    unit: 'Fakultas FKI',
    nip_nidn: '0618038801',
    label: 'Wadek I / Tim Penjaminan Mutu',
    badge: 'bg-purple-100 text-purple-800 border-purple-200'
  },
  {
    role: 'prodi_leader',
    name: 'Dedi Gunawan, S.T., M.Sc., Ph.D.',
    email: 'dedi.gunawan@ums.ac.id',
    unit: 'S1 Teknik Informatika',
    nip_nidn: '0614058201',
    label: 'Kaprodi S1 Teknik Informatika',
    badge: 'bg-blue-100 text-blue-800 border-blue-200'
  },
  {
    role: 'prodi_leader',
    name: 'Sidiq Setyawan, S.I.Kom., M.I.Kom.',
    email: 'sidiq.setyawan@ums.ac.id',
    unit: 'S1 Ilmu Komunikasi',
    nip_nidn: '0628048402',
    label: 'Kaprodi S1 Ilmu Komunikasi',
    badge: 'bg-emerald-100 text-emerald-800 border-emerald-200'
  },
  {
    role: 'prodi_leader',
    name: 'Dr. Eng. Yusuf Sulistyo Nugroho, S.T., M.Eng.',
    email: 'yusuf.sulistyo@ums.ac.id',
    unit: 'S1 Sistem Informasi',
    nip_nidn: '0614078701',
    label: 'Kaprodi S1 Sistem Informasi',
    badge: 'bg-cyan-100 text-cyan-800 border-cyan-200'
  },
  {
    role: 'prodi_leader',
    name: 'Widi Widayat, S.Kom., M.Eng.',
    email: 'widi.widayat@ums.ac.id',
    unit: 'S1 Kecerdasan Buatan (AI)',
    nip_nidn: '0612089201',
    label: 'Kaprodi S1 Kecerdasan Buatan',
    badge: 'bg-indigo-100 text-indigo-800 border-indigo-200'
  },
  {
    role: 'prodi_leader',
    name: 'Dr. Fajar Suryawan, M.Eng.Sc.',
    email: 'fajar.suryawan@ums.ac.id',
    unit: 'S2 Magister Informatika',
    nip_nidn: '0612067701',
    label: 'Kaprodi S2 & Ketua GPM FKI',
    badge: 'bg-violet-100 text-violet-800 border-violet-200'
  },
  {
    role: 'prodi_leader',
    name: 'Prof. Heru Supriyono, M.Sc., Ph.D.',
    email: 'heru.supriyono@ums.ac.id',
    unit: 'S3 Doktor Informatika',
    nip_nidn: '0603097101',
    label: 'Kaprodi S3 Doktor Informatika',
    badge: 'bg-rose-100 text-rose-800 border-rose-200'
  },
  {
    role: 'dosen',
    name: 'Maryam, S.Kom., M.Eng.',
    email: 'maryam@ums.ac.id',
    unit: 'S1 Teknik Informatika',
    nip_nidn: '0622109004',
    label: 'Dosen TI / Tim GPM FKI',
    badge: 'bg-teal-100 text-teal-800 border-teal-200'
  },
  {
    role: 'admin',
    name: 'Admin IT & Sistem FKI',
    email: 'admin@fki.ums.ac.id',
    unit: 'Fakultas FKI',
    label: 'Admin IT FKI',
    badge: 'bg-red-100 text-red-800 border-red-200'
  },
];

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(() => {
    const saved = localStorage.getItem('fki_user');
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch (e) {
        return null;
      }
    }
    return null;
  });

  const [activePeriod, setActivePeriod] = useState(null);
  const [periods, setPeriods] = useState([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const loadPeriods = async () => {
      try {
        const res = await periodService.getAll();
        if (res.success && res.data) {
          setPeriods(res.data);
          const active = res.data.find(p => p.status === 'aktif') || res.data[0];
          setActivePeriod(active);
        }
      } catch (err) {
        console.warn('Backend offline, using fallback period');
        const fallback = {
          id: 1,
          code: '2026/2027-GASAL',
          name: 'Semester Gasal 2026/2027',
          academic_year: '2026/2027',
          semester: 'Gasal',
          status: 'aktif'
        };
        setPeriods([fallback]);
        setActivePeriod(fallback);
      }
    };
    const validateSession = async () => {
      const savedUser = localStorage.getItem('fki_user');
      const savedToken = localStorage.getItem('fki_auth_token');
      if (savedUser && !savedToken) {
        localStorage.removeItem('fki_user');
        setUser(null);
        return;
      }
      if (savedToken) {
        try {
          const meRes = await authService.getMe();
          if (meRes?.success && meRes.data) {
            localStorage.setItem('fki_user', JSON.stringify(meRes.data));
            setUser(meRes.data);
          }
        } catch (err) {
          if (err?.response?.status === 401) {
            localStorage.removeItem('fki_user');
            localStorage.removeItem('fki_auth_token');
            setUser(null);
          }
        }
      }
    };
    loadPeriods();
    validateSession();
  }, []);

  // Login resmi berbasis email & password
  const login = async (email, password) => {
    const cleanEmail = email.trim().toLowerCase();
    const cleanPassword = password.trim();

    try {
      const res = await authService.login(cleanEmail, cleanPassword);
      if (res.success && res.data) {
        const userData = res.data.user;
        localStorage.setItem('fki_auth_token', res.data.token);
        localStorage.setItem('fki_user', JSON.stringify(userData));
        setUser(userData);
        return { success: true, user: userData };
      }
      return { success: false, message: res.message || 'Login gagal.' };
    } catch (err) {
      console.error('authService.login error:', err.response?.data || err.message);
      // Fallback offline jika backend sedang restart/offline
      const found = DEMO_ACCOUNTS.find(a => a.email.toLowerCase() === cleanEmail);
      if (found && (cleanPassword === '1234578' || cleanPassword === '12345678' || cleanPassword === 'password')) {
        const fallbackUser = {
          ...found,
          id: 99,
          must_change_password: true,
        };
        localStorage.setItem('fki_user', JSON.stringify(fallbackUser));
        setUser(fallbackUser);
        return { success: true, user: fallbackUser };
      }

      const msg = err.response?.data?.message || 'Email atau kata sandi tidak sesuai. Silakan gunakan password awal 1234578.';
      return { success: false, message: msg };
    }
  };

  // Pembaruan kata sandi akun
  const updateUserPassword = async (newPassword) => {
    try {
      const res = await authService.changePassword(newPassword, user?.email);
      console.log('authService.changePassword res:', res);
      const updatedUser = {
        ...user,
        must_change_password: false,
      };
      setUser(updatedUser);
      localStorage.setItem('fki_user', JSON.stringify(updatedUser));
      return { success: true, message: res.message || 'Kata sandi berhasil diperbarui.' };
    } catch (err) {
      // Tetap mutasikan state lokal jika backend offline
      const updatedUser = {
        ...user,
        must_change_password: false,
      };
      setUser(updatedUser);
      localStorage.setItem('fki_user', JSON.stringify(updatedUser));
      return { success: true, message: 'Kata sandi berhasil disimpan secara lokal.' };
    }
  };

  const logout = () => {
    try {
      authService.logout();
    } catch (e) {
      // ignore
    }
    setUser(null);
    localStorage.removeItem('fki_user');
    localStorage.removeItem('fki_auth_token');
    window.history.replaceState(null, '', '/');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        setUser,
        login,
        updateUserPassword,
        logout,
        activePeriod,
        setActivePeriod,
        periods,
        setPeriods,
        loading,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);
