import React, { useRef, useState } from 'react';
import {
  Bell,
  Camera,
  Database,
  Download,
  RotateCcw,
  Save,
  Sliders,
  Upload,
  User,
} from 'lucide-react';
import { useKontenPlan } from '../context/KontenPlanContext';
import { TIMEZONES } from '../constants/workflow';
import {
  downloadTextFile,
  exportContentsCsv,
  exportMonitoringCsv,
  exportScheduleCsv,
} from '../utils/storage';
import { ConfirmModal } from '../components/ConfirmModal';

export const PengaturanPage: React.FC = () => {
  const {
    state,
    updateProfile,
    updateNotificationSettings,
    updatePreferences,
    importBackupState,
    resetAllData,
    showToast,
  } = useKontenPlan();

  const avatarInputRef = useRef<HTMLInputElement>(null);
  const backupInputRef = useRef<HTMLInputElement>(null);

  const [name, setName] = useState(state.profile.name);
  const [email, setEmail] = useState(state.profile.email);
  const [role, setRole] = useState(state.profile.role);
  const [avatarDataUrl, setAvatarDataUrl] = useState<string | null>(state.profile.avatarDataUrl);

  const [notifSettings, setNotifSettings] = useState(state.notificationSettings);
  const [prefs, setPrefs] = useState(state.preferences);
  const [resetConfirmOpen, setResetConfirmOpen] = useState(false);

  const handleAvatarUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      showToast('Pilih file gambar untuk foto profil.', 'error');
      return;
    }
    if (file.size > 2 * 1024 * 1024) {
      showToast('Ukuran foto profil maksimal 2 MB.', 'error');
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      setAvatarDataUrl(String(reader.result || ''));
    };
    reader.readAsDataURL(file);
  };

  const handleSaveAll = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) {
      showToast('Nama pengguna tidak boleh kosong.', 'error');
      return;
    }
    updateProfile({
      name: name.trim(),
      email: email.trim(),
      role: role.trim(),
      avatarDataUrl,
    });
    updateNotificationSettings(notifSettings);
    updatePreferences(prefs);
  };

  const handleBackupImport = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const res = importBackupState(String(reader.result || ''));
      if (!res.ok && res.error) showToast(res.error, 'error');
    };
    reader.readAsText(file);
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div>
        <h1 className="text-2xl sm:text-3xl font-extrabold text-[#4A2C2D]">Pengaturan</h1>
        <p className="text-xs sm:text-sm text-[#6E494A]">
          Kelola profil pengguna, preferensi notifikasi, zona waktu, serta ekspor data kontenmu.
        </p>
      </div>

      <form onSubmit={handleSaveAll} className="space-y-6">
        {/* A. Profil Pengguna */}
        <section className="rounded-3xl bg-white/90 border border-[#EAD2CA] p-5 sm:p-6 shadow-xs space-y-5">
          <div className="flex items-center gap-2">
            <User className="w-5 h-5 text-[#704344]" />
            <h2 className="font-display text-base sm:text-lg font-bold text-[#4A2C2D]">
              A. Profil Pengguna
            </h2>
          </div>

          <div className="flex flex-wrap items-center gap-4">
            {avatarDataUrl ? (
              <img
                src={avatarDataUrl}
                alt={name}
                className="w-16 h-16 rounded-2xl object-cover border border-[#DFC2B9]"
              />
            ) : (
              <div className="w-16 h-16 rounded-2xl bg-[#D88F98] text-white font-display text-2xl font-extrabold flex items-center justify-center">
                {(name || 'F').charAt(0).toUpperCase()}
              </div>
            )}
            <div className="space-y-1.5">
              <input
                ref={avatarInputRef}
                type="file"
                accept="image/*"
                onChange={handleAvatarUpload}
                className="hidden"
              />
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() => avatarInputRef.current?.click()}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#FDF2EE] border border-[#DFC2B9] text-xs font-semibold text-[#5A3435] hover:bg-[#F5E1DA]"
                >
                  <Camera className="w-3.5 h-3.5" />
                  <span>Ubah Foto Profil</span>
                </button>
                {avatarDataUrl && (
                  <button
                    type="button"
                    onClick={() => setAvatarDataUrl(null)}
                    className="px-3 py-2 rounded-xl text-xs font-semibold text-[#9C2B39] hover:bg-[#FCE2E4]"
                  >
                    Hapus Foto
                  </button>
                )}
              </div>
              <p className="text-[11px] text-[#8D5B5C]">Format JPG/PNG, maksimal 2 MB.</p>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-bold text-[#4A2C2D] mb-1">
                Nama Pengguna <span className="text-[#B94150]">*</span>
              </label>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full rounded-xl border border-[#DFC2B9] bg-white px-3.5 py-2.5 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-[#4A2C2D] mb-1">Email</label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full rounded-xl border border-[#DFC2B9] bg-white px-3.5 py-2.5 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-[#4A2C2D] mb-1">Peran / Jabatan</label>
              <input
                type="text"
                value={role}
                onChange={(e) => setRole(e.target.value)}
                className="w-full rounded-xl border border-[#DFC2B9] bg-white px-3.5 py-2.5 text-sm"
              />
            </div>
          </div>
        </section>

        {/* B. Pengaturan Notifikasi */}
        <section className="rounded-3xl bg-white/90 border border-[#EAD2CA] p-5 sm:p-6 shadow-xs space-y-4">
          <div className="flex items-center gap-2">
            <Bell className="w-5 h-5 text-[#704344]" />
            <h2 className="font-display text-base sm:text-lg font-bold text-[#4A2C2D]">
              B. Pengaturan Notifikasi
            </h2>
          </div>

          <div className="divide-y divide-[#F2E3DD]">
            {(
              [
                {
                  key: 'scheduleReminder',
                  label: 'Pengingat jadwal posting',
                  desc: 'Notifikasi ketika jadwal publikasi konten jatuh tempo atau diperbarui.',
                },
                {
                  key: 'pendingReviewAlert',
                  label: 'Notifikasi konten yang menunggu review',
                  desc: 'Pemberitahuan setiap kali konten dikirim atau dikirim ulang untuk review.',
                },
                {
                  key: 'decisionAlert',
                  label: 'Notifikasi konten yang mendapatkan keputusan',
                  desc: 'Pemberitahuan saat keputusan ACC atau NON ACC diberikan.',
                },
                {
                  key: 'evaluationReminder',
                  label: 'Pengingat evaluasi konten',
                  desc: 'Pengingat setelah konten dipublikasikan untuk monitoring dan evaluasi.',
                },
              ] as const
            ).map((item) => {
              const checked = notifSettings[item.key];
              return (
                <label
                  key={item.key}
                  className="py-3 flex items-center justify-between gap-4 cursor-pointer"
                >
                  <div>
                    <p className="text-sm font-semibold text-[#4A2C2D]">{item.label}</p>
                    <p className="text-xs text-[#7D5758]">{item.desc}</p>
                  </div>
                  <input
                    type="checkbox"
                    checked={checked}
                    onChange={(e) =>
                      setNotifSettings((prev) => ({ ...prev, [item.key]: e.target.checked }))
                    }
                    className="w-5 h-5 accent-[#704344] shrink-0"
                  />
                </label>
              );
            })}
          </div>
        </section>

        {/* C. Pengaturan Aplikasi */}
        <section className="rounded-3xl bg-white/90 border border-[#EAD2CA] p-5 sm:p-6 shadow-xs space-y-4">
          <div className="flex items-center gap-2">
            <Sliders className="w-5 h-5 text-[#704344]" />
            <h2 className="font-display text-base sm:text-lg font-bold text-[#4A2C2D]">
              C. Pengaturan Aplikasi
            </h2>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-bold text-[#4A2C2D] mb-1">
                Zona Waktu Default
              </label>
              <select
                value={prefs.timezone}
                onChange={(e) => setPrefs((p) => ({ ...p, timezone: e.target.value }))}
                className="w-full rounded-xl border border-[#DFC2B9] bg-white px-3 py-2.5 text-sm"
              >
                {TIMEZONES.map((tz) => (
                  <option key={tz.value} value={tz.value}>
                    {tz.label}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-bold text-[#4A2C2D] mb-1">
                Preferensi Tampilan
              </label>
              <select
                value={prefs.density}
                onChange={(e) =>
                  setPrefs((p) => ({ ...p, density: e.target.value as 'nyaman' | 'ringkas' }))
                }
                className="w-full rounded-xl border border-[#DFC2B9] bg-white px-3 py-2.5 text-sm"
              >
                <option value="nyaman">Nyaman (Spasi Lega)</option>
                <option value="ringkas">Ringkas (Padat)</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-bold text-[#4A2C2D] mb-1">Bahasa</label>
              <select
                value={prefs.language}
                onChange={(e) => setPrefs((p) => ({ ...p, language: e.target.value as 'id' }))}
                className="w-full rounded-xl border border-[#DFC2B9] bg-white px-3 py-2.5 text-sm"
              >
                <option value="id">Bahasa Indonesia</option>
              </select>
            </div>
          </div>

          <div className="pt-2 flex justify-end">
            <button
              type="submit"
              className="min-h-[44px] inline-flex items-center gap-2 rounded-xl bg-[#704344] hover:bg-[#583334] text-white px-6 py-2.5 text-sm font-semibold transition-colors"
            >
              <Save className="w-4 h-4" />
              <span>Simpan Perubahan</span>
            </button>
          </div>
        </section>
      </form>

      {/* D. Pengaturan Data */}
      <section className="rounded-3xl bg-white/90 border border-[#EAD2CA] p-5 sm:p-6 shadow-xs space-y-4">
        <div className="flex items-center gap-2">
          <Database className="w-5 h-5 text-[#704344]" />
          <h2 className="font-display text-base sm:text-lg font-bold text-[#4A2C2D]">
            D. Pengaturan Data &amp; Ekspor Laporan
          </h2>
        </div>

        <p className="text-xs sm:text-sm text-[#6E494A]">
          Semua data KontenPlan tersimpan secara persisten di browser Anda (localStorage &amp;
          IndexedDB). Anda dapat mengekspor data ke CSV/JSON atau memulihkan cadangan kapan saja.
        </p>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5">
          <button
            type="button"
            onClick={() => {
              downloadTextFile(
                `kontenplan-data-konten-${new Date().toISOString().slice(0, 10)}.csv`,
                exportContentsCsv(state.contents),
                'text/csv;charset=utf-8'
              );
              showToast('Data konten diekspor sebagai CSV.');
            }}
            className="min-h-[42px] inline-flex items-center justify-center gap-2 rounded-xl border border-[#DFC2B9] bg-[#FDF7F4] hover:bg-[#F5E4DF] px-3 py-2 text-xs font-semibold text-[#4A2C2D]"
          >
            <Download className="w-4 h-4" />
            <span>Ekspor Data Konten (CSV)</span>
          </button>

          <button
            type="button"
            onClick={() => {
              downloadTextFile(
                `kontenplan-jadwal-${new Date().toISOString().slice(0, 10)}.csv`,
                exportScheduleCsv(state.contents),
                'text/csv;charset=utf-8'
              );
              showToast('Jadwal konten diekspor sebagai CSV.');
            }}
            className="min-h-[42px] inline-flex items-center justify-center gap-2 rounded-xl border border-[#DFC2B9] bg-[#FDF7F4] hover:bg-[#F5E4DF] px-3 py-2 text-xs font-semibold text-[#4A2C2D]"
          >
            <Download className="w-4 h-4" />
            <span>Ekspor Jadwal (CSV)</span>
          </button>

          <button
            type="button"
            onClick={() => {
              downloadTextFile(
                `kontenplan-monitoring-${new Date().toISOString().slice(0, 10)}.csv`,
                exportMonitoringCsv(state.contents),
                'text/csv;charset=utf-8'
              );
              showToast('Laporan monitoring diekspor sebagai CSV.');
            }}
            className="min-h-[42px] inline-flex items-center justify-center gap-2 rounded-xl border border-[#DFC2B9] bg-[#FDF7F4] hover:bg-[#F5E4DF] px-3 py-2 text-xs font-semibold text-[#4A2C2D]"
          >
            <Download className="w-4 h-4" />
            <span>Ekspor Laporan Monitoring</span>
          </button>

          <button
            type="button"
            onClick={() => {
              downloadTextFile(
                `kontenplan-backup-${new Date().toISOString().slice(0, 10)}.json`,
                JSON.stringify(state, null, 2),
                'application/json'
              );
              showToast('Cadangan penuh JSON berhasil diunduh.');
            }}
            className="min-h-[42px] inline-flex items-center justify-center gap-2 rounded-xl border border-[#DFC2B9] bg-[#FDF7F4] hover:bg-[#F5E4DF] px-3 py-2 text-xs font-semibold text-[#4A2C2D]"
          >
            <Download className="w-4 h-4" />
            <span>Unduh Backup (JSON)</span>
          </button>
        </div>

        <div className="pt-3 border-t border-[#EFE0DB] flex flex-wrap items-center justify-between gap-3">
          <div>
            <input
              ref={backupInputRef}
              type="file"
              accept="application/json,.json"
              onChange={handleBackupImport}
              className="hidden"
            />
            <button
              type="button"
              onClick={() => backupInputRef.current?.click()}
              className="min-h-[40px] inline-flex items-center gap-2 rounded-xl border border-[#DFC2B9] bg-white hover:bg-[#FDF2EE] px-4 py-2 text-xs font-semibold text-[#5A3435]"
            >
              <Upload className="w-4 h-4" />
              <span>Impor Cadangan JSON</span>
            </button>
          </div>

          <button
            type="button"
            onClick={() => setResetConfirmOpen(true)}
            className="min-h-[40px] inline-flex items-center gap-2 rounded-xl border border-[#E7CDC5] bg-[#FCE2E4] hover:bg-[#F8CDD1] px-4 py-2 text-xs font-semibold text-[#9C2B39]"
          >
            <RotateCcw className="w-4 h-4" />
            <span>Reset Semua Data</span>
          </button>
        </div>
      </section>

      <ConfirmModal
        open={resetConfirmOpen}
        title="Reset Semua Data KontenPlan?"
        description="Seluruh konten, jadwal kalender, file unggahan, data monitoring, dan evaluasi akan dihapus permanen. Pastikan Anda sudah mengunduh cadangan jika diperlukan."
        confirmLabel="Ya, Reset Semua"
        onCancel={() => setResetConfirmOpen(false)}
        onConfirm={async () => {
          setResetConfirmOpen(false);
          await resetAllData();
        }}
      />
    </div>
  );
};
