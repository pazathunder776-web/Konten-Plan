import React, { useMemo, useState } from 'react';
import {
  ArrowRight,
  CalendarDays,
  ChevronRight,
  Clock,
  Layers,
  Plus,
  Target,
  Trash2,
  Users,
} from 'lucide-react';
import { useKontenPlan } from '../context/KontenPlanContext';
import { ContentItem, PageRoute } from '../types/kontenplan';
import {
  formatTanggalIndonesia,
  formatTanggalPendek,
  getPlatformName,
  getTimezoneShort,
} from '../constants/workflow';
import { PlatformIcon } from '../components/PlatformIcon';
import { StatusBadge } from '../components/StatusBadge';
import { ConfirmModal } from '../components/ConfirmModal';

export const BerandaPage: React.FC = () => {
  const { state, navigate, createNewContent, deleteContent, setActiveContentId } = useKontenPlan();
  const [deleteTarget, setDeleteTarget] = useState<ContentItem | null>(null);

  const summaryCounts = useMemo(() => {
    const contents = state.contents;
    return {
      direncanakan: contents.filter((c) => c.status === 'Draft' || c.status === 'Produksi').length,
      menungguReview: contents.filter(
        (c) => c.status === 'Menunggu Review' || c.status === 'Perlu Revisi'
      ).length,
      disetujui: contents.filter((c) => c.status === 'Disetujui').length,
      terjadwal: contents.filter((c) => c.status === 'Terjadwal').length,
      dipublikasikan: contents.filter((c) =>
        ['Dipublikasikan', 'Monitoring', 'Perlu Perbaikan', 'Dievaluasi', 'Selesai'].includes(
          c.status
        )
      ).length,
    };
  }, [state.contents]);

  const upcomingContents = useMemo(() => {
    return [...state.contents]
      .filter((c) => c.status === 'Terjadwal' || c.status === 'Disetujui')
      .sort((a, b) => {
        const da = `${a.publication.plannedDate || '9999-99-99'} ${a.publication.plannedTime || '23:59'}`;
        const db = `${b.publication.plannedDate || '9999-99-99'} ${b.publication.plannedTime || '23:59'}`;
        return da.localeCompare(db);
      })
      .slice(0, 5);
  }, [state.contents]);

  const mainMenuCards: {
    title: string;
    subtitle: string;
    route: PageRoute;
    icon: React.ReactNode;
  }[] = [
    {
      title: 'Tujuan Konten',
      subtitle: 'Tetapkan target kampanye, pesan utama & KPI',
      route: 'tujuan',
      icon: <Target className="w-7 h-7 text-[#5A3435]" />,
    },
    {
      title: 'Target Audiens',
      subtitle: 'Kenali profil, minat & kebutuhan audiensmu',
      route: 'audiens',
      icon: <Users className="w-7 h-7 text-[#5A3435]" />,
    },
    {
      title: 'Platform & Format',
      subtitle: 'Pilih kanal distribusi dan format kontennya',
      route: 'platform',
      icon: <Layers className="w-7 h-7 text-[#5A3435]" />,
    },
    {
      title: 'Frekuensi & Waktu Posting',
      subtitle: 'Atur ritme tayang dan jam publikasi optimal',
      route: 'frekuensi',
      icon: <Clock className="w-7 h-7 text-[#5A3435]" />,
    },
    {
      title: 'Content Calendar',
      subtitle: 'Kelola kalender jadwal konten secara visual',
      route: 'kalender',
      icon: <CalendarDays className="w-7 h-7 text-[#5A3435]" />,
    },
  ];

  const getNextActionForContent = (item: ContentItem): { label: string; route: PageRoute } => {
    switch (item.status) {
      case 'Draft':
        return { label: 'Lanjut Perencanaan / Produksi', route: 'produksi' };
      case 'Produksi':
      case 'Menunggu Review':
      case 'Perlu Revisi':
        return { label: 'Buka Produksi & Review', route: 'produksi' };
      case 'Disetujui':
      case 'Terjadwal':
        return { label: 'Buka Penjadwalan', route: 'penjadwalan' };
      case 'Dipublikasikan':
      case 'Monitoring':
        return { label: 'Buka Monitoring', route: 'monitoring' };
      case 'Perlu Perbaikan':
        return {
          label:
            item.correctiveActionHistory.length > 0
              ? 'Jadwalkan Ulang'
              : item.problemIdentification
              ? 'Tindakan Perbaikan'
              : 'Identifikasi Masalah',
          route:
            item.correctiveActionHistory.length > 0
              ? 'penjadwalan'
              : item.problemIdentification
              ? 'tindakan-perbaikan'
              : 'identifikasi-masalah',
        };
      case 'Dievaluasi':
      case 'Selesai':
        return { label: 'Lihat Evaluasi', route: 'evaluasi' };
    }
  };

  const handleOpenPlanningStep = (targetRoute: PageRoute) => {
    if (targetRoute === 'kalender') {
      navigate('kalender');
      return;
    }
    if (state.contents.length === 0) {
      createNewContent({ navigateTo: targetRoute });
      return;
    }
    navigate(targetRoute);
  };

  return (
    <div className="space-y-8">
      {/* Greeting Hero matching Mockup Page 1 */}
      <section className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
        <div>
          <h1 className="text-3xl sm:text-4xl font-extrabold text-[#4A2C2D] tracking-tight">
            Halo, {state.profile.name || 'Kreator'}!
          </h1>
          <p className="mt-1.5 text-base sm:text-lg text-[#6B4445]">
            Yuk, rencanakan konten terbaikmu hari ini.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={() => createNewContent({ navigateTo: 'tujuan' })}
            className="min-h-[44px] inline-flex items-center gap-2 rounded-2xl bg-[#704344] hover:bg-[#5B3536] text-white px-5 py-2.5 text-sm font-semibold shadow-sm transition-colors whitespace-nowrap"
          >
            <Plus className="w-4 h-4" />
            <span>Mulai Perencanaan Baru</span>
          </button>
          {state.contents.length > 0 && (
            <button
              type="button"
              onClick={() => navigate('produksi')}
              className="min-h-[44px] inline-flex items-center gap-2 rounded-2xl bg-white/90 hover:bg-[#FDF0EC] border border-[#E1C2B8] text-[#5B3536] px-4 py-2.5 text-sm font-semibold transition-colors whitespace-nowrap"
            >
              <span>Lanjut ke Produksi</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          )}
        </div>
      </section>

      {/* Main Split: 5 Mockup Menu Cards + Upcoming & Summary */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left: 5 Core Planning Cards (Mockup Page 1) */}
        <section className="lg:col-span-7 space-y-3" aria-label="Menu perencanaan konten">
          {mainMenuCards.map((card) => (
            <button
              key={card.route}
              type="button"
              onClick={() => handleOpenPlanningStep(card.route)}
              className="w-full kp-menu-card rounded-2xl px-5 py-4 flex items-center justify-between gap-4 text-left transition-transform active:scale-[0.99] border border-[#DCAEA9]/60"
            >
              <div className="flex items-center gap-4 min-w-0">
                <div className="w-12 h-12 rounded-2xl bg-[#FFF6F2]/75 flex items-center justify-center shrink-0">
                  {card.icon}
                </div>
                <div className="min-w-0">
                  <h2 className="font-display text-base sm:text-lg font-bold text-[#4A2C2D] truncate">
                    {card.title}
                  </h2>
                  <p className="text-xs sm:text-sm text-[#684041] truncate">{card.subtitle}</p>
                </div>
              </div>
              <ChevronRight className="w-5 h-5 text-[#5A3435] shrink-0" />
            </button>
          ))}
        </section>

        {/* Right: Summary Stats + Jadwal Konten Terdekat */}
        <div className="lg:col-span-5 space-y-6">
          {/* Ringkasan Aktivitas Konten */}
          <section className="rounded-3xl bg-white/85 border border-[#EAD2CA] p-5 shadow-xs">
            <div className="flex items-center justify-between gap-2 mb-4">
              <h2 className="font-display text-base font-bold text-[#4A2C2D]">
                Ringkasan Aktivitas Konten
              </h2>
              <span className="text-xs font-medium text-[#8D5B5C] tabular-nums">
                Total: {state.contents.length} konten
              </span>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-2 gap-3">
              {[
                { label: 'Direncanakan & Produksi', value: summaryCounts.direncanakan },
                { label: 'Menunggu Review / Revisi', value: summaryCounts.menungguReview },
                { label: 'Disetujui (ACC)', value: summaryCounts.disetujui },
                { label: 'Terjadwal', value: summaryCounts.terjadwal },
                { label: 'Dipublikasikan & Evaluasi', value: summaryCounts.dipublikasikan },
              ].map((stat) => (
                <div
                  key={stat.label}
                  className="rounded-2xl bg-[#FDF6F3] border border-[#EFE0DB] px-3.5 py-3"
                >
                  <p className="text-2xl font-extrabold text-[#5A3435] tabular-nums">
                    {stat.value}
                  </p>
                  <p className="mt-0.5 text-xs text-[#785152] leading-snug">{stat.label}</p>
                </div>
              ))}
            </div>
          </section>

          {/* Jadwal Konten Terdekat (Mockup Page 1 bottom card style) */}
          <section className="rounded-3xl bg-[#F4CDC8]/65 border border-[#E4B8B2] p-5 shadow-xs">
            <div className="flex items-center justify-between gap-2 mb-3.5">
              <h2 className="font-display text-base font-bold text-[#4A2C2D]">
                Jadwal Konten Terdekat
              </h2>
              <button
                type="button"
                onClick={() => navigate('kalender')}
                className="text-xs font-semibold text-[#704344] hover:underline whitespace-nowrap"
              >
                Lihat Kalender
              </button>
            </div>

            {upcomingContents.length === 0 ? (
              <div className="rounded-2xl bg-white/75 border border-[#E8CEC6] p-4 text-center">
                <p className="text-xs sm:text-sm text-[#6E494A]">
                  Belum ada konten yang terjadwal. Selesaikan tahap perencanaan, produksi, dan
                  approval ACC untuk menjadwalkan konten.
                </p>
              </div>
            ) : (
              <div className="space-y-2.5">
                {upcomingContents.map((item) => {
                  const datePart = formatTanggalPendek(item.publication.plannedDate);
                  const primaryPlatform = item.platformConfig.platforms[0] || 'instagram';
                  const firstFormat =
                    item.platformConfig.formatsByPlatform[primaryPlatform]?.[0] ||
                    getPlatformName(primaryPlatform, item.platformConfig.customPlatformName);
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => {
                        setActiveContentId(item.id);
                        navigate(item.status === 'Terjadwal' ? 'penjadwalan' : 'penjadwalan', item.id);
                      }}
                      className="w-full rounded-2xl bg-[#F8DCD8] hover:bg-[#F5D2CD] border border-[#E2B9B4] px-4 py-3 flex items-center justify-between gap-3 text-left transition-colors"
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <div className="w-11 text-center shrink-0">
                          <p className="text-lg font-extrabold text-[#4A2C2D] leading-none tabular-nums">
                            {datePart.day}
                          </p>
                          <p className="text-xs font-bold text-[#6E494A] mt-0.5">{datePart.month}</p>
                        </div>
                        <PlatformIcon platform={primaryPlatform} size={36} className="shrink-0" />
                        <div className="min-w-0">
                          <p className="text-sm font-bold text-[#4A2C2D] truncate">
                            {item.title || firstFormat}
                          </p>
                          <p className="text-xs text-[#6E494A] tabular-nums">
                            {item.publication.plannedTime || '17:00'}{' '}
                            {getTimezoneShort(item.publication.timezone)}
                          </p>
                        </div>
                      </div>
                      <StatusBadge status={item.status} compact />
                    </button>
                  );
                })}
              </div>
            )}
          </section>
        </div>
      </div>

      {/* Daftar Seluruh Konten & Posisi Alur Kerja */}
      <section className="rounded-3xl bg-white/85 border border-[#EAD2CA] p-5 sm:p-6 shadow-xs">
        <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
          <div>
            <h2 className="font-display text-lg font-bold text-[#4A2C2D]">
              Daftar Konten &amp; Status Siklus
            </h2>
            <p className="text-xs sm:text-sm text-[#785152]">
              Klik konten untuk melanjutkan tahapan yang sesuai dengan alur Penjadwalan Konten Optimal.
            </p>
          </div>
          <button
            type="button"
            onClick={() => createNewContent({ navigateTo: 'tujuan' })}
            className="inline-flex items-center gap-1.5 rounded-xl bg-[#FDF2EE] border border-[#DFC2B9] hover:bg-[#F5E1DA] text-[#5A3435] px-3.5 py-2 text-xs font-semibold transition-colors whitespace-nowrap"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Tambah Konten</span>
          </button>
        </div>

        {state.contents.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-[#DFC2B9] bg-[#FDF7F4] p-8 text-center">
            <p className="text-sm font-semibold text-[#5A3435]">
              Belum ada rencana konten yang tersimpan.
            </p>
            <p className="mt-1 text-xs sm:text-sm text-[#845C5D] max-w-md mx-auto">
              Mulai dengan menentukan Tujuan Konten, Target Audiens, Platform &amp; Format, lalu
              lanjutkan hingga produksi dan monitoring performa.
            </p>
            <button
              type="button"
              onClick={() => createNewContent({ navigateTo: 'tujuan' })}
              className="mt-4 inline-flex items-center gap-2 rounded-xl bg-[#704344] hover:bg-[#593435] text-white px-4 py-2.5 text-sm font-semibold transition-colors"
            >
              <Plus className="w-4 h-4" />
              <span>Buat Perencanaan Pertama</span>
            </button>
          </div>
        ) : (
          <div className="divide-y divide-[#F2E3DD]">
            {state.contents.map((item) => {
              const nextAction = getNextActionForContent(item);
              const primaryPlatform = item.platformConfig.platforms[0];
              const isSelected = state.activeContentId === item.id;
              return (
                <div
                  key={item.id}
                  className={`py-3.5 px-3 rounded-xl transition-colors flex flex-col sm:flex-row sm:items-center justify-between gap-3 ${
                    isSelected ? 'bg-[#FDF4F0]' : 'hover:bg-[#FDF8F6]'
                  }`}
                >
                  <div className="flex items-start sm:items-center gap-3 min-w-0">
                    {primaryPlatform ? (
                      <PlatformIcon platform={primaryPlatform} size={36} className="shrink-0" />
                    ) : (
                      <div className="w-9 h-9 rounded-xl bg-[#EFE0DB] text-[#704344] flex items-center justify-center text-xs font-bold shrink-0">
                        KP
                      </div>
                    )}
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="font-display text-sm sm:text-base font-bold text-[#4A2C2D] truncate">
                          {item.title || item.goal.campaignTheme || 'Konten Tanpa Judul'}
                        </span>
                        <StatusBadge status={item.status} compact />
                      </div>
                      <div className="mt-0.5 flex flex-wrap items-center gap-2 text-xs text-[#7B5556] tabular-nums">
                        <span className="font-mono text-[11px]">{item.id}</span>
                        <span aria-hidden="true">·</span>
                        <span>
                          {item.platformConfig.platforms.length > 0
                            ? item.platformConfig.platforms
                                .map((p) =>
                                  getPlatformName(p, item.platformConfig.customPlatformName)
                                )
                                .join(', ')
                            : 'Platform belum dipilih'}
                        </span>
                        <span aria-hidden="true">·</span>
                        <span>
                          {item.publication.plannedDate
                            ? `${formatTanggalIndonesia(item.publication.plannedDate)} (${
                                item.publication.plannedTime || '17:00'
                              })`
                            : 'Jadwal belum diatur'}
                        </span>
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center gap-2 shrink-0 self-end sm:self-center">
                    <button
                      type="button"
                      onClick={() => navigate(nextAction.route, item.id)}
                      className="min-h-[38px] inline-flex items-center gap-1.5 rounded-xl bg-[#704344] hover:bg-[#593435] text-white px-3.5 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap"
                    >
                      <span>{nextAction.label}</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => setDeleteTarget(item)}
                      className="min-h-[38px] min-w-[38px] rounded-xl border border-[#E7CDC5] text-[#9C2B39] hover:bg-[#FCE2E4] flex items-center justify-center transition-colors"
                      title="Hapus konten"
                      aria-label={`Hapus ${item.title || item.id}`}
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>

      <ConfirmModal
        open={Boolean(deleteTarget)}
        title="Hapus Konten?"
        description={`Apakah Anda yakin ingin menghapus "${
          deleteTarget?.title || deleteTarget?.goal.campaignTheme || deleteTarget?.id
        }"? Data perencanaan, file unggahan, jadwal, dan monitoring konten ini akan dihapus permanen.`}
        confirmLabel="Ya, Hapus"
        onCancel={() => setDeleteTarget(null)}
        onConfirm={async () => {
          if (deleteTarget) {
            await deleteContent(deleteTarget.id);
            setDeleteTarget(null);
          }
        }}
      />
    </div>
  );
};
