import React, { useEffect, useMemo, useState } from 'react';
import {
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  CalendarCheck,
  CheckCircle2,
  Clock,
  Info,
  Lock,
  Send,
  XCircle,
} from 'lucide-react';
import { useKontenPlan } from '../context/KontenPlanContext';
import {
  formatTanggalIndonesia,
  getPlatformName,
  getTimezoneShort,
  TIMEZONES,
} from '../constants/workflow';
import { findScheduleConflicts, getMediaDataUrl } from '../utils/storage';
import { WorkflowBanner } from '../components/WorkflowBanner';
import { PlatformIcon } from '../components/PlatformIcon';
import { StatusBadge } from '../components/StatusBadge';
import { ConfirmModal } from '../components/ConfirmModal';

export const PenjadwalanPage: React.FC = () => {
  const {
    state,
    activeContent,
    schedulePublication,
    cancelSchedule,
    markPublished,
    navigate,
    showToast,
  } = useKontenPlan();

  const [plannedDate, setPlannedDate] = useState(new Date().toISOString().slice(0, 10));
  const [plannedTime, setPlannedTime] = useState('17:00');
  const [timezone, setTimezone] = useState('Asia/Jakarta');

  const [actualDate, setActualDate] = useState(new Date().toISOString().slice(0, 10));
  const [actualTime, setActualTime] = useState('17:00');
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [confirmConflictOpen, setConfirmConflictOpen] = useState(false);

  useEffect(() => {
    if (!activeContent) return;
    setPlannedDate(activeContent.publication.plannedDate || new Date().toISOString().slice(0, 10));
    setPlannedTime(activeContent.publication.plannedTime || '17:00');
    setTimezone(activeContent.publication.timezone || state.preferences.timezone || 'Asia/Jakarta');
    setActualDate(
      activeContent.publication.actualPublishedDate ||
        activeContent.publication.plannedDate ||
        new Date().toISOString().slice(0, 10)
    );
    setActualTime(
      activeContent.publication.actualPublishedTime ||
        activeContent.publication.plannedTime ||
        '17:00'
    );
  }, [activeContent?.id, state.preferences.timezone]);

  useEffect(() => {
    let active = true;
    if (activeContent?.mediaFile?.id) {
      getMediaDataUrl(activeContent.mediaFile.id).then((url) => {
        if (active) setPreviewUrl(url);
      });
    } else {
      setPreviewUrl(null);
    }
    return () => {
      active = false;
    };
  }, [activeContent?.id, activeContent?.mediaFile?.id]);

  const conflicts = useMemo(() => {
    if (!activeContent) return [];
    return findScheduleConflicts(
      state.contents,
      activeContent.id,
      activeContent.platformConfig.platforms,
      plannedDate,
      plannedTime
    );
  }, [state.contents, activeContent, plannedDate, plannedTime]);

  if (!activeContent) {
    return (
      <div className="max-w-4xl mx-auto">
        <WorkflowBanner
          stepLabel="Tahap 3 · Penjadwalan dan Publikasi"
          title="Penjadwalan & Publikasi"
          subtitle="Pilih atau buat konten terlebih dahulu untuk menjadwalkan publikasi."
          backTo="beranda"
        />
        <div className="rounded-3xl bg-white/90 border border-[#EAD2CA] p-8 text-center space-y-3">
          <p className="text-sm font-semibold text-[#5A3435]">Belum ada konten yang dipilih.</p>
          <button
            type="button"
            onClick={() => navigate('beranda')}
            className="px-4 py-2 rounded-xl bg-[#704344] text-white text-sm font-semibold"
          >
            Kembali ke Beranda
          </button>
        </div>
      </div>
    );
  }

  const isApprovedOrBeyond = [
    'Disetujui',
    'Terjadwal',
    'Perlu Perbaikan',
    'Dipublikasikan',
    'Monitoring',
    'Dievaluasi',
    'Selesai',
  ].includes(activeContent.status);

  const canSchedule = ['Disetujui', 'Terjadwal', 'Perlu Perbaikan'].includes(activeContent.status);
  const alreadyPublished = ['Dipublikasikan', 'Monitoring', 'Dievaluasi', 'Selesai'].includes(
    activeContent.status
  );

  const handleScheduleClick = () => {
    if (conflicts.length > 0) {
      setConfirmConflictOpen(true);
      return;
    }
    const res = schedulePublication(activeContent.id, plannedDate, plannedTime, timezone);
    if (!res.ok && res.error) showToast(res.error, 'error');
  };

  const handleMarkPublished = () => {
    const res = markPublished(activeContent.id, actualDate, actualTime);
    if (!res.ok && res.error) showToast(res.error, 'error');
  };

  const latestCorrective =
    activeContent.correctiveActionHistory[activeContent.correctiveActionHistory.length - 1];

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <WorkflowBanner
        stepLabel="Tahap 3 · Penjadwalan dan Publikasi"
        title="Penjadwalan & Publikasi"
        subtitle="Atur tanggal dan waktu publikasi resmi serta pantau konfirmasi tayang kontenmu."
        backTo="produksi"
      />

      {/* Guardrail if content is not approved yet */}
      {!isApprovedOrBeyond ? (
        <section className="rounded-3xl bg-[#FFF6F6] border border-[#EAB4BA] p-6 sm:p-8 text-center space-y-4">
          <div className="w-12 h-12 rounded-2xl bg-[#FCE2E4] text-[#9C2B39] flex items-center justify-center mx-auto">
            <Lock className="w-6 h-6" />
          </div>
          <div className="max-w-lg mx-auto space-y-1.5">
            <h2 className="font-display text-lg font-bold text-[#7B202C]">
              Konten Belum Mendapatkan Persetujuan (ACC)
            </h2>
            <p className="text-sm text-[#6E363D]">
              Sesuai alur Penjadwalan Konten Optimal, konten berstatus{' '}
              <strong>{activeContent.status}</strong> tidak dapat masuk ke proses penjadwalan dan
              publikasi sebelum disetujui pada tahap Review &amp; Approval.
            </p>
          </div>
          <button
            type="button"
            onClick={() => navigate('produksi', activeContent.id)}
            className="inline-flex items-center gap-2 rounded-xl bg-[#704344] hover:bg-[#583334] text-white px-5 py-2.5 text-sm font-semibold"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Buka Produksi &amp; Review</span>
          </button>
        </section>
      ) : (
        <>
          {/* If returning from Tindakan Perbaikan */}
          {activeContent.status === 'Perlu Perbaikan' && latestCorrective && (
            <div className="rounded-2xl bg-[#FFF3CC] border border-[#E4C977] p-4 space-y-1.5">
              <p className="text-xs font-bold text-[#7A5908]">
                Penjadwalan Ulang dari Tindakan Perbaikan (Prioritas: {latestCorrective.priority})
              </p>
              <p className="text-xs sm:text-sm text-[#5C4406]">
                <span className="font-semibold">Tindakan:</span>{' '}
                {[...latestCorrective.selectedActions, latestCorrective.customAction]
                  .filter(Boolean)
                  .join(', ')}
              </p>
              {latestCorrective.notes && (
                <p className="text-xs text-[#6E520A]">Catatan: {latestCorrective.notes}</p>
              )}
            </div>
          )}

          {/* Content Overview Card */}
          <section className="rounded-3xl bg-white/90 border border-[#EAD2CA] p-5 sm:p-6 shadow-xs space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-3">
                {activeContent.platformConfig.platforms[0] && (
                  <PlatformIcon platform={activeContent.platformConfig.platforms[0]} size={38} />
                )}
                <div>
                  <h2 className="font-display text-lg font-bold text-[#4A2C2D]">
                    {activeContent.title || activeContent.goal.campaignTheme || activeContent.id}
                  </h2>
                  <p className="text-xs text-[#785152]">
                    {activeContent.platformConfig.platforms
                      .map((p) =>
                        getPlatformName(p, activeContent.platformConfig.customPlatformName)
                      )
                      .join(', ')}{' '}
                    ·{' '}
                    {Object.values(activeContent.platformConfig.formatsByPlatform)
                      .flat()
                      .join(', ') || 'Format standar'}
                  </p>
                </div>
              </div>
              <StatusBadge status={activeContent.status} />
            </div>

            {activeContent.mediaFile && previewUrl && (
              <div className="rounded-2xl overflow-hidden border border-[#EFE0DB] bg-[#FAF4F1]">
                {activeContent.mediaFile.kind === 'image' && (
                  <img
                    src={previewUrl}
                    alt={activeContent.title}
                    className="w-full max-h-64 object-contain"
                  />
                )}
                {activeContent.mediaFile.kind === 'video' && (
                  <video src={previewUrl} controls className="w-full max-h-64 bg-black" />
                )}
              </div>
            )}

            <div className="rounded-2xl bg-[#FDF7F4] border border-[#EFE0DB] p-4 text-xs sm:text-sm text-[#5A3435] space-y-1">
              <p>
                <span className="font-bold">Caption:</span> {activeContent.caption || '-'}
              </p>
              {activeContent.hashtags && (
                <p>
                  <span className="font-bold">Hashtag:</span> {activeContent.hashtags}
                </p>
              )}
            </div>
          </section>

          {/* Scheduling Controls */}
          {canSchedule && (
            <section className="rounded-3xl bg-white/90 border border-[#EAD2CA] p-5 sm:p-6 shadow-xs space-y-5">
              <div className="flex items-center gap-2">
                <CalendarCheck className="w-5 h-5 text-[#704344]" />
                <h2 className="font-display text-base sm:text-lg font-bold text-[#4A2C2D]">
                  Atur Jadwal Publikasi
                </h2>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label className="block text-xs font-bold text-[#4A2C2D] mb-1.5">
                    Tanggal Publikasi
                  </label>
                  <input
                    type="date"
                    value={plannedDate}
                    onChange={(e) => setPlannedDate(e.target.value)}
                    className="w-full rounded-xl border border-[#DFC2B9] bg-white px-3.5 py-2.5 text-sm tabular-nums"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-[#4A2C2D] mb-1.5">
                    Waktu Publikasi
                  </label>
                  <input
                    type="time"
                    value={plannedTime}
                    onChange={(e) => setPlannedTime(e.target.value)}
                    className="w-full rounded-xl border border-[#DFC2B9] bg-white px-3.5 py-2.5 text-sm tabular-nums"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-[#4A2C2D] mb-1.5">
                    Zona Waktu
                  </label>
                  <select
                    value={timezone}
                    onChange={(e) => setTimezone(e.target.value)}
                    className="w-full rounded-xl border border-[#DFC2B9] bg-white px-3.5 py-2.5 text-sm"
                  >
                    {TIMEZONES.map((tz) => (
                      <option key={tz.value} value={tz.value}>
                        {tz.label}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              {conflicts.length > 0 && (
                <div className="rounded-2xl bg-[#FFF3CC] border border-[#E4C977] p-3.5 flex items-start gap-2.5 text-xs text-[#6B4F0A]">
                  <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
                  <div>
                    <p className="font-bold">Bentrok Jadwal Terdeteksi</p>
                    <p>
                      Ada konten lain di platform &amp; jam yang sama:{' '}
                      {conflicts.map((c) => c.title).join(', ')}.
                    </p>
                  </div>
                </div>
              )}

              <div className="flex flex-wrap items-center gap-2.5">
                <button
                  type="button"
                  onClick={handleScheduleClick}
                  className="min-h-[42px] inline-flex items-center gap-2 rounded-xl bg-[#704344] hover:bg-[#583334] text-white px-5 py-2 text-sm font-semibold transition-colors"
                >
                  <Clock className="w-4 h-4" />
                  <span>
                    {activeContent.status === 'Terjadwal' ? 'Ubah Jadwal' : 'Jadwalkan Publikasi'}
                  </span>
                </button>

                {activeContent.status === 'Terjadwal' && (
                  <button
                    type="button"
                    onClick={() => cancelSchedule(activeContent.id)}
                    className="min-h-[42px] inline-flex items-center gap-2 rounded-xl border border-[#E7CDC5] bg-[#FCE2E4] hover:bg-[#F8CDD1] text-[#9C2B39] px-4 py-2 text-sm font-semibold transition-colors"
                  >
                    <XCircle className="w-4 h-4" />
                    <span>Batalkan Jadwal</span>
                  </button>
                )}
              </div>
            </section>
          )}

          {/* Publication Confirmation & Transparency Notice */}
          <section className="rounded-3xl bg-white/90 border border-[#EAD2CA] p-5 sm:p-6 shadow-xs space-y-4">
            <div className="rounded-2xl bg-[#FDF6F3] border border-[#EAD4CC] p-4 flex items-start gap-3">
              <Info className="w-5 h-5 text-[#704344] shrink-0 mt-0.5" />
              <div className="text-xs sm:text-sm text-[#5A3435] space-y-1">
                <p className="font-bold">Sistem Penjadwalan &amp; Pengingat Internal</p>
                <p>
                  Saat ini KontenPlan belum terhubung langsung ke API resmi platform media sosial
                  (Instagram, TikTok, YouTube, X, Facebook, atau LinkedIn), sehingga konten tidak
                  diunggah secara otomatis ke akun eksternal. Sistem menyimpan jadwal Anda di
                  Content Calendar dan mengirimkan pengingat saat waktu tayang tiba. Setelah Anda
                  mengunggah konten secara langsung ke platform tujuan, perbarui status di bawah
                  ini menjadi <strong>Dipublikasikan</strong>.
                </p>
              </div>
            </div>

            {!alreadyPublished ? (
              <div className="space-y-4 pt-2">
                <h3 className="font-display text-sm font-bold text-[#4A2C2D]">
                  Konfirmasi Publikasi Aktual
                </h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-bold text-[#4A2C2D] mb-1">
                      Tanggal Publikasi Aktual
                    </label>
                    <input
                      type="date"
                      value={actualDate}
                      onChange={(e) => setActualDate(e.target.value)}
                      className="w-full rounded-xl border border-[#DFC2B9] bg-white px-3.5 py-2.5 text-sm tabular-nums"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-[#4A2C2D] mb-1">
                      Jam Publikasi Aktual
                    </label>
                    <input
                      type="time"
                      value={actualTime}
                      onChange={(e) => setActualTime(e.target.value)}
                      className="w-full rounded-xl border border-[#DFC2B9] bg-white px-3.5 py-2.5 text-sm tabular-nums"
                    />
                  </div>
                </div>
                <button
                  type="button"
                  onClick={handleMarkPublished}
                  className="min-h-[44px] inline-flex items-center gap-2 rounded-xl bg-[#1E6B45] hover:bg-[#175436] text-white px-5 py-2.5 text-sm font-semibold transition-colors"
                >
                  <Send className="w-4 h-4" />
                  <span>Tandai Sudah Dipublikasikan</span>
                </button>
              </div>
            ) : (
              <div className="rounded-2xl bg-[#E3F3EA] border border-[#A5D3B8] p-4 flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-3">
                  <CheckCircle2 className="w-6 h-6 text-[#1E6B45] shrink-0" />
                  <div>
                    <p className="text-sm font-bold text-[#185838]">
                      Konten Sudah Dipublikasikan
                    </p>
                    <p className="text-xs text-[#256D49] tabular-nums">
                      Tayang pada{' '}
                      {formatTanggalIndonesia(activeContent.publication.actualPublishedDate)} pukul{' '}
                      {activeContent.publication.actualPublishedTime}{' '}
                      {getTimezoneShort(activeContent.publication.timezone)}
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => navigate('monitoring', activeContent.id)}
                  className="min-h-[42px] inline-flex items-center gap-2 rounded-xl bg-[#704344] hover:bg-[#583334] text-white px-4 py-2 text-xs sm:text-sm font-semibold"
                >
                  <span>Lanjut ke Monitoring Performa</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            )}
          </section>
        </>
      )}

      <ConfirmModal
        open={confirmConflictOpen}
        title="Konfirmasi Bentrok Jadwal"
        description={`Terdapat konten lain di platform dan jam yang sama (${plannedDate} pukul ${plannedTime}). Tetap jadwalkan konten ini?`}
        confirmLabel="Ya, Tetap Jadwalkan"
        cancelLabel="Ubah Waktu"
        tone="warning"
        onCancel={() => setConfirmConflictOpen(false)}
        onConfirm={() => {
          setConfirmConflictOpen(false);
          schedulePublication(activeContent.id, plannedDate, plannedTime, timezone);
        }}
      />
    </div>
  );
};
