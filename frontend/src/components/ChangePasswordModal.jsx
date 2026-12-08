import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { ShieldAlert, KeyRound, Eye, EyeOff, CheckCircle2, Lock, ArrowRight, X } from 'lucide-react';

export default function ChangePasswordModal({ isOpen, onClose }) {
  const { user, updateUserPassword } = useAuth();
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);

  useEffect(() => {
    if (isOpen) {
      setNewPassword('');
      setConfirmPassword('');
      setErrorMsg('');
      setIsSuccess(false);
      setShowPassword(false);
      setShowConfirm(false);
    }
  }, [isOpen]);

  if (!isOpen) return null;

  if (isSuccess) {
    return (
      <div id="change-password-modal" className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-4">
        <div className="bg-white rounded-3xl shadow-2xl max-w-sm w-full p-8 text-center animate-in zoom-in-95">
          <div className="w-14 h-14 bg-emerald-100 text-emerald-600 rounded-full flex items-center justify-center mx-auto mb-4">
            <CheckCircle2 className="w-8 h-8" />
          </div>
          <h3 className="text-lg font-black text-slate-900 mb-1">Kata Sandi Berhasil Disimpan</h3>
          <p className="text-xs text-slate-500">Akun Anda telah diamankan.</p>
        </div>
      </div>
    );
  }

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMsg('');

    if (newPassword.length < 6) {
      setErrorMsg('Kata sandi baru minimal harus 6 karakter.');
      return;
    }

    if (newPassword === '1234578' || newPassword === '12345678') {
      setErrorMsg('Kata sandi baru tidak boleh sama dengan kata sandi default awal (1234578).');
      return;
    }

    if (newPassword !== confirmPassword) {
      setErrorMsg('Konfirmasi kata sandi tidak cocok. Silakan periksa kembali.');
      return;
    }

    setIsSubmitting(true);
    try {
      const res = await updateUserPassword(newPassword);
      if (res.success) {
        setIsSuccess(true);
      } else {
        setErrorMsg(res.message || 'Gagal mengubah kata sandi.');
      }
    } catch (err) {
      setErrorMsg('Terjadi kesalahan koneksi. Silakan coba lagi.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div
      id="change-password-modal"
      onClick={() => onClose && onClose()}
      className="fixed inset-0 z-50 bg-slate-950/75 backdrop-blur-sm flex items-center justify-center p-4"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="bg-white rounded-3xl shadow-2xl max-w-md w-full border border-slate-200 overflow-hidden animate-in fade-in zoom-in-95"
      >
        {/* Header Modal */}
        <div className="bg-gradient-to-r from-[#001738] via-[#00224f] to-[#013575] text-white p-6 relative overflow-hidden">
          <div className="absolute -right-8 -bottom-8 w-32 h-32 bg-sky-500/20 rounded-full blur-2xl pointer-events-none"></div>

          {onClose && (
            <button
              type="button"
              onClick={onClose}
              aria-label="Tutup jendela ganti kata sandi"
              className="absolute top-4 right-4 z-20 p-1.5 rounded-full bg-white/10 hover:bg-white/20 text-sky-100 hover:text-white transition-colors cursor-pointer"
              title="Tutup (Ingatkan Nanti)"
            >
              <X className="w-4 h-4" />
            </button>
          )}
          
          <div className="flex items-center gap-3 relative z-10 pr-8">
            <div className="w-12 h-12 rounded-2xl bg-amber-400/20 border border-amber-400/40 text-amber-300 flex items-center justify-center shrink-0">
              <KeyRound className="w-6 h-6 text-amber-300" />
            </div>
            <div>
              <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-amber-400/15 border border-amber-400/30 text-amber-300 text-[10px] font-bold uppercase tracking-wider mb-1">
                Pengingat Keamanan Akun
              </div>
              <h2 className="text-lg font-black tracking-tight text-white leading-tight">
                Perbarui Kata Sandi Pribadi
              </h2>
            </div>
          </div>
        </div>

        {/* Form Body */}
        <div className="p-6">
          {/* Identity Box */}
          <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200 mb-4">
            <div className="text-[11px] text-slate-500 font-medium">Akun Terautentikasi:</div>
            <div className="font-bold text-xs text-slate-900 mt-0.5">{user?.name}</div>
            <div className="text-[11px] text-[#0284c7] font-semibold flex items-center justify-between mt-1">
              <span>{user?.email}</span>
              <span className="text-[10px] text-slate-500 font-mono">{user?.unit}</span>
            </div>
          </div>

          <p className="text-xs text-slate-600 mb-4 leading-relaxed">
            {user?.must_change_password ? (
              <>
                Akun Anda masih menggunakan kata sandi awal (<code className="bg-slate-100 px-1.5 py-0.5 rounded font-mono font-bold text-slate-800">1234578</code>). Demi keamanan, disarankan segera membuat kata sandi baru pribadi (atau tutup sementara jika ingin mengganti nanti).
              </>
            ) : (
              <>Masukkan kata sandi baru pribadi Anda di bawah ini untuk memperbarui akses akun.</>
            )}
          </p>

          {errorMsg && (
            <div className="p-3 rounded-xl bg-red-50 border border-red-200 text-red-700 text-xs mb-4 flex items-start gap-2 animate-in fade-in">
              <ShieldAlert className="w-4 h-4 text-red-600 shrink-0 mt-0.5" />
              <span>{errorMsg}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1.5">
                Kata Sandi Baru Pribadi
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
                  <Lock className="w-4 h-4" />
                </div>
                <input
                  type={showPassword ? 'text' : 'password'}
                  required
                  minLength={6}
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  placeholder="Minimal 6 karakter"
                  className="w-full pl-10 pr-11 py-2.5 rounded-xl border border-slate-200 text-xs focus:ring-2 focus:ring-[#0284c7] focus:border-transparent outline-none transition-all font-medium"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute inset-y-0 right-0 pr-3.5 flex items-center text-slate-400 hover:text-slate-600 cursor-pointer"
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1.5">
                Ulangi Kata Sandi Baru
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
                  <Lock className="w-4 h-4" />
                </div>
                <input
                  type={showConfirm ? 'text' : 'password'}
                  required
                  minLength={6}
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  placeholder="Ketik ulang kata sandi baru"
                  className="w-full pl-10 pr-11 py-2.5 rounded-xl border border-slate-200 text-xs focus:ring-2 focus:ring-[#0284c7] focus:border-transparent outline-none transition-all font-medium"
                />
                <button
                  type="button"
                  onClick={() => setShowConfirm(!showConfirm)}
                  className="absolute inset-y-0 right-0 pr-3.5 flex items-center text-slate-400 hover:text-slate-600 cursor-pointer"
                >
                  {showConfirm ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            <div className="pt-2 flex flex-col-reverse sm:flex-row gap-2.5">
              {onClose && (
                <button
                  type="button"
                  onClick={onClose}
                  className="sm:w-1/3 py-3 px-4 rounded-xl border border-slate-200 bg-slate-50 hover:bg-slate-100 text-slate-600 text-xs font-bold transition-colors cursor-pointer"
                >
                  Nanti Saja
                </button>
              )}
              <button
                type="submit"
                disabled={isSubmitting}
                className="flex-1 py-3 px-4 rounded-xl bg-gradient-to-r from-[#002b66] to-[#045cb4] hover:from-[#001f4d] hover:to-[#0284c7] text-white text-xs font-bold shadow-md hover:shadow-lg transition-all flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
              >
                {isSubmitting ? (
                  <span>Menyimpan Kata Sandi...</span>
                ) : (
                  <>
                    <span>Simpan Kata Sandi Baru</span>
                    <ArrowRight className="w-4 h-4" />
                  </>
                )}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}
