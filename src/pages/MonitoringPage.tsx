import React, { useEffect, useMemo, useState } from 'react';
import {
  AlertTriangle,
  BarChart3,
  CheckCircle2,
  Save,
  Search,
  Send,
  TrendingUp,
  Wrench,
  XCircle,
} from 'lucide-react';
import { useKontenPlan } from '../context/KontenPlanContext';
import {
  CONTENT_TYPES,
  formatTanggalIndonesia,
  getPlatformName,
  PLATFORM_OPTIONS,
} from '../constants/workflow';
import { PlatformId } from '../types/kontenplan';
import { StatusBadge } from '../components/StatusBadge';
import { PlatformIcon } from '../components/PlatformIcon';

export const MonitoringPage: React.FC = () => {
  const {
    state,
    activeContent,
    setActiveContentId,
    saveMonitoringMetrics,
    submitMonitoringDecision,
    navigate,
    showToast,
  } = useKontenPlan();

  // Filters
  const [filterDate, setFilterDate] = useState('');
  const [filterPlatform, setFilterPlatform] = useState<PlatformId | 'semua'>('semua');
  const [filterQuery, setFilterQuery] = useState('');
  const [filterContentType, setFilterContentType] = useState('semua');

  // Eligible contents (already published or beyond)
  const publishedContents = useMemo(() => {
    return state.contents.filter((c) =>
      ['Dipublikasikan', 'Monitoring', 'Perlu Perbaikan', 'Dievaluasi', 'Selesai'].includes(
        c.status
      )
    );
  }, [state.contents]);

  const filteredContents = useMemo(() => {
    return publishedContents.filter((c) => {
      const pubDate = c.publication.actualPublishedDate || c.publication.plannedDate;
      if (filterDate && pubDate !== filterDate) return false;
      if (filterPlatform !== 'semua' && !c.platformConfig.platforms.includes(filterPlatform)) {
        return false;
      }
      if (
        filterContentType !== 'semua' &&
        c.platformConfig.contentType !== filterContentType
      ) {
        return false;
      }
      if (filterQuery.trim()) {
        const q = filterQuery.toLowerCase();
        const titleMatch = (c.title || '').toLowerCase().includes(q);
        const themeMatch = (c.goal.campaignTheme || '').toLowerCase().includes(q);
        if (!titleMatch && !themeMatch) return false;
      }
      return true;
    });
  }, [publishedContents, filterDate, filterPlatform, filterContentType, filterQuery]);

  const monitoredContents = useMemo(
    () => filteredContents.filter((c) => c.monitoring !== null),
    [filteredContents]
  );

  // Selected content for metric entry
  const selectedItem = useMemo(() => {
    if (activeContent && publishedContents.some((c) => c.id === activeContent.id)) {
      return activeContent;
    }
    return publishedContents[0] || null;
  }, [activeContent, publishedContents]);

  const [views, setViews] = useState<string>('0');
  const [likes, setLikes] = useState<string>('0');
  const [comments, setComments] = useState<string>('0');
  const [shares, setShares] = useState<string>('0');
  const [saves, setSaves] = useState<string>('0');
  const [reach, setReach] = useState<string>('0');
  const [targetViews, setTargetViews] = useState<string>('');
  const [targetER, setTargetER] = useState<string>('');

  useEffect(() => {
    if (!selectedItem) return;
    const m = selectedItem.monitoring;
    setViews(m ? String(m.views) : '0');
    setLikes(m ? String(m.likes) : '0');
    setComments(m ? String(m.comments) : '0');
    setShares(m ? String(m.shares) : '0');
    setSaves(m ? String(m.saves) : '0');
    setReach(m ? String(m.reach) : '0');
    setTargetViews(m?.targetViews ? String(m.targetViews) : '');
    setTargetER(m?.targetEngagementRate ? String(m.targetEngagementRate) : '');
  }, [selectedItem?.id]);

  const liveMetrics = useMemo(() => {
    const v = Math.max(0, Number(views) || 0);
    const l = Math.max(0, Number(likes) || 0);
    const cm = Math.max(0, Number(comments) || 0);
    const sh = Math.max(0, Number(shares) || 0);
    const sv = Math.max(0, Number(saves) || 0);
    const rc = Math.max(0, Number(reach) || 0);
    const denom = rc > 0 ? rc : v;
    const totalEng = l + cm + sh + sv;
    const er = denom > 0 ? Number(((totalEng / denom) * 100).toFixed(2)) : 0;
    return { v, l, cm, sh, sv, rc, totalEng, er };
  }, [views, likes, comments, shares, saves, reach]);

  const handleSaveMetrics = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedItem) return;
    const res = saveMonitoringMetrics(selectedItem.id, {
      views: liveMetrics.v,
      likes: liveMetrics.l,
      comments: liveMetrics.cm,
      shares: liveMetrics.sh,
      saves: liveMetrics.sv,
      reach: liveMetrics.rc,
      targetViews: targetViews ? Number(targetViews) : undefined,
      targetEngagementRate: targetER ? Number(targetER) : undefined,
      decision: selectedItem.monitoring?.decision ?? null,
    });
    if (!res.ok && res.error) showToast(res.error, 'error');
  };

  // Chart datasets derived 100% from real saved user data
  const platformStats = useMemo(() => {
    const map: Record<string, { label: string; views: number; erSum: number; count: number }> = {};
    for (const c of monitoredContents) {
      const m = c.monitoring!;
      for (const p of c.platformConfig.platforms) {
        const label = getPlatformName(p, c.platformConfig.customPlatformName);
        if (!map[label]) map[label] = { label, views: 0, erSum: 0, count: 0 };
        map[label].views += m.views;
        map[label].erSum += m.engagementRate;
        map[label].count += 1;
      }
    }
    return Object.values(map).map((x) => ({
      ...x,
      avgEr: x.count > 0 ? Number((x.erSum / x.count).toFixed(2)) : 0,
    }));
  }, [monitoredContents]);

  const timelineStats = useMemo(() => {
    return [...monitoredContents]
      .sort((a, b) => {
        const da = a.publication.actualPublishedDate || a.publication.plannedDate || '';
        const db = b.publication.actualPublishedDate || b.publication.plannedDate || '';
        return da.localeCompare(db);
      })
      .map((c) => ({
        id: c.id,
        label: (c.title || c.id).slice(0, 14),
        date: c.publication.actualPublishedDate || c.publication.plannedDate || '-',
        er: c.monitoring!.engagementRate,
        views: c.monitoring!.views,
      }));
  }, [monitoredContents]);

  const timeOfDayStats = useMemo(() => {
    const map: Record<string, { hour: string; totalViews: number; erSum: number; count: number }> =
      {};
    for (const c of monitoredContents) {
      const rawTime = c.publication.actualPublishedTime || c.publication.plannedTime || '17:00';
      const hourBucket = `${rawTime.slice(0, 2)}:00`;
      if (!map[hourBucket]) {
        map[hourBucket] = { hour: hourBucket, totalViews: 0, erSum: 0, count: 0 };
      }
      map[hourBucket].totalViews += c.monitoring!.views;
      map[hourBucket].erSum += c.monitoring!.engagementRate;
      map[hourBucket].count += 1;
    }
    return Object.values(map)
      .sort((a, b) => a.hour.localeCompare(b.hour))
      .map((x) => ({
        ...x,
        avgEr: x.count > 0 ? Number((x.erSum / x.count).toFixed(2)) : 0,
      }));
  }, [monitoredContents]);

  const maxContentViews = useMemo(
    () => Math.max(1, ...monitoredContents.map((c) => c.monitoring?.views || 0)),
    [monitoredContents]
  );
  const maxPlatformViews = useMemo(
    () => Math.max(1, ...platformStats.map((p) => p.views)),
    [platformStats]
  );
  const maxTimeViews = useMemo(
    () => Math.max(1, ...timeOfDayStats.map((t) => t.totalViews)),
    [timeOfDayStats]
  );
  const maxTimelineEr = useMemo(
    () => Math.max(1, ...timelineStats.map((t) => t.er)),
    [timelineStats]
  );

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-[#4A2C2D]">
            Publikasi &amp; Monitoring Performa
          </h1>
          <p className="text-xs sm:text-sm text-[#6E494A]">
            Pantau performa dan lakukan perbaikan jika diperlukan, atau lanjutkan ke evaluasi jadwal.
          </p>
        </div>
      </div>

      {/* Visual Step Rail matching Mockup Page 3 */}
      <section className="rounded-3xl bg-white/85 border border-[#EAD2CA] p-4 sm:p-5 shadow-xs">
        <div className="grid grid-cols-2 sm:grid-cols-5 gap-2.5">
          {[
            {
              label: 'Penjadwalan dan Publikasi',
              icon: Send,
              route: 'penjadwalan' as const,
              active: false,
            },
            {
              label: 'Monitoring performa konten',
              icon: BarChart3,
              route: 'monitoring' as const,
              active: true,
            },
            {
              label: 'Identifikasi Masalah',
              icon: AlertTriangle,
              route: 'identifikasi-masalah' as const,
              active: selectedItem?.status === 'Perlu Perbaikan',
            },
            {
              label: 'Tindakan Perbaikan',
              icon: Wrench,
              route: 'tindakan-perbaikan' as const,
              active: false,
            },
            {
              label: 'Evaluasi dan Optimasi Jadwal',
              icon: CheckCircle2,
              route: 'evaluasi' as const,
              active:
                selectedItem?.status === 'Dievaluasi' || selectedItem?.status === 'Selesai',
            },
          ].map((step) => {
            const Icon = step.icon;
            return (
              <button
                key={step.label}
                type="button"
                onClick={() => navigate(step.route, selectedItem?.id)}
                className={`rounded-2xl px-3 py-2.5 flex items-center gap-2.5 text-left border transition-colors ${
                  step.active
                    ? 'bg-[#E8B8B5] border-[#C98E8A] text-[#4A2C2D] font-bold'
                    : 'bg-[#FDF7F4] border-[#EFE0DB] text-[#6E494A] hover:bg-[#F5E4DF]'
                }`}
              >
                <span className="w-8 h-8 rounded-full bg-white/85 flex items-center justify-center shrink-0 text-[#5A3435]">
                  <Icon className="w-4 h-4" />
                </span>
                <span className="text-[11px] sm:text-xs leading-tight">{step.label}</span>
              </button>
            );
          })}
        </div>
      </section>

      {/* Empty State if no published contents */}
      {publishedContents.length === 0 ? (
        <section className="rounded-3xl bg-white/90 border border-[#EAD2CA] p-10 text-center space-y-4">
          <BarChart3 className="w-12 h-12 text-[#BA6D77] mx-auto" />
          <div className="max-w-md mx-auto space-y-1.5">
            <h2 className="font-display text-lg font-bold text-[#4A2C2D]">
              Belum Ada Konten Dipublikasikan
            </h2>
            <p className="text-sm text-[#6E494A]">
              Belum ada data monitoring. Mulai masukkan performa konten yang sudah dipublikasikan.
            </p>
          </div>
          <button
            type="button"
            onClick={() => navigate('penjadwalan')}
            className="inline-flex items-center gap-2 rounded-xl bg-[#704344] hover:bg-[#583334] text-white px-5 py-2.5 text-sm font-semibold"
          >
            <span>Buka Penjadwalan &amp; Publikasi</span>
          </button>
        </section>
      ) : (
        <>
          {/* Filter Bar */}
          <section className="rounded-2xl bg-white/90 border border-[#EAD2CA] p-4 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
            <div className="relative">
              <Search className="w-4 h-4 text-[#8D5B5C] absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={filterQuery}
                onChange={(e) => setFilterQuery(e.target.value)}
                placeholder="Cari nama konten..."
                aria-label="Filter nama konten"
                className="w-full rounded-xl border border-[#DFC2B9] bg-white pl-9 pr-3 py-2 text-xs sm:text-sm"
              />
            </div>

            <input
              type="date"
              value={filterDate}
              onChange={(e) => setFilterDate(e.target.value)}
              aria-label="Filter tanggal publikasi"
              className="w-full rounded-xl border border-[#DFC2B9] bg-white px-3 py-2 text-xs sm:text-sm tabular-nums"
            />

            <select
              value={filterPlatform}
              onChange={(e) => setFilterPlatform(e.target.value as PlatformId | 'semua')}
              aria-label="Filter platform"
              className="w-full rounded-xl border border-[#DFC2B9] bg-white px-3 py-2 text-xs sm:text-sm"
            >
              <option value="semua">Semua Platform</option>
              {PLATFORM_OPTIONS.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.name}
                </option>
              ))}
            </select>

            <select
              value={filterContentType}
              onChange={(e) => setFilterContentType(e.target.value)}
              aria-label="Filter jenis konten"
              className="w-full rounded-xl border border-[#DFC2B9] bg-white px-3 py-2 text-xs sm:text-sm"
            >
              <option value="semua">Semua Jenis Konten</option>
              {CONTENT_TYPES.map((t) => (
                <option key={t} value={t}>
                  {t}
                </option>
              ))}
            </select>
          </section>

          {/* Split: Published Content List + Manual Input Form */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            {/* Left: Published Contents */}
            <section className="lg:col-span-5 rounded-3xl bg-white/90 border border-[#EAD2CA] p-5 space-y-3">
              <h2 className="font-display text-base font-bold text-[#4A2C2D]">
                Konten Dipublikasikan ({filteredContents.length})
              </h2>
              {filteredContents.length === 0 ? (
                <p className="text-xs text-[#8D5B5C] py-4">
                  Tidak ada konten yang cocok dengan filter yang dipilih.
                </p>
              ) : (
                <div className="space-y-2.5">
                  {filteredContents.map((item) => {
                    const active = selectedItem?.id === item.id;
                    const primaryPlatform = item.platformConfig.platforms[0] || 'instagram';
                    return (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => setActiveContentId(item.id)}
                        className={`w-full text-left rounded-2xl border p-3.5 transition-colors space-y-2 ${
                          active
                            ? 'bg-[#FDF1ED] border-[#704344]'
                            : 'bg-[#FDF8F6] border-[#EFE0DB] hover:bg-[#FAF0EC]'
                        }`}
                      >
                        <div className="flex items-start justify-between gap-2">
                          <div className="flex items-center gap-2.5 min-w-0">
                            <PlatformIcon platform={primaryPlatform} size={30} className="shrink-0" />
                            <div className="min-w-0">
                              <p className="text-sm font-bold text-[#4A2C2D] truncate">
                                {item.title || item.goal.campaignTheme || item.id}
                              </p>
                              <p className="text-[11px] text-[#785152] tabular-nums">
                                {formatTanggalIndonesia(
                                  item.publication.actualPublishedDate ||
                                    item.publication.plannedDate
                                )}
                              </p>
                            </div>
                          </div>
                          <StatusBadge status={item.status} compact />
                        </div>

                        {item.monitoring ? (
                          <div className="grid grid-cols-3 gap-2 pt-2 border-t border-[#EFE0DB] text-[11px] tabular-nums">
                            <div>
                              <span className="text-[#8D5B5C] block">Views</span>
                              <span className="font-bold text-[#4A2C2D]">
                                {item.monitoring.views.toLocaleString('id-ID')}
                              </span>
                            </div>
                            <div>
                              <span className="text-[#8D5B5C] block">Likes</span>
                              <span className="font-bold text-[#4A2C2D]">
                                {item.monitoring.likes.toLocaleString('id-ID')}
                              </span>
                            </div>
                            <div>
                              <span className="text-[#8D5B5C] block">ER</span>
                              <span className="font-bold text-[#4A2C2D]">
                                {item.monitoring.engagementRate.toFixed(2)}%
                              </span>
                            </div>
                          </div>
                        ) : (
                          <p className="text-[11px] text-[#9C2B39] font-medium">
                            Data performa belum dimasukkan
                          </p>
                        )}
                      </button>
                    );
                  })}
                </div>
              )}
            </section>

            {/* Right: Manual Metrics Entry & ACC / NON ACC Decision */}
            <section className="lg:col-span-7 rounded-3xl bg-white/90 border border-[#EAD2CA] p-5 sm:p-6 space-y-5">
              {selectedItem ? (
                <>
                  <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-[#EFE0DB]">
                    <div>
                      <p className="text-xs font-semibold text-[#8D5B5C]">
                        Input &amp; Pembaruan Performa Konten
                      </p>
                      <h2 className="font-display text-lg font-bold text-[#4A2C2D]">
                        {selectedItem.title || selectedItem.goal.campaignTheme || selectedItem.id}
                      </h2>
                    </div>
                    <StatusBadge status={selectedItem.status} />
                  </div>

                  <form onSubmit={handleSaveMetrics} className="space-y-4">
                    <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                      {[
                        { label: 'Jumlah Views', val: views, set: setViews },
                        { label: 'Jumlah Likes', val: likes, set: setLikes },
                        { label: 'Jumlah Komentar', val: comments, set: setComments },
                        { label: 'Jumlah Shares', val: shares, set: setShares },
                        { label: 'Jumlah Saves', val: saves, set: setSaves },
                        { label: 'Reach (Opsional)', val: reach, set: setReach },
                      ].map((field) => (
                        <div key={field.label}>
                          <label className="block text-xs font-bold text-[#4A2C2D] mb-1">
                            {field.label}
                          </label>
                          <input
                            type="number"
                            min={0}
                            value={field.val}
                            onChange={(e) => field.set(e.target.value)}
                            className="w-full rounded-xl border border-[#DFC2B9] bg-white px-3 py-2 text-sm tabular-nums"
                          />
                        </div>
                      ))}
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                      <div>
                        <label className="block text-xs font-bold text-[#4A2C2D] mb-1">
                          Target Views (Opsional)
                        </label>
                        <input
                          type="number"
                          min={0}
                          value={targetViews}
                          onChange={(e) => setTargetViews(e.target.value)}
                          placeholder="Contoh: 5000"
                          className="w-full rounded-xl border border-[#DFC2B9] bg-white px-3 py-2 text-sm tabular-nums"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-bold text-[#4A2C2D] mb-1">
                          Target Engagement Rate (%)
                        </label>
                        <input
                          type="number"
                          min={0}
                          step="0.1"
                          value={targetER}
                          onChange={(e) => setTargetER(e.target.value)}
                          placeholder="Contoh: 4.5"
                          className="w-full rounded-xl border border-[#DFC2B9] bg-white px-3 py-2 text-sm tabular-nums"
                        />
                      </div>
                      <div className="rounded-xl bg-[#FDF6F3] border border-[#EAD4CC] px-3.5 py-2 flex flex-col justify-center">
                        <span className="text-[11px] font-semibold text-[#7D5758]">
                          Engagement Rate Terhitung
                        </span>
                        <span className="text-lg font-extrabold text-[#4A2C2D] tabular-nums">
                          {liveMetrics.er.toFixed(2)}%
                        </span>
                      </div>
                    </div>

                    <div className="flex justify-end">
                      <button
                        type="submit"
                        className="min-h-[42px] inline-flex items-center gap-2 rounded-xl bg-[#704344] hover:bg-[#583334] text-white px-5 py-2 text-sm font-semibold transition-colors"
                      >
                        <Save className="w-4 h-4" />
                        <span>Simpan Data Performa</span>
                      </button>
                    </div>
                  </form>

                  {/* Decision Section: ACC vs NON ACC */}
                  <div className="pt-4 border-t border-[#EFE0DB] space-y-3">
                    <div>
                      <h3 className="font-display text-sm font-bold text-[#4A2C2D]">
                        Keputusan Hasil Monitoring
                      </h3>
                      <p className="text-xs text-[#785152]">
                        Tentukan apakah performa konten sudah memenuhi target yang diharapkan.
                      </p>
                    </div>

                    {!selectedItem.monitoring ? (
                      <p className="text-xs text-[#9C2B39] font-medium">
                        Simpan data performa terlebih dahulu sebelum mengambil keputusan ACC / NON ACC.
                      </p>
                    ) : (
                      <div className="flex flex-wrap items-center gap-3">
                        <button
                          type="button"
                          onClick={() => submitMonitoringDecision(selectedItem.id, 'NON ACC')}
                          className="min-h-[44px] inline-flex items-center gap-2 rounded-xl border border-[#C43E4E] bg-[#FCE2E4] hover:bg-[#F8CDD1] text-[#8E2431] px-4 py-2 text-xs sm:text-sm font-bold transition-colors"
                        >
                          <XCircle className="w-4 h-4" />
                          <span>NON ACC — Identifikasi Masalah</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => submitMonitoringDecision(selectedItem.id, 'ACC')}
                          className="min-h-[44px] inline-flex items-center gap-2 rounded-xl bg-[#1E6B45] hover:bg-[#175436] text-white px-5 py-2 text-xs sm:text-sm font-bold transition-colors"
                        >
                          <CheckCircle2 className="w-4 h-4" />
                          <span>ACC — Evaluasi &amp; Optimasi Jadwal</span>
                        </button>
                      </div>
                    )}
                  </div>
                </>
              ) : null}
            </section>
          </div>

          {/* 4 Charts Section (strictly from real user-entered data) */}
          <section className="space-y-4">
            <div className="flex items-center gap-2">
              <TrendingUp className="w-5 h-5 text-[#704344]" />
              <h2 className="font-display text-lg font-bold text-[#4A2C2D]">
                Visualisasi Grafik Performa
              </h2>
            </div>

            {monitoredContents.length === 0 ? (
              <div className="rounded-3xl bg-white/85 border border-dashed border-[#DFC2B9] p-8 text-center text-sm text-[#7D5758]">
                Belum ada data monitoring. Mulai masukkan performa konten yang sudah dipublikasikan.
              </div>
            ) : (
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {/* Chart 1: Perbandingan Performa Antar Konten */}
                <div className="rounded-3xl bg-white/90 border border-[#EAD2CA] p-5 space-y-4">
                  <div>
                    <h3 className="font-display text-sm font-bold text-[#4A2C2D]">
                      1. Perbandingan Performa antar Konten (Views)
                    </h3>
                    <p className="text-xs text-[#7D5758]">
                      Berdasarkan angka views aktual yang dimasukkan pengguna.
                    </p>
                  </div>
                  <div className="space-y-3">
                    {monitoredContents.map((c) => {
                      const v = c.monitoring!.views;
                      const pct = Math.max(4, Math.round((v / maxContentViews) * 100));
                      return (
                        <div key={c.id} className="space-y-1">
                          <div className="flex items-center justify-between text-xs">
                            <span className="font-semibold text-[#4A2C2D] truncate max-w-[65%]">
                              {c.title || c.id}
                            </span>
                            <span className="font-mono font-semibold text-[#704344] tabular-nums">
                              {v.toLocaleString('id-ID')} views ·{' '}
                              {c.monitoring!.engagementRate.toFixed(1)}% ER
                            </span>
                          </div>
                          <div className="h-3 rounded-full bg-[#F5E6E1] overflow-hidden">
                            <div
                              className="h-full rounded-full bg-[#D88F98]"
                              style={{ width: `${pct}%` }}
                            />
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>

                {/* Chart 2: Performa Berdasarkan Platform */}
                <div className="rounded-3xl bg-white/90 border border-[#EAD2CA] p-5 space-y-4">
                  <div>
                    <h3 className="font-display text-sm font-bold text-[#4A2C2D]">
                      2. Performa Berdasarkan Platform
                    </h3>
                    <p className="text-xs text-[#7D5758]">
                      Total views dan rata-rata engagement rate tiap platform.
                    </p>
                  </div>
                  <div className="space-y-3">
                    {platformStats.map((ps) => {
                      const pct = Math.max(4, Math.round((ps.views / maxPlatformViews) * 100));
                      return (
                        <div key={ps.label} className="space-y-1">
                          <div className="flex items-center justify-between text-xs">
                            <span className="font-semibold text-[#4A2C2D]">
                              {ps.label} ({ps.count} konten)
                            </span>
                            <span className="font-mono font-semibold text-[#704344] tabular-nums">
                              {ps.views.toLocaleString('id-ID')} views · {ps.avgEr}% ER
                            </span>
                          </div>
                          <div className="h-3 rounded-full bg-[#F5E6E1] overflow-hidden">
                            <div
                              className="h-full rounded-full bg-[#704344]"
                              style={{ width: `${pct}%` }}
                            />
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>

                {/* Chart 3: Perkembangan Engagement */}
                <div className="rounded-3xl bg-white/90 border border-[#EAD2CA] p-5 space-y-4">
                  <div>
                    <h3 className="font-display text-sm font-bold text-[#4A2C2D]">
                      3. Perkembangan Engagement Rate (%)
                    </h3>
                    <p className="text-xs text-[#7D5758]">
                      Urutan kronologis berdasarkan tanggal publikasi konten.
                    </p>
                  </div>
                  {timelineStats.length === 1 ? (
                    <div className="rounded-2xl bg-[#FDF7F4] p-4 flex items-center justify-between">
                      <div>
                        <p className="text-xs font-semibold text-[#4A2C2D]">
                          {timelineStats[0].label} ({timelineStats[0].date})
                        </p>
                        <p className="text-[11px] text-[#7D5758]">
                          Tambahkan lebih banyak konten termonitor untuk melihat garis tren.
                        </p>
                      </div>
                      <span className="text-xl font-extrabold text-[#704344] tabular-nums">
                        {timelineStats[0].er}%
                      </span>
                    </div>
                  ) : (
                    <div className="w-full overflow-x-auto">
                      <svg viewBox="0 0 420 150" className="w-full h-40">
                        <line x1="28" y1="120" x2="400" y2="120" stroke="#EAD2CA" strokeWidth="1" />
                        <line x1="28" y1="20" x2="28" y2="120" stroke="#EAD2CA" strokeWidth="1" />
                        <polyline
                          fill="none"
                          stroke="#BA6D77"
                          strokeWidth="2.5"
                          points={timelineStats
                            .map((pt, idx) => {
                              const x =
                                40 +
                                (idx / Math.max(1, timelineStats.length - 1)) * (380 - 40);
                              const y = 115 - (pt.er / maxTimelineEr) * 90;
                              return `${x},${y}`;
                            })
                            .join(' ')}
                        />
                        {timelineStats.map((pt, idx) => {
                          const x =
                            40 + (idx / Math.max(1, timelineStats.length - 1)) * (380 - 40);
                          const y = 115 - (pt.er / maxTimelineEr) * 90;
                          return (
                            <g key={pt.id}>
                              <circle cx={x} cy={y} r="4.5" fill="#704344" />
                              <text
                                x={x}
                                y={Math.max(14, y - 9)}
                                textAnchor="middle"
                                fontSize="9"
                                fill="#4A2C2D"
                                fontWeight="600"
                              >
                                {pt.er}%
                              </text>
                              <text
                                x={x}
                                y="136"
                                textAnchor="middle"
                                fontSize="9"
                                fill="#7D5758"
                              >
                                {pt.date.slice(5)}
                              </text>
                            </g>
                          );
                        })}
                      </svg>
                    </div>
                  )}
                </div>

                {/* Chart 4: Performa Berdasarkan Waktu Publikasi */}
                <div className="rounded-3xl bg-white/90 border border-[#EAD2CA] p-5 space-y-4">
                  <div>
                    <h3 className="font-display text-sm font-bold text-[#4A2C2D]">
                      4. Performa Berdasarkan Waktu Publikasi
                    </h3>
                    <p className="text-xs text-[#7D5758]">
                      Distribusi total views dan rata-rata ER menurut jam publikasi.
                    </p>
                  </div>
                  <div className="space-y-3">
                    {timeOfDayStats.map((ts) => {
                      const pct = Math.max(4, Math.round((ts.totalViews / maxTimeViews) * 100));
                      return (
                        <div key={ts.hour} className="space-y-1">
                          <div className="flex items-center justify-between text-xs">
                            <span className="font-semibold text-[#4A2C2D] tabular-nums">
                              Pukul {ts.hour} ({ts.count} konten)
                            </span>
                            <span className="font-mono font-semibold text-[#704344] tabular-nums">
                              {ts.totalViews.toLocaleString('id-ID')} views · {ts.avgEr}% ER
                            </span>
                          </div>
                          <div className="h-3 rounded-full bg-[#F5E6E1] overflow-hidden">
                            <div
                              className="h-full rounded-full bg-[#C97B84]"
                              style={{ width: `${pct}%` }}
                            />
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              </div>
            )}
          </section>
        </>
      )}
    </div>
  );
};
