import React, { useState, useEffect } from 'react';
import { integrationService } from '../services/api';
import { 
  Network, 
  RefreshCw, 
  Plus, 
  CheckCircle2, 
  AlertCircle, 
  Clock, 
  Layers, 
  Key, 
  Link, 
  Database,
  ArrowRight,
  Code2,
  BookOpen,
  Globe,
  Upload
} from 'lucide-react';

export default function ApiIntegrationPage({ setActiveTab }) {
  const [integrations, setIntegrations] = useState([]);
  const [syncingId, setSyncingId] = useState(null);
  const [syncingWeb, setSyncingWeb] = useState(false);
  const [syncMessage, setSyncMessage] = useState(null);
  const [loading, setLoading] = useState(true);

  // Modal / Add form state
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [formData, setFormData] = useState({
    system_key: '',
    system_name: '',
    endpoint_url: '',
    auth_type: 'bearer',
    notes: '',
  });

  const loadIntegrations = async () => {
    setLoading(true);
    try {
      const res = await integrationService.getAll();
      if (res.success) {
        setIntegrations(res.data);
      }
    } catch (err) {
      console.error('Error fetching integrations:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadIntegrations();
  }, []);

  const handleSync = async (item) => {
    setSyncingId(item.id);
    setSyncMessage(null);
    try {
      const res = await integrationService.sync(item.id);
      if (res.success) {
        setSyncMessage({
          type: 'success',
          text: `Sinkronisasi ${item.system_name} berhasil! ${res.data.total_records_synced} data baru telah diperbarui.`,
        });
        await loadIntegrations();
      }
    } catch (err) {
      setSyncMessage({
        type: 'error',
        text: `Gagal menyinkronkan data dari endpoint ${item.endpoint_url}.`,
      });
    } finally {
      setSyncingId(null);
    }
  };

  const handleSyncAllLecturers = async () => {
    setSyncingWeb(true);
    setSyncMessage(null);
    try {
      const res = await integrationService.syncLecturersFromWebsite();
      if (res.success) {
        setSyncMessage({
          type: 'success',
          text: `Sukses menarik ${res.data.total_synced} data dosen asli FKI langsung dari situs resmi fki.ums.ac.id!`,
        });
        await loadIntegrations();
      }
    } catch (err) {
      setSyncMessage({
        type: 'error',
        text: 'Gagal menarik data dosen dari fki.ums.ac.id. Periksa koneksi internet.',
      });
    } finally {
      setSyncingWeb(false);
    }
  };

  const handleCreate = async (e) => {
    e.preventDefault();
    try {
      await integrationService.create(formData);
      setIsModalOpen(false);
      await loadIntegrations();
      setFormData({
        system_key: '',
        system_name: '',
        endpoint_url: '',
        auth_type: 'bearer',
        notes: '',
      });
    } catch (err) {
      alert('Gagal menambahkan koneksi API baru.');
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-2xs flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <Network className="w-5 h-5 text-[#045cb4]" />
            <h1 className="text-lg font-bold text-[#002b66]">
              Integrasi Data & Koneksi API Kampus
            </h1>
          </div>
          <p className="text-xs text-slate-500 mt-1">
            Menghubungkan sistem penjaminan mutu FKI dengan STAR UMS, Portal EDOM Mahasiswa, dan Direktori Web Dosen fki.ums.ac.id.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {setActiveTab && (
            <button
              onClick={() => setActiveTab('lectures')}
              className="px-3.5 py-2.5 border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 font-semibold rounded-lg text-xs shadow-2xs transition-colors flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
            >
              <BookOpen className="w-4 h-4 text-[#045cb4] shrink-0" />
              <span>Monitoring 45 Kelas STAR</span>
            </button>
          )}

          <button
            onClick={handleSyncAllLecturers}
            disabled={syncingWeb}
            className="px-3.5 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white font-semibold rounded-lg text-xs shadow-xs transition-colors flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
          >
            <Globe className="w-4 h-4 text-emerald-200 shrink-0" />
            <span>{syncingWeb ? 'Menyinkronkan...' : 'Sinkronkan Dosen Web FKI'}</span>
          </button>

          <button
            onClick={() => setIsModalOpen(true)}
            className="px-4 py-2.5 bg-[#045cb4] hover:bg-[#002b66] text-white font-semibold rounded-lg text-xs shadow-xs transition-colors flex items-center justify-center gap-2 cursor-pointer whitespace-nowrap"
          >
            <Plus className="w-4 h-4 text-amber-400 shrink-0" />
            <span>Tambah Koneksi API</span>
          </button>
        </div>
      </div>

      {/* Sync Alert notification */}
      {syncMessage && (
        <div className={`p-4 rounded-xl text-xs flex items-center justify-between border ${
          syncMessage.type === 'success' 
            ? 'bg-emerald-50 text-emerald-800 border-emerald-200' 
            : 'bg-red-50 text-red-800 border-red-200'
        }`}>
          <div className="flex items-center gap-2">
            {syncMessage.type === 'success' ? (
              <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
            ) : (
              <AlertCircle className="w-4 h-4 text-red-600 shrink-0" />
            )}
            <span>{syncMessage.text}</span>
          </div>
          <button 
            onClick={() => setSyncMessage(null)}
            className="font-bold hover:underline"
          >
            Tutup
          </button>
        </div>
      )}

      {/* Integration Cards List */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
        {integrations.map((item) => (
          <div 
            key={item.id} 
            className="bg-white rounded-xl border border-slate-200 shadow-2xs p-5 flex flex-col justify-between hover:border-blue-400 transition-all"
          >
            <div>
              {/* Card Header */}
              <div className="flex items-center justify-between mb-3">
                <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded bg-blue-50 text-[#045cb4] border border-blue-200">
                  {item.system_key}
                </span>
                <span className="inline-flex items-center gap-1 text-[11px] font-medium text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-full border border-emerald-200">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse"></span>
                  Terhubung
                </span>
              </div>

              <h2 className="font-bold text-slate-800 text-sm mb-1">
                {item.system_name}
              </h2>
              <p className="text-xs text-slate-500 mb-3">
                {item.notes || 'Koneksi data real-time untuk pemrosesan capaian standar mutu fakultas.'}
              </p>

              {/* Endpoint Information */}
              <div className="bg-slate-50 rounded-lg p-2.5 border border-slate-200 text-[11px] space-y-1.5 mb-4">
                <div className="flex items-center gap-1.5 text-slate-600">
                  <Link className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                  <span className="truncate font-mono">{item.endpoint_url}</span>
                </div>
                <div className="flex items-center justify-between text-slate-500 pt-1 border-t border-slate-200/60">
                  <span>Autentikasi: <strong className="text-slate-700 uppercase">{item.auth_type}</strong></span>
                  <span>Total Data: <strong className="text-[#045cb4]">{item.total_records_synced}</strong></span>
                </div>
              </div>

              {/* JSON Payload preview */}
              {item.last_response_summary && (
                <div className="mb-4">
                  <div className="text-[10px] font-semibold text-slate-400 uppercase tracking-wider mb-1 flex items-center gap-1">
                    <Code2 className="w-3 h-3" />
                    Respons Log Terakhir
                  </div>
                  <pre className="bg-slate-900 text-emerald-400 p-2.5 rounded-lg text-[10px] font-mono overflow-x-auto max-h-24">
                    {JSON.stringify(item.last_response_summary, null, 2)}
                  </pre>
                </div>
              )}
            </div>

            {/* Bottom Actions */}
            <div className="pt-3 border-t border-slate-100 flex items-center justify-between text-xs">
              <span className="text-[11px] text-slate-400 flex items-center gap-1">
                <Clock className="w-3 h-3" />
                {item.last_synced_at ? new Date(item.last_synced_at).toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' }) : 'Belum sync'}
              </span>

              <button
                onClick={() => handleSync(item)}
                disabled={syncingId === item.id}
                className="px-3 py-1.5 bg-[#045cb4] hover:bg-[#002b66] text-white rounded-lg font-semibold text-xs transition-colors flex items-center gap-1.5 shadow-xs cursor-pointer"
              >
                <RefreshCw className={`w-3.5 h-3.5 ${syncingId === item.id ? 'animate-spin text-amber-300' : ''}`} />
                <span>{syncingId === item.id ? 'Menyinkron...' : 'Sinkronkan Sekarang'}</span>
              </button>
            </div>
          </div>
        ))}
      </div>

      {/* Info Box on How API Integration Works */}
      <div className="bg-blue-50/70 border border-blue-200 rounded-xl p-5 text-xs text-slate-700">
        <h2 className="font-bold text-[#002b66] text-sm mb-1 flex items-center gap-2">
          <Database className="w-4 h-4 text-[#045cb4]" />
          Arsitektur Integrasi & Koneksi API FKI UMS
        </h2>
        <p className="mb-3 text-slate-600">
          Sistem ini mendukung integrasi multi-jalur: penarikan langsung web scraper data publik dosen fki.ums.ac.id, sinkronisasi REST API STAR UMS, serta pengunggahan berkas spreadsheet Excel (.xlsx / .csv) untuk fleksibilitas administrasi.
        </p>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3 font-medium">
          <div className="bg-white p-3 rounded-lg border border-blue-100">
            <strong className="text-[#045cb4]">1. STAR UMS & EDOM Sync:</strong>
            <p className="text-[11px] text-slate-500 mt-1">Mengambil data perkuliahan, kehadiran dosen (16 pertemuan RPS), dan pengesahan nilai akhir mahasiswa.</p>
          </div>
          <div className="bg-white p-3 rounded-lg border border-blue-100">
            <strong className="text-emerald-600">2. Web fki.ums.ac.id:</strong>
            <p className="text-[11px] text-slate-500 mt-1">Menarik otomatis 64 data dosen pengajar resmi FKI UMS beserta gelar dan program studi.</p>
          </div>
          <div className="bg-white p-3 rounded-lg border border-blue-100">
            <strong className="text-amber-600">3. Import Excel / CSV:</strong>
            <p className="text-[11px] text-slate-500 mt-1">Alternatif cepat tanpa menunggu integrasi server BTI untuk mengunggah rekapitulasi data semester.</p>
          </div>
        </div>
      </div>

      {/* Modal Tambah Koneksi API */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl shadow-2xl max-w-md w-full border border-slate-200 overflow-hidden animate-in fade-in zoom-in-95">
            <div className="bg-[#002b66] text-white p-4 flex items-center justify-between border-b-2 border-amber-400">
              <div className="font-bold text-sm">Tambah Koneksi API Sistem Lain</div>
              <button onClick={() => setIsModalOpen(false)} className="text-slate-300 hover:text-white p-1">
                ✕
              </button>
            </div>

            <form onSubmit={handleCreate} className="p-5 space-y-3.5 text-xs">
              <div>
                <label className="block text-slate-700 font-semibold mb-1">Kode / Kunci Sistem (System Key)</label>
                <input
                  type="text"
                  required
                  value={formData.system_key}
                  onChange={(e) => setFormData({ ...formData, system_key: e.target.value.toUpperCase() })}
                  placeholder="Misal: PDDIKTI_FKI atau SISTER_UMS"
                  className="w-full px-3 py-2 border border-slate-200 rounded-lg text-xs font-mono uppercase focus:ring-2 focus:ring-[#045cb4]/30 focus:outline-hidden"
                />
              </div>

              <div>
                <label className="block text-slate-700 font-semibold mb-1">Nama Sistem Eksternal</label>
                <input
                  type="text"
                  required
                  value={formData.system_name}
                  onChange={(e) => setFormData({ ...formData, system_name: e.target.value })}
                  placeholder="Contoh: Pangkalan Data Pendidikan Tinggi FKI"
                  className="w-full px-3 py-2 border border-slate-200 rounded-lg text-xs focus:ring-2 focus:ring-[#045cb4]/30 focus:outline-hidden"
                />
              </div>

              <div>
                <label className="block text-slate-700 font-semibold mb-1">URL Endpoint REST API</label>
                <input
                  type="url"
                  required
                  value={formData.endpoint_url}
                  onChange={(e) => setFormData({ ...formData, endpoint_url: e.target.value })}
                  placeholder="https://api.ums.ac.id/v1/..."
                  className="w-full px-3 py-2 border border-slate-200 rounded-lg text-xs font-mono focus:ring-2 focus:ring-[#045cb4]/30 focus:outline-hidden"
                />
              </div>

              <div>
                <label className="block text-slate-700 font-semibold mb-1">Metode Autentikasi</label>
                <select
                  value={formData.auth_type}
                  onChange={(e) => setFormData({ ...formData, auth_type: e.target.value })}
                  className="w-full px-3 py-2 border border-slate-200 rounded-lg text-xs focus:ring-2 focus:ring-[#045cb4]/30 focus:outline-hidden bg-white"
                >
                  <option value="bearer">Bearer Token (OAuth2)</option>
                  <option value="api_key">API Key (Header)</option>
                  <option value="basic">HTTP Basic Auth</option>
                  <option value="none">Public / No Auth</option>
                </select>
              </div>

              <div>
                <label className="block text-slate-700 font-semibold mb-1">Catatan Integrasi</label>
                <textarea
                  rows="2"
                  value={formData.notes}
                  onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
                  placeholder="Deskripsi jenis data yang disinkronkan..."
                  className="w-full px-3 py-2 border border-slate-200 rounded-lg text-xs focus:ring-2 focus:ring-[#045cb4]/30 focus:outline-hidden"
                ></textarea>
              </div>

              <div className="pt-3 border-t border-slate-100 flex justify-end space-x-2">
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
                  Simpan Integrasi
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
