import React, { useState, useEffect } from 'react';
import { userService, integrationService } from '../services/api';
import { 
  Users, 
  UserPlus, 
  Search, 
  ShieldCheck, 
  Edit3, 
  Trash2, 
  X, 
  Check, 
  Building,
  Mail,
  Phone,
  Hash,
  Globe,
  RefreshCw,
  CheckCircle2,
  ChevronLeft,
  ChevronRight
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export default function UserManagementPage() {
  const { user: currentUser } = useAuth();
  const [users, setUsers] = useState([]);
  const [search, setSearch] = useState('');
  const [roleFilter, setRoleFilter] = useState('all');
  const [unitFilter, setUnitFilter] = useState('all');
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(15);
  const [loading, setLoading] = useState(true);
  const [syncingWeb, setSyncingWeb] = useState(false);
  const [syncWebMsg, setSyncWebMsg] = useState(null);

  // Modal State
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingUser, setEditingUser] = useState(null);
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
    role: 'prodi_leader',
    unit: 'S1 Teknik Informatika',
    nip_nidn: '',
    phone: '',
    status: 'aktif',
  });

  const isAdmin = currentUser?.role === 'admin';

  const loadUsers = async () => {
    if (!isAdmin) return;
    setLoading(true);
    try {
      const res = await userService.getAll();
      if (res.success) {
        setUsers(res.data);
      }
    } catch (err) {
      console.error('Error fetching users:', err);
      if (err?.response?.status === 401 || err?.response?.status === 403) {
        setSyncWebMsg({
          type: 'error',
          text: 'Sesi login lama belum memiliki token API server. Silakan Logout lalu Login kembali sebagai Admin.',
        });
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadUsers();
  }, []);

  const handleSyncLecturers = async () => {
    setSyncingWeb(true);
    setSyncWebMsg(null);
    try {
      const res = await integrationService.syncLecturersFromWebsite();
      if (res.success) {
        setSyncWebMsg({
          type: 'success',
          text: `Berhasil menarik ${res.data.total_synced} data dosen asli FKI langsung dari situs resmi fki.ums.ac.id/dosen!`,
        });
        await loadUsers();
      }
    } catch (err) {
      setSyncWebMsg({
        type: 'error',
        text: 'Gagal menarik data dosen dari fki.ums.ac.id. Periksa koneksi internet.',
      });
    } finally {
      setSyncingWeb(false);
    }
  };

  const handleOpenAddModal = () => {
    setEditingUser(null);
    setFormData({
      name: '',
      email: '',
      password: '',
      role: 'prodi_leader',
      unit: 'S1 Teknik Informatika',
      nip_nidn: '',
      phone: '',
      status: 'aktif',
    });
    setIsModalOpen(true);
  };

  const handleOpenEditModal = (u) => {
    setEditingUser(u);
    setFormData({
      name: u.name,
      email: u.email,
      password: '', // blank unless changed
      role: u.role,
      unit: u.unit,
      nip_nidn: u.nip_nidn || '',
      phone: u.phone || '',
      status: u.status || 'aktif',
    });
    setIsModalOpen(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (editingUser) {
        await userService.update(editingUser.id, formData);
      } else {
        await userService.create(formData);
      }
      setIsModalOpen(false);
      await loadUsers();
    } catch (err) {
      console.error('Save failed:', err);
      alert('Terjadi kesalahan saat menyimpan data pengguna.');
    }
  };

  const handleDelete = async (id) => {
    if (window.confirm('Apakah Anda yakin ingin menghapus data pengguna ini?')) {
      try {
        await userService.delete(id);
        await loadUsers();
      } catch (err) {
        console.error('Delete failed:', err);
      }
    }
  };

  const filteredUsers = users.filter((u) => {
    const matchesSearch = 
      u.name.toLowerCase().includes(search.toLowerCase()) ||
      u.email.toLowerCase().includes(search.toLowerCase()) ||
      (u.nip_nidn && u.nip_nidn.includes(search));
    const matchesRole = roleFilter === 'all' || u.role === roleFilter;
    const matchesUnit = unitFilter === 'all' || u.unit === unitFilter;
    return matchesSearch && matchesRole && matchesUnit;
  });

  const totalPages = Math.max(1, Math.ceil(filteredUsers.length / pageSize));
  const safeCurrentPage = Math.min(currentPage, totalPages);
  const startIndex = (safeCurrentPage - 1) * pageSize;
  const paginatedUsers = filteredUsers.slice(startIndex, startIndex + pageSize);

  const getRoleBadge = (role) => {
    switch (role) {
      case 'admin':
        return 'bg-red-100 text-red-800 border-red-200';
      case 'fki_leader':
        return 'bg-amber-100 text-amber-800 border-amber-200';
      case 'prodi_leader':
        return 'bg-blue-100 text-blue-800 border-blue-200';
      case 'auditor':
        return 'bg-purple-100 text-purple-800 border-purple-200';
      default:
        return 'bg-slate-100 text-slate-800 border-slate-200';
    }
  };

  const getUnitBadge = (unit) => {
    switch (unit) {
      case 'Fakultas FKI':
      case 'FKI':
        return 'bg-amber-50 text-amber-900 border-amber-200';
      case 'S1 Teknik Informatika':
      case 'Teknik Informatika':
        return 'bg-blue-50 text-blue-900 border-blue-200';
      case 'S1 Ilmu Komunikasi':
      case 'Ilmu Komunikasi':
        return 'bg-emerald-50 text-emerald-900 border-emerald-200';
      case 'S1 Sistem Informasi':
        return 'bg-cyan-50 text-cyan-900 border-cyan-200';
      case 'S1 Kecerdasan Buatan (AI)':
        return 'bg-indigo-50 text-indigo-900 border-indigo-200';
      case 'S2 Magister Informatika':
        return 'bg-violet-50 text-violet-900 border-violet-200';
      case 'S3 Doktor Informatika':
        return 'bg-rose-50 text-rose-900 border-rose-200';
      default:
        return 'bg-slate-100 text-slate-800 border-slate-200';
    }
  };

  const formatRoleLabel = (role) => {
    switch (role) {
      case 'admin': return 'Super Admin FKI';
      case 'fki_leader': return 'Dekanat / GPM FKI';
      case 'prodi_leader': return 'Pimpinan Prodi';
      case 'auditor': return 'Auditor Mutu (AMI)';
      case 'dosen': return 'Dosen Pengampu';
      default: return role;
    }
  };

  if (!isAdmin) {
    return (
      <div className="bg-white rounded-xl border border-red-200 p-8 text-center space-y-2 shadow-2xs">
        <div className="text-sm font-bold text-red-700">Akses Dibatasi</div>
        <p className="text-xs text-slate-600">
          Halaman Manajemen Pengguna hanya dapat diakses oleh Administrator Sistem FKI.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header & Controls */}
      <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-2xs flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <Users className="w-5 h-5 text-[#045cb4]" />
            <h1 className="text-lg font-bold text-[#002b66]">
              Manajemen Pengguna & Hak Akses
            </h1>
          </div>
          <p className="text-xs text-slate-500 mt-1">
            Pengaturan hak akses pimpinan fakultas, program studi di lingkungan FKI UMS, dan auditor mutu.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            onClick={handleSyncLecturers}
            disabled={syncingWeb}
            className="px-3.5 py-2.5 border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 font-semibold rounded-lg text-xs shadow-2xs transition-colors flex items-center justify-center gap-2 cursor-pointer whitespace-nowrap"
            title="Sinkronkan data dosen dari website fki.ums.ac.id"
          >
            <Globe className="w-4 h-4 text-[#045cb4] shrink-0" />
            <span>{syncingWeb ? 'Menyinkronkan...' : 'Sinkronkan Dosen Web FKI'}</span>
          </button>

          <button
            onClick={handleOpenAddModal}
            className="px-4 py-2.5 bg-[#045cb4] hover:bg-[#002b66] text-white font-semibold rounded-lg text-xs shadow-xs transition-colors flex items-center justify-center gap-2 cursor-pointer whitespace-nowrap"
          >
            <UserPlus className="w-4 h-4 text-amber-400 shrink-0" />
            <span>Tambah Pengguna</span>
          </button>
        </div>
      </div>

      {syncWebMsg && (
        <div className={`p-4 rounded-xl text-xs flex items-center justify-between border ${
          syncWebMsg.type === 'success' ? 'bg-emerald-50 text-emerald-800 border-emerald-200' : 'bg-red-50 text-red-800 border-red-200'
        }`}>
          <div className="flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
            <span>{syncWebMsg.text}</span>
          </div>
          <button onClick={() => setSyncWebMsg(null)} className="font-bold hover:underline">Tutup</button>
        </div>
      )}

      {/* Filter and Search Bar */}
      <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-2xs grid grid-cols-1 md:grid-cols-3 gap-3">
        {/* Search */}
        <div className="relative">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
          <input
            type="text"
            placeholder="Cari nama, email, atau NIP/NIDN..."
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setCurrentPage(1);
            }}
            className="w-full pl-9 pr-3 py-2 border border-slate-200 rounded-lg text-xs focus:outline-hidden focus:ring-2 focus:ring-[#045cb4]/30"
          />
        </div>

        {/* Filter Role */}
        <div>
          <select
            value={roleFilter}
            onChange={(e) => {
              setRoleFilter(e.target.value);
              setCurrentPage(1);
            }}
            className="w-full px-3 py-2 border border-slate-200 rounded-lg text-xs focus:outline-hidden focus:ring-2 focus:ring-[#045cb4]/30 bg-white"
          >
            <option value="all">Semua Peran (Role)</option>
            <option value="admin">Super Admin FKI</option>
            <option value="fki_leader">Dekanat / GPM FKI</option>
            <option value="prodi_leader">Pimpinan Prodi (Kaprodi/Sekprodi)</option>
            <option value="auditor">Auditor Mutu Internal</option>
            <option value="dosen">Dosen Pengampu</option>
          </select>
        </div>

        {/* Filter Unit */}
        <div>
          <select
            value={unitFilter}
            onChange={(e) => {
              setUnitFilter(e.target.value);
              setCurrentPage(1);
            }}
            className="w-full px-3 py-2 border border-slate-200 rounded-lg text-xs focus:outline-hidden focus:ring-2 focus:ring-[#045cb4]/30 bg-white"
          >
            <option value="all">Semua Unit / Fakultas / Prodi</option>
            <option value="Fakultas FKI">Fakultas FKI (Dekanat/GPM)</option>
            <option value="S1 Teknik Informatika">S1 Teknik Informatika</option>
            <option value="S1 Ilmu Komunikasi">S1 Ilmu Komunikasi</option>
            <option value="S1 Sistem Informasi">S1 Sistem Informasi</option>
            <option value="S1 Kecerdasan Buatan (AI)">S1 Kecerdasan Buatan (AI)</option>
            <option value="S2 Magister Informatika">S2 Magister Informatika</option>
            <option value="S3 Doktor Informatika">S3 Doktor Informatika</option>
          </select>
        </div>
      </div>

      {/* User Table */}
      <div className="bg-white rounded-xl border border-slate-200 shadow-2xs overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs text-slate-600">
            <thead className="bg-[#002b66] text-white font-semibold">
              <tr>
                <th className="py-3 px-4 whitespace-nowrap">Nama & Identitas</th>
                <th className="py-3 px-4 whitespace-nowrap">Kontak</th>
                <th className="py-3 px-4 whitespace-nowrap">Peran (Role)</th>
                <th className="py-3 px-4 whitespace-nowrap">Unit Kerja</th>
                <th className="py-3 px-4 whitespace-nowrap">Status</th>
                <th className="py-3 px-4 text-center whitespace-nowrap">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {paginatedUsers.length === 0 ? (
                <tr>
                  <td colSpan="6" className="py-8 text-center text-slate-400">
                    Tidak ditemukan data pengguna yang cocok.
                  </td>
                </tr>
              ) : (
                paginatedUsers.map((u) => (
                  <tr key={u.id} className="hover:bg-slate-50 transition-colors">
                    <td className="py-3 px-4">
                      <div className="font-bold text-slate-800 text-sm flex items-center gap-2">
                        <div className="w-8 h-8 rounded-full bg-slate-100 text-[#002b66] font-bold flex items-center justify-center border border-slate-200 shrink-0">
                          {u.name.charAt(0)}
                        </div>
                        <div>
                          <div className="whitespace-nowrap">{u.name}</div>
                          {u.nip_nidn && (
                            <div className="text-[11px] text-slate-400 font-normal whitespace-nowrap">
                              NIP/NIDN: {u.nip_nidn}
                            </div>
                          )}
                        </div>
                      </div>
                    </td>
                    <td className="py-3 px-4 whitespace-nowrap">
                      <div className="text-slate-700">{u.email}</div>
                      {u.phone && <div className="text-[11px] text-slate-400">{u.phone}</div>}
                    </td>
                    <td className="py-3 px-4 whitespace-nowrap">
                      <span className={`inline-block px-2.5 py-1 rounded-full text-[11px] font-semibold border whitespace-nowrap ${getRoleBadge(u.role)}`}>
                        {formatRoleLabel(u.role)}
                      </span>
                    </td>
                    <td className="py-3 px-4 whitespace-nowrap">
                      <span className={`inline-block font-semibold px-2.5 py-0.5 rounded-full border text-[11px] whitespace-nowrap ${getUnitBadge(u.unit)}`}>
                        {u.unit}
                      </span>
                    </td>
                    <td className="py-3 px-4 whitespace-nowrap">
                      <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-semibold whitespace-nowrap ${
                        u.status === 'aktif' ? 'bg-emerald-100 text-emerald-700' : 'bg-slate-100 text-slate-500'
                      }`}>
                        <span className={`w-1.5 h-1.5 rounded-full ${u.status === 'aktif' ? 'bg-emerald-500' : 'bg-slate-400'}`}></span>
                        {u.status.toUpperCase()}
                      </span>
                    </td>
                    <td className="py-3 px-4 text-center whitespace-nowrap">
                      <div className="flex items-center justify-center space-x-1.5 whitespace-nowrap">
                        <button
                          onClick={() => handleOpenEditModal(u)}
                          className="p-1.5 text-blue-600 hover:bg-blue-50 rounded-lg transition-colors cursor-pointer"
                          title="Edit Pengguna"
                        >
                          <Edit3 className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => handleDelete(u.id)}
                          className="p-1.5 text-red-600 hover:bg-red-50 rounded-lg transition-colors cursor-pointer"
                          title="Hapus Pengguna"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination Bar (Matching Panel 1 from Reference) */}
        <div className="bg-slate-50/80 px-4 py-3 border-t border-slate-200 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-slate-600">
          <div className="flex items-center gap-2">
            <span>
              Menampilkan <strong className="text-slate-800">{filteredUsers.length > 0 ? startIndex + 1 : 0}</strong> - <strong className="text-slate-800">{Math.min(startIndex + pageSize, filteredUsers.length)}</strong> dari <strong className="text-slate-800">{filteredUsers.length}</strong> civitas & dosen FKI
            </span>
          </div>

          <div className="flex items-center gap-1.5">
            <button
              onClick={() => setCurrentPage(p => Math.max(1, p - 1))}
              disabled={safeCurrentPage === 1}
              className="p-1.5 rounded-lg border border-slate-200 bg-white hover:bg-slate-100 disabled:opacity-40 disabled:cursor-not-allowed text-slate-700 cursor-pointer transition-colors"
              title="Halaman Sebelumnya"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>

            {Array.from({ length: totalPages }, (_, i) => i + 1).map((pageNum) => {
              if (totalPages > 7) {
                if (pageNum !== 1 && pageNum !== totalPages && Math.abs(pageNum - safeCurrentPage) > 1) {
                  if (pageNum === 2 || pageNum === totalPages - 1) {
                    return <span key={pageNum} className="px-1 text-slate-400">...</span>;
                  }
                  return null;
                }
              }
              return (
                <button
                  key={pageNum}
                  onClick={() => setCurrentPage(pageNum)}
                  className={`w-7 h-7 rounded-lg font-bold text-xs cursor-pointer transition-colors ${
                    safeCurrentPage === pageNum
                      ? 'bg-[#045cb4] text-white shadow-2xs'
                      : 'border border-slate-200 bg-white text-slate-700 hover:bg-slate-100'
                  }`}
                >
                  {pageNum}
                </button>
              );
            })}

            <button
              onClick={() => setCurrentPage(p => Math.min(totalPages, p + 1))}
              disabled={safeCurrentPage === totalPages}
              className="p-1.5 rounded-lg border border-slate-200 bg-white hover:bg-slate-100 disabled:opacity-40 disabled:cursor-not-allowed text-slate-700 cursor-pointer transition-colors"
              title="Halaman Selanjutnya"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>

          <div className="flex items-center gap-2">
            <span className="text-slate-500">Tampilkan:</span>
            <select
              value={pageSize}
              onChange={(e) => {
                setPageSize(Number(e.target.value));
                setCurrentPage(1);
              }}
              className="px-2 py-1 border border-slate-200 rounded-lg bg-white text-xs text-slate-700 focus:outline-hidden focus:ring-1 focus:ring-[#045cb4]"
            >
              <option value={10}>10 data</option>
              <option value={15}>15 data</option>
              <option value={25}>25 data</option>
              <option value={100}>Semua</option>
            </select>
          </div>
        </div>
      </div>

      {/* Add / Edit Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl shadow-2xl max-w-md w-full border border-slate-200 overflow-hidden animate-in fade-in zoom-in-95">
            {/* Modal Header */}
            <div className="bg-[#002b66] text-white p-4 flex items-center justify-between border-b-2 border-amber-400">
              <div className="font-bold text-sm">
                {editingUser ? 'Edit Data Pengguna' : 'Tambah Pengguna Baru FKI & Prodi'}
              </div>
              <button 
                onClick={() => setIsModalOpen(false)}
                className="text-slate-300 hover:text-white p-1"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Modal Form */}
            <form onSubmit={handleSubmit} className="p-5 space-y-4 text-xs">
              <div>
                <label className="block text-slate-700 font-semibold mb-1">Nama Lengkap & Gelar</label>
                <input
                  type="text"
                  required
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  placeholder="Contoh: Dr. Budi Santoso, M.Kom."
                  className="w-full px-3 py-2 border border-slate-200 rounded-lg text-xs focus:ring-2 focus:ring-[#045cb4]/30 focus:outline-hidden"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-slate-700 font-semibold mb-1">Email Resmi</label>
                  <input
                    type="email"
                    required
                    value={formData.email}
                    onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                    placeholder="email@ums.ac.id"
                    className="w-full px-3 py-2 border border-slate-200 rounded-lg text-xs focus:ring-2 focus:ring-[#045cb4]/30 focus:outline-hidden"
                  />
                </div>
                <div>
                  <label className="block text-slate-700 font-semibold mb-1">
                    Password {editingUser && '(Kosongkan jika tdk diubah)'}
                  </label>
                  <input
                    type="password"
                    required={!editingUser}
                    value={formData.password}
                    onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                    placeholder="Minimal 6 karakter"
                    className="w-full px-3 py-2 border border-slate-200 rounded-lg text-xs focus:ring-2 focus:ring-[#045cb4]/30 focus:outline-hidden"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-slate-700 font-semibold mb-1">Peran Utama (Role)</label>
                  <select
                    value={formData.role}
                    onChange={(e) => setFormData({ ...formData, role: e.target.value })}
                    className="w-full px-3 py-2 border border-slate-200 rounded-lg text-xs focus:ring-2 focus:ring-[#045cb4]/30 focus:outline-hidden bg-white"
                  >
                    <option value="admin">Super Admin FKI</option>
                    <option value="fki_leader">Dekanat / GPM FKI</option>
                    <option value="prodi_leader">Pimpinan Prodi (Kaprodi)</option>
                    <option value="auditor">Auditor Mutu Internal (AMI)</option>
                    <option value="dosen">Dosen Pengampu</option>
                  </select>
                </div>
                <div>
                  <label className="block text-slate-700 font-semibold mb-1">Unit Kerja</label>
                  <select
                    value={formData.unit}
                    onChange={(e) => setFormData({ ...formData, unit: e.target.value })}
                    className="w-full px-3 py-2 border border-slate-200 rounded-lg text-xs focus:ring-2 focus:ring-[#045cb4]/30 focus:outline-hidden bg-white"
                  >
                    <option value="Fakultas FKI">Fakultas FKI (Dekanat/GPM)</option>
                    <option value="S1 Teknik Informatika">S1 Teknik Informatika</option>
                    <option value="S1 Ilmu Komunikasi">S1 Ilmu Komunikasi</option>
                    <option value="S1 Sistem Informasi">S1 Sistem Informasi</option>
                    <option value="S1 Kecerdasan Buatan (AI)">S1 Kecerdasan Buatan (AI)</option>
                    <option value="S2 Magister Informatika">S2 Magister Informatika</option>
                    <option value="S3 Doktor Informatika">S3 Doktor Informatika</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-slate-700 font-semibold mb-1">NIP / NIDN (Opsional)</label>
                  <input
                    type="text"
                    value={formData.nip_nidn}
                    onChange={(e) => setFormData({ ...formData, nip_nidn: e.target.value })}
                    placeholder="19870101..."
                    className="w-full px-3 py-2 border border-slate-200 rounded-lg text-xs focus:ring-2 focus:ring-[#045cb4]/30 focus:outline-hidden"
                  />
                </div>
                <div>
                  <label className="block text-slate-700 font-semibold mb-1">No. WhatsApp / HP</label>
                  <input
                    type="text"
                    value={formData.phone}
                    onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                    placeholder="081234..."
                    className="w-full px-3 py-2 border border-slate-200 rounded-lg text-xs focus:ring-2 focus:ring-[#045cb4]/30 focus:outline-hidden"
                  />
                </div>
              </div>

              <div>
                <label className="block text-slate-700 font-semibold mb-1">Status Akun</label>
                <div className="flex gap-4">
                  <label className="flex items-center gap-1.5 cursor-pointer">
                    <input
                      type="radio"
                      name="status"
                      value="aktif"
                      checked={formData.status === 'aktif'}
                      onChange={(e) => setFormData({ ...formData, status: e.target.value })}
                      className="text-[#045cb4]"
                    />
                    <span>Aktif</span>
                  </label>
                  <label className="flex items-center gap-1.5 cursor-pointer">
                    <input
                      type="radio"
                      name="status"
                      value="nonaktif"
                      checked={formData.status === 'nonaktif'}
                      onChange={(e) => setFormData({ ...formData, status: e.target.value })}
                      className="text-[#045cb4]"
                    />
                    <span>Nonaktif</span>
                  </label>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="pt-3 border-t border-slate-100 flex items-center justify-end space-x-2">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="px-4 py-2 border border-slate-200 text-slate-700 font-medium rounded-lg hover:bg-slate-50 transition-colors"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-[#045cb4] hover:bg-[#002b66] text-white font-semibold rounded-lg shadow-xs transition-colors"
                >
                  {editingUser ? 'Perbarui Data' : 'Simpan Pengguna'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
