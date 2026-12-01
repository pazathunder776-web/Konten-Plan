import React, { useEffect, useState } from 'react';
import {
  ArrowLeft,
  CheckCircle2,
  Home,
  Lock,
  Plus,
  Save,
  Sparkles,
} from 'lucide-react';
import { useKontenPlan } from '../context/KontenPlanContext';
import {
  formatTanggalIndonesia,
  getPlatformName,
  getTimezoneShort,
} from '../constants/workflow';
import { WorkflowBanner } from '../components/WorkflowBanner';

export const EvaluasiPage: React.FC = () => {
  const { activeContent, createNewContent, saveEvaluation, navigate, showToast } = useKontenPlan();

  const [whatWorkedWell, setWhatWorkedWell] = useState('');
  const [whatNeedsImprovement, setWhatNeedsImprovement] = useState('');
  const [effectivePostingTime, setEffectivePostingTime] = useState('');
  const [bestPerformingPlatform, setBestPerformingPlatform] = useState('');
  const [nextScheduleRecommendation, setNextScheduleRecommendation] = useState('');
  const [additionalNotes, setAdditionalNotes] = useState('');
  const [showSummaryModal, setShowSummaryModal] = useState(false);

  useEffect(() => {
    if (!activeContent) return;
    const ev = activeContent.evaluation;
    setWhatWorkedWell(ev?.whatWorkedWell || '');
    setWhatNeedsImprovement(ev?.whatNeedsImprovement || '');
    setEffectivePostingTime(
      ev?.effectivePostingTime ||
        `${activeContent.publication.actualPublishedTime || activeContent.publication.plannedTime || '17:00'} ${getTimezoneShort(activeContent.publication.timezone)}`
    );
    setBestPerformingPlatform(
      ev?.bestPerformingPlatform ||
        activeContent.platformConfig.platforms
          .map((p) => getPlatformName(p, activeContent.platformConfig.customPlatformName))
          .join(', ')
    );
    setNextScheduleRecommendation(ev?.nextScheduleRecommendation || '');
    setAdditionalNotes(ev?.additionalNotes || '');
    setShowSummaryModal(false);
  }, [activeContent?.id]);

  if (!activeContent) {
    return (
      <div className="max-w-4xl mx-auto">
        <WorkflowBanner
          stepLabel="Tahap 4 · Evaluasi & Penyelesaian"
          title="Evaluasi dan Optimasi Jadwal"
          subtitle="Pilih konten yang telah lolos Monitoring (ACC) untuk melakukan evaluasi."
          backTo="monitoring"
        />
      </div>
    );
  }

  const canEvaluate =
    activeContent.monitoring?.decision === 'ACC' ||
    activeContent.status === 'Dievaluasi' ||
    activeContent.status === 'Selesai';

  const handleSave = (completeNow: boolean) => {
    if (!whatWorkedWell.trim()) {
      showToast('Isi kolom "Hal yang sudah berjalan dengan baik" terlebih dahulu.', 'error');
      return;
    }
    if (!nextScheduleRecommendation.trim()) {
      showToast('Isi "Rekomendasi jadwal selanjutnya" sebagai bahan optimasi siklus berikutnya.', 'error');
      return;
    }

    saveEvaluation(
      activeContent.id,
      {
        whatWorkedWell: whatWorkedWell.trim(),
        whatNeedsImprovement: whatNeedsImprovement.trim(),
        effectivePostingTime: effectivePostingTime.trim(),
        bestPerformingPlatform: bestPerformingPlatform.trim(),
        nextScheduleRecommendation: nextScheduleRecommendation.trim(),
        additionalNotes: additionalNotes.trim(),
        completedAt: new Date().toISOString(),
      },
      completeNow
    );
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <WorkflowBanner
        stepLabel="Tahap 4 · Evaluasi & Optimasi Jadwal"
        title="Evaluasi & Optimasi Jadwal"
        subtitle="Simpulkan hasil performa untuk mengoptimalkan perencanaan dan penjadwalan konten berikutnya."
        backTo="monitoring"
      />

      {!canEvaluate ? (
        <section className="rounded-3xl bg-[#FFF6F6] border border-[#EAB4BA] p-6 sm:p-8 text-center space-y-4">
          <div className="w-12 h-12 rounded-2xl bg-[#FCE2E4] text-[#9C2B39] flex items-center justify-center mx-auto">
            <Lock className="w-6 h-6" />
          </div>
          <div className="max-w-lg mx-auto space-y-1.5">
            <h2 className="font-display text-lg font-bold text-[#7B202C]">
              Evaluasi Memerlukan Monitoring ACC
            </h2>
            <p className="text-sm text-[#6E363D]">
              Sesuai alur Penjadwalan Konten Optimal, masukkan data performa pada halaman
              Monitoring dan pilih keputusan <strong>ACC</strong> terlebih dahulu. Jika hasil
              monitoring adalah NON ACC, konten harus melalui Identifikasi Masalah &amp; Tindakan
              Perbaikan.
            </p>
          </div>
          <button
            type="button"
            onClick={() => navigate('monitoring', activeContent.id)}
            className="inline-flex items-center gap-2 rounded-xl bg-[#704344] text-white px-5 py-2.5 text-sm font-semibold"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Buka Halaman Monitoring</span>
          </button>
        </section>
      ) : (
        <>
          {/* Completion Success Banner matching Mockup Page 3 */}
          {(activeContent.status === 'Selesai' || activeContent.status === 'Dievaluasi') && (
            <section className="rounded-3xl bg-[#E8B8B5]/65 border border-[#D49A96] p-5 sm:p-6 space-y-4">
              <div className="flex items-center gap-3.5">
                <span className="w-12 h-12 rounded-full bg-white/90 text-[#4A2C2D] flex items-center justify-center shrink-0">
                  <CheckCircle2 className="w-7 h-7 text-[#1E6B45]" />
                </span>
                <div>
                  <h2 className="font-display text-lg sm:text-xl font-extrabold text-[#4A2C2D]">
                    Kontenmu berhasil dipublikasikan dan dievaluasi!
                  </h2>
                  <p className="text-xs sm:text-sm text-[#633F40]">
                    Hasil evaluasi tersimpan dan otomatis menjadi referensi optimasi pada siklus
                    perencanaan konten berikutnya.
                  </p>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2.5">
                <button
                  type="button"
                  onClick={() => setShowSummaryModal((v) => !v)}
                  className="min-h-[40px] px-4 py-2 rounded-xl bg-white border border-[#DFC2B9] text-xs sm:text-sm font-semibold text-[#4A2C2D] hover:bg-[#FDF2EE]"
                >
                  {showSummaryModal ? 'Tutup Ringkasan' : 'Lihat Ringkasan'}
                </button>
                <button
                  type="button"
                  onClick={() => navigate('beranda')}
                  className="min-h-[40px] inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-white border border-[#DFC2B9] text-xs sm:text-sm font-semibold text-[#4A2C2D] hover:bg-[#FDF2EE]"
                >
                  <Home className="w-4 h-4" />
                  <span>Kembali ke Beranda</span>
                </button>
                <button
                  type="button"
                  onClick={() => createNewContent({ navigateTo: 'tujuan' })}
                  className="min-h-[40px] inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#704344] text-white text-xs sm:text-sm font-semibold hover:bg-[#583334]"
                >
                  <Plus className="w-4 h-4" />
                  <span>Buat Perencanaan Baru</span>
                </button>
              </div>
            </section>
          )}

          {/* Cycle Summary Card */}
          <section className="rounded-3xl bg-white/90 border border-[#EAD2CA] p-5 sm:p-6 shadow-xs space-y-4">
            <h2 className="font-display text-base font-bold text-[#4A2C2D]">
              Ringkasan Lengkap Siklus Konten
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 text-xs">
              <div className="rounded-2xl bg-[#FDF7F4] border border-[#EFE0DB] p-3.5">
                <p className="font-bold text-[#8D5B5C]">Tujuan Konten Awal</p>
                <p className="mt-1 font-semibold text-[#4A2C2D]">
                  {activeContent.goal.selectedGoals.join(', ') || '-'}
                </p>
                {activeContent.goal.kpi && (
                  <p className="mt-0.5 text-[#6E494A]">KPI: {activeContent.goal.kpi}</p>
                )}
              </div>

              <div className="rounded-2xl bg-[#FDF7F4] border border-[#EFE0DB] p-3.5">
                <p className="font-bold text-[#8D5B5C]">Target Audiens</p>
                <p className="mt-1 font-semibold text-[#4A2C2D]">
                  {activeContent.audience.category || '-'} ({activeContent.audience.ageRange || '-'})
                </p>
                <p className="mt-0.5 text-[#6E494A]">
                  {activeContent.audience.location || 'Lokasi fleksibel'}
                </p>
              </div>

              <div className="rounded-2xl bg-[#FDF7F4] border border-[#EFE0DB] p-3.5">
                <p className="font-bold text-[#8D5B5C]">Platform &amp; Waktu Publikasi</p>
                <p className="mt-1 font-semibold text-[#4A2C2D]">
                  {activeContent.platformConfig.platforms
                    .map((p) =>
                      getPlatformName(p, activeContent.platformConfig.customPlatformName)
                    )
                    .join(', ') || '-'}
                </p>
                <p className="mt-0.5 text-[#6E494A] tabular-nums">
                  {formatTanggalIndonesia(
                    activeContent.publication.actualPublishedDate ||
                      activeContent.publication.plannedDate
                  )}{' '}
                  ·{' '}
                  {activeContent.publication.actualPublishedTime ||
                    activeContent.publication.plannedTime}
                </p>
              </div>
            </div>

            {activeContent.monitoring && (
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-2">
                {[
                  { label: 'Views', val: activeContent.monitoring.views.toLocaleString('id-ID') },
                  { label: 'Likes', val: activeContent.monitoring.likes.toLocaleString('id-ID') },
                  {
                    label: 'Komentar & Share',
                    val: (
                      activeContent.monitoring.comments + activeContent.monitoring.shares
                    ).toLocaleString('id-ID'),
                  },
                  {
                    label: 'Engagement Rate',
                    val: `${activeContent.monitoring.engagementRate.toFixed(2)}%`,
                  },
                ].map((m) => (
                  <div
                    key={m.label}
                    className="rounded-2xl bg-[#E3F3EA]/65 border border-[#B7DEC7] px-3.5 py-2.5"
                  >
                    <p className="text-[11px] font-semibold text-[#256D49]">{m.label}</p>
                    <p className="text-lg font-extrabold text-[#185838] tabular-nums">{m.val}</p>
                  </div>
                ))}
              </div>
            )}

            {showSummaryModal && activeContent.evaluation && (
              <div className="rounded-2xl bg-[#FFF6E5] border border-[#E7CE98] p-4 text-xs sm:text-sm text-[#5C4406] space-y-1.5">
                <p className="font-bold">Ringkasan Catatan Evaluasi:</p>
                <p>
                  <strong>Berjalan baik:</strong> {activeContent.evaluation.whatWorkedWell}
                </p>
                <p>
                  <strong>Perlu ditingkatkan:</strong>{' '}
                  {activeContent.evaluation.whatNeedsImprovement || '-'}
                </p>
                <p>
                  <strong>Rekomendasi jadwal berikutnya:</strong>{' '}
                  {activeContent.evaluation.nextScheduleRecommendation}
                </p>
              </div>
            )}
          </section>

          {/* Evaluation Form */}
          <form
            onSubmit={(e) => {
              e.preventDefault();
              handleSave(true);
            }}
            className="rounded-3xl bg-white/90 border border-[#EAD2CA] p-5 sm:p-7 shadow-xs space-y-5"
          >
            <div className="flex items-center gap-2">
              <Sparkles className="w-5 h-5 text-[#704344]" />
              <h2 className="font-display text-base sm:text-lg font-bold text-[#4A2C2D]">
                Formulir Evaluasi &amp; Optimasi Jadwal
              </h2>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-bold text-[#4A2C2D] mb-1.5">
                  Hal yang Sudah Berjalan dengan Baik <span className="text-[#B94150]">*</span>
                </label>
                <textarea
                  rows={3}
                  value={whatWorkedWell}
                  onChange={(e) => setWhatWorkedWell(e.target.value)}
                  placeholder="Contoh: Hook visual di awal video dan CTA komentar menghasilkan diskusi aktif."
                  className="w-full rounded-xl border border-[#DFC2B9] bg-white px-3.5 py-2.5 text-sm"
                />
              </div>

              <div>
                <label className="block text-sm font-bold text-[#4A2C2D] mb-1.5">
                  Hal yang Perlu Ditingkatkan
                </label>
                <textarea
                  rows={3}
                  value={whatNeedsImprovement}
                  onChange={(e) => setWhatNeedsImprovement(e.target.value)}
                  placeholder="Contoh: Durasi video dapat dipersingkat agar retensi penonton lebih tinggi."
                  className="w-full rounded-xl border border-[#DFC2B9] bg-white px-3.5 py-2.5 text-sm"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-bold text-[#4A2C2D] mb-1.5">
                  Waktu Posting yang Dinilai Efektif
                </label>
                <input
                  type="text"
                  value={effectivePostingTime}
                  onChange={(e) => setEffectivePostingTime(e.target.value)}
                  placeholder="Contoh: Selasa & Kamis pukul 17.30 WIB"
                  className="w-full rounded-xl border border-[#DFC2B9] bg-white px-3.5 py-2.5 text-sm"
                />
              </div>

              <div>
                <label className="block text-sm font-bold text-[#4A2C2D] mb-1.5">
                  Platform dengan Performa Terbaik
                </label>
                <input
                  type="text"
                  value={bestPerformingPlatform}
                  onChange={(e) => setBestPerformingPlatform(e.target.value)}
                  placeholder="Contoh: Instagram Reels"
                  className="w-full rounded-xl border border-[#DFC2B9] bg-white px-3.5 py-2.5 text-sm"
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-bold text-[#4A2C2D] mb-1.5">
                Rekomendasi Jadwal Selanjutnya <span className="text-[#B94150]">*</span>
              </label>
              <textarea
                rows={2}
                value={nextScheduleRecommendation}
                onChange={(e) => setNextScheduleRecommendation(e.target.value)}
                placeholder="Contoh: Pertahankan jam tayang 17.00–18.00 WIB dan tingkatkan frekuensi Reels menjadi 3x seminggu."
                className="w-full rounded-xl border border-[#DFC2B9] bg-white px-3.5 py-2.5 text-sm"
              />
            </div>

            <div>
              <label className="block text-sm font-bold text-[#4A2C2D] mb-1.5">
                Catatan Tambahan
              </label>
              <textarea
                rows={2}
                value={additionalNotes}
                onChange={(e) => setAdditionalNotes(e.target.value)}
                placeholder="Catatan pendukung untuk tim atau siklus kampanye mendatang..."
                className="w-full rounded-xl border border-[#DFC2B9] bg-white px-3.5 py-2.5 text-sm"
              />
            </div>

            <div className="pt-4 border-t border-[#EFE0DB] flex flex-wrap items-center justify-between gap-3">
              <button
                type="button"
                onClick={() => navigate('monitoring', activeContent.id)}
                className="min-h-[42px] inline-flex items-center gap-2 rounded-xl border border-[#DFC2B9] bg-white hover:bg-[#FDF2EE] text-[#5A3435] px-4 py-2 text-sm font-semibold"
              >
                <ArrowLeft className="w-4 h-4" />
                <span>Kembali</span>
              </button>

              <div className="flex flex-wrap items-center gap-2.5">
                <button
                  type="button"
                  onClick={() => handleSave(false)}
                  className="min-h-[42px] inline-flex items-center gap-2 rounded-xl border border-[#D88F98] bg-[#FDF2EE] hover:bg-[#F5E1DA] text-[#704344] px-4 py-2 text-sm font-semibold"
                >
                  <Save className="w-4 h-4" />
                  <span>Simpan Evaluasi</span>
                </button>
                <button
                  type="submit"
                  className="min-h-[42px] inline-flex items-center gap-2 rounded-xl bg-[#1E6B45] hover:bg-[#175436] text-white px-5 py-2 text-sm font-semibold"
                >
                  <CheckCircle2 className="w-4 h-4" />
                  <span>Selesaikan Siklus Konten</span>
                </button>
              </div>
            </div>
          </form>
        </>
      )}
    </div>
  );
};
