import React, { useMemo, useState } from 'react';
import {
  ArrowRight,
  Calendar as CalendarIcon,
  ChevronLeft,
  ChevronRight,
  Clock,
  Edit3,
  MoveRight,
  Plus,
  Trash2,
  X,
} from 'lucide-react';
import { useKontenPlan } from '../context/KontenPlanContext';
import {
  formatTanggalIndonesia,
  getPlatformName,
  getTimezoneShort,
  PLATFORM_OPTIONS,
  STATUS_META,
} from '../constants/workflow';
import { ContentItem, PlatformId, WorkflowStatus } from '../types/kontenplan';
import { PlatformIcon } from '../components/PlatformIcon';
import { StatusBadge } from '../components/StatusBadge';
import { ConfirmModal } from '../components/ConfirmModal';

type CalendarViewMode = 'bulanan' | 'mingguan' | 'harian';

const BULAN_ID = [
  'Januari',
  'Februari',
  'Maret',
  'April',
  'Mei',
  'Juni',
  'Juli',
  'Agustus',
  'September',
  'Oktober',
  'November',
  'Desember',
];

const HARI_SINGKAT = ['Min', 'Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab'];

function toYMD(d: Date): string {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

export const KalenderPage: React.FC = () => {
  const { state, createNewContent, updateContent, deleteContent, navigate, showToast } =
    useKontenPlan();

  const todayStr = toYMD(new Date());
  const [viewMode, setViewMode] = useState<CalendarViewMode>('bulanan');
  const [cursorDate, setCursorDate] = useState<Date>(() => new Date());
  const [selectedDate, setSelectedDate] = useState<string>(todayStr);
  const [filterPlatform, setFilterPlatform] = useState<PlatformId | 'semua'>('semua');
  const [filterStatus, setFilterStatus] = useState<WorkflowStatus | 'semua'>('semua');

  // Modals
  const [addModalOpen, setAddModalOpen] = useState(false);
  const [newTitle, setNewTitle] = useState('');
  const [newPlatform, setNewPlatform] = useState<PlatformId>('instagram');
  const [newFormat, setNewFormat] = useState('Instagram Feed');
  const [newDate, setNewDate] = useState(selectedDate);
  const [newTime, setNewTime] = useState('17:00');
  const [newDesc, setNewDesc] = useState('');

  const [detailItem, setDetailItem] = useState<ContentItem | null>(null);
  const [moveDateValue, setMoveDateValue] = useState('');
  const [moveTimeValue, setMoveTimeValue] = useState('');
  const [deleteTarget, setDeleteTarget] = useState<ContentItem | null>(null);

  const filteredContents = useMemo(() => {
    return state.contents.filter((item) => {
      if (filterPlatform !== 'semua' && !item.platformConfig.platforms.includes(filterPlatform)) {
        return false;
      }
      if (filterStatus !== 'semua' && item.status !== filterStatus) {
        return false;
      }
      return true;
    });
  }, [state.contents, filterPlatform, filterStatus]);

  const contentsByDate = useMemo(() => {
    const map: Record<string, ContentItem[]> = {};
    for (const item of filteredContents) {
      const dateKey = item.publication.plannedDate;
      if (!dateKey) continue;
      if (!map[dateKey]) map[dateKey] = [];
      map[dateKey].push(item);
    }
    for (const key of Object.keys(map)) {
      map[key].sort((a, b) =>
        (a.publication.plannedTime || '00:00').localeCompare(b.publication.plannedTime || '00:00')
      );
    }
    return map;
  }, [filteredContents]);

  const monthDays = useMemo(() => {
    const year = cursorDate.getFullYear();
    const month = cursorDate.getMonth();
    const firstDay = new Date(year, month, 1);
    const startOffset = firstDay.getDay();
    const gridStart = new Date(year, month, 1 - startOffset);
    const cells: { date: Date; ymd: string; inMonth: boolean }[] = [];
    for (let i = 0; i < 42; i++) {
      const d = new Date(gridStart.getFullYear(), gridStart.getMonth(), gridStart.getDate() + i);
      cells.push({
        date: d,
        ymd: toYMD(d),
        inMonth: d.getMonth() === month,
      });
    }
    return cells;
  }, [cursorDate]);

  const weekDays = useMemo(() => {
    const base = new Date(`${selectedDate}T00:00:00`);
    const dayOfWeek = base.getDay();
    const list: { date: Date; ymd: string }[] = [];
    for (let i = 0; i < 7; i++) {
      const d = new Date(base.getFullYear(), base.getMonth(), base.getDate() - dayOfWeek + i);
      list.push({ date: d, ymd: toYMD(d) });
    }
    return list;
  }, [selectedDate]);

  const selectedDayContents = contentsByDate[selectedDate] || [];

  const handleStepNavigation = (dir: -1 | 1) => {
    if (viewMode === 'bulanan') {
      setCursorDate(new Date(cursorDate.getFullYear(), cursorDate.getMonth() + dir, 1));
    } else if (viewMode === 'mingguan') {
      const base = new Date(`${selectedDate}T00:00:00`);
      base.setDate(base.getDate() + dir * 7);
      setSelectedDate(toYMD(base));
      setCursorDate(base);
    } else {
      const base = new Date(`${selectedDate}T00:00:00`);
      base.setDate(base.getDate() + dir);
      setSelectedDate(toYMD(base));
      setCursorDate(base);
    }
  };

  const openAddForDate = (ymd: string) => {
    setNewDate(ymd);
    setNewTitle('');
    setNewDesc('');
    setNewPlatform('instagram');
    setNewFormat('Instagram Feed');
    setNewTime('17:00');
    setAddModalOpen(true);
  };

  const handleCreateFromCalendar = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle.trim()) {
      showToast('Judul konten wajib diisi.', 'error');
      return;
    }
    const created = createNewContent({ plannedDate: newDate });
    updateContent(created.id, (prev) => ({
      ...prev,
      title: newTitle.trim(),
      shortDescription: newDesc.trim(),
      platformConfig: {
        ...prev.platformConfig,
        platforms: [newPlatform],
        formatsByPlatform: { [newPlatform]: [newFormat] },
      },
      publication: {
        ...prev.publication,
        plannedDate: newDate,
        plannedTime: newTime,
        timezone: state.preferences.timezone,
      },
    }));
    setSelectedDate(newDate);
    setAddModalOpen(false);
    showToast('Konten baru ditambahkan ke Content Calendar.');
  };

  const openDetailModal = (item: ContentItem) => {
    setDetailItem(item);
    setMoveDateValue(item.publication.plannedDate || selectedDate);
    setMoveTimeValue(item.publication.plannedTime || '17:00');
  };

  const handleMoveOrEditSchedule = () => {
    if (!detailItem) return;
    if (!moveDateValue || !moveTimeValue) {
      showToast('Tanggal dan waktu tidak boleh kosong.', 'error');
      return;
    }
    updateContent(detailItem.id, (prev) => ({
      ...prev,
      publication: {
        ...prev.publication,
        plannedDate: moveDateValue,
        plannedTime: moveTimeValue,
      },
    }));
    setSelectedDate(moveDateValue);
    setDetailItem(null);
    showToast('Jadwal konten di kalender berhasil diperbarui.');
  };

  const openWorkflowForItem = (item: ContentItem) => {
    setDetailItem(null);
    if (['Draft', 'Produksi', 'Menunggu Review', 'Perlu Revisi'].includes(item.status)) {
      navigate('produksi', item.id);
    } else if (['Disetujui', 'Terjadwal'].includes(item.status)) {
      navigate('penjadwalan', item.id);
    } else if (['Dipublikasikan', 'Monitoring'].includes(item.status)) {
      navigate('monitoring', item.id);
    } else if (item.status === 'Perlu Perbaikan') {
      navigate('identifikasi-masalah', item.id);
    } else {
      navigate('evaluasi', item.id);
    }
  };

  const selectedPlatformFormats =
    PLATFORM_OPTIONS.find((p) => p.id === newPlatform)?.formats || ['Format lainnya'];

  return (
    <div className="space-y-6">
      {/* Header & Actions */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-[#4A2C2D]">Content Calendar</h1>
          <p className="text-xs sm:text-sm text-[#6E494A]">
            Kelola jadwal bulanan, mingguan, dan harian yang terhubung langsung dengan alur produksi.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => openAddForDate(selectedDate)}
            className="min-h-[42px] inline-flex items-center gap-2 rounded-xl bg-[#704344] hover:bg-[#583334] text-white px-4 py-2 text-sm font-semibold transition-colors whitespace-nowrap"
          >
            <Plus className="w-4 h-4" />
            <span>Tambah Konten</span>
          </button>
          <button
            type="button"
            onClick={() => navigate('produksi')}
            className="min-h-[42px] inline-flex items-center gap-2 rounded-xl bg-white border border-[#DFC2B9] hover:bg-[#FDF2EE] text-[#5A3435] px-4 py-2 text-sm font-semibold transition-colors whitespace-nowrap"
          >
            <span>Tahap Produksi</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Controls Bar */}
      <div className="rounded-2xl bg-white/90 border border-[#EAD2CA] p-4 flex flex-wrap items-center justify-between gap-3">
        {/* Month/Week/Day Navigation */}
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => handleStepNavigation(-1)}
            className="min-h-[38px] min-w-[38px] rounded-xl border border-[#DFC2B9] bg-[#FDF7F4] hover:bg-[#F5E1DA] flex items-center justify-center text-[#5A3435]"
            aria-label="Periode sebelumnya"
          >
            <ChevronLeft className="w-4 h-4" />
          </button>
          <span className="font-display font-bold text-sm sm:text-base text-[#4A2C2D] min-w-[160px] text-center">
            {viewMode === 'bulanan'
              ? `${BULAN_ID[cursorDate.getMonth()]} ${cursorDate.getFullYear()}`
              : formatTanggalIndonesia(selectedDate)}
          </span>
          <button
            type="button"
            onClick={() => handleStepNavigation(1)}
            className="min-h-[38px] min-w-[38px] rounded-xl border border-[#DFC2B9] bg-[#FDF7F4] hover:bg-[#F5E1DA] flex items-center justify-center text-[#5A3435]"
            aria-label="Periode berikutnya"
          >
            <ChevronRight className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={() => {
              const now = new Date();
              setCursorDate(now);
              setSelectedDate(toYMD(now));
            }}
            className="px-3 py-1.5 rounded-xl text-xs font-semibold border border-[#DFC2B9] text-[#5A3435] hover:bg-[#FDF2EE]"
          >
            Hari Ini
          </button>
        </div>

        {/* View Mode Switcher */}
        <div className="flex items-center gap-1 p-1 rounded-xl bg-[#F5E7E2]">
          {(
            [
              { id: 'bulanan', label: 'Bulanan' },
              { id: 'mingguan', label: 'Mingguan' },
              { id: 'harian', label: 'Harian' },
            ] as const
          ).map((mode) => (
            <button
              key={mode.id}
              type="button"
              onClick={() => setViewMode(mode.id)}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors ${
                viewMode === mode.id
                  ? 'bg-white text-[#4A2C2D] shadow-xs'
                  : 'text-[#734C4D] hover:text-[#4A2C2D]'
              }`}
            >
              {mode.label}
            </button>
          ))}
        </div>

        {/* Filters */}
        <div className="flex flex-wrap items-center gap-2">
          <select
            value={filterPlatform}
            onChange={(e) => setFilterPlatform(e.target.value as PlatformId | 'semua')}
            aria-label="Filter berdasarkan platform"
            className="rounded-xl border border-[#DFC2B9] bg-white px-3 py-1.5 text-xs font-semibold text-[#4A2C2D]"
          >
            <option value="semua">Semua Platform</option>
            {PLATFORM_OPTIONS.map((p) => (
              <option key={p.id} value={p.id}>
                {p.name}
              </option>
            ))}
          </select>

          <select
            value={filterStatus}
            onChange={(e) => setFilterStatus(e.target.value as WorkflowStatus | 'semua')}
            aria-label="Filter berdasarkan status"
            className="rounded-xl border border-[#DFC2B9] bg-white px-3 py-1.5 text-xs font-semibold text-[#4A2C2D]"
          >
            <option value="semua">Semua Status</option>
            {(Object.keys(STATUS_META) as WorkflowStatus[]).map((st) => (
              <option key={st} value={st}>
                {st}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Main Calendar + Selected Date Drawer */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Calendar Grid */}
        <div className="lg:col-span-8 rounded-3xl bg-white/90 border border-[#EAD2CA] p-4 sm:p-5 shadow-xs">
          {viewMode === 'bulanan' && (
            <>
              <div className="grid grid-cols-7 gap-1 mb-2">
                {HARI_SINGKAT.map((h) => (
                  <div
                    key={h}
                    className="py-1.5 text-center text-xs font-bold text-[#7B5556]"
                  >
                    {h}
                  </div>
                ))}
              </div>
              <div className="grid grid-cols-7 gap-1.5">
                {monthDays.map((cell) => {
                  const items = contentsByDate[cell.ymd] || [];
                  const isSelected = cell.ymd === selectedDate;
                  const isToday = cell.ymd === todayStr;
                  return (
                    <div
                      key={cell.ymd}
                      onClick={() => setSelectedDate(cell.ymd)}
                      role="button"
                      tabIndex={0}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter' || e.key === ' ') setSelectedDate(cell.ymd);
                      }}
                      className={`min-h-[82px] sm:min-h-[96px] rounded-xl border p-1.5 flex flex-col justify-between transition-colors cursor-pointer ${
                        isSelected
                          ? 'border-[#704344] bg-[#FDF1ED]'
                          : cell.inMonth
                          ? 'border-[#EFE0DB] bg-white hover:bg-[#FDF8F6]'
                          : 'border-transparent bg-[#FAF5F3]/60 opacity-55'
                      }`}
                    >
                      <div className="flex items-center justify-between">
                        <span
                          className={`text-xs font-bold tabular-nums w-6 h-6 rounded-full flex items-center justify-center ${
                            isToday ? 'bg-[#D88F98] text-white' : 'text-[#4A2C2D]'
                          }`}
                        >
                          {cell.date.getDate()}
                        </span>
                        {items.length > 0 && (
                          <span className="text-[10px] font-bold text-[#8D5B5C] tabular-nums">
                            {items.length}
                          </span>
                        )}
                      </div>

                      <div className="mt-1 space-y-1 overflow-hidden">
                        {items.slice(0, 2).map((item) => {
                          const meta = STATUS_META[item.status];
                          return (
                            <button
                              key={item.id}
                              type="button"
                              onClick={(e) => {
                                e.stopPropagation();
                                setSelectedDate(cell.ymd);
                                openDetailModal(item);
                              }}
                              style={{ backgroundColor: meta.calendarColor }}
                              className="w-full text-left rounded-md px-1.5 py-0.5 text-[10px] font-semibold text-[#4A2C2D] truncate block hover:opacity-90"
                              title={`${item.title || item.id} (${item.status})`}
                            >
                              {item.publication.plannedTime ? `${item.publication.plannedTime} ` : ''}
                              {item.title || item.goal.campaignTheme || item.id}
                            </button>
                          );
                        })}
                        {items.length > 2 && (
                          <p className="text-[10px] font-semibold text-[#704344] pl-1">
                            +{items.length - 2} lagi
                          </p>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </>
          )}

          {viewMode === 'mingguan' && (
            <div className="space-y-2.5">
              {weekDays.map((wd) => {
                const items = contentsByDate[wd.ymd] || [];
                const isSelected = wd.ymd === selectedDate;
                return (
                  <div
                    key={wd.ymd}
                    className={`rounded-2xl border p-3.5 transition-colors ${
                      isSelected
                        ? 'border-[#704344] bg-[#FDF4F0]'
                        : 'border-[#EFE0DB] bg-white'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2 mb-2">
                      <button
                        type="button"
                        onClick={() => setSelectedDate(wd.ymd)}
                        className="font-display text-sm font-bold text-[#4A2C2D] hover:underline"
                      >
                        {HARI_SINGKAT[wd.date.getDay()]}, {formatTanggalIndonesia(wd.ymd)}
                      </button>
                      <button
                        type="button"
                        onClick={() => openAddForDate(wd.ymd)}
                        className="text-xs font-semibold text-[#704344] hover:underline inline-flex items-center gap-1"
                      >
                        <Plus className="w-3.5 h-3.5" />
                        <span>Tambah</span>
                      </button>
                    </div>
                    {items.length === 0 ? (
                      <p className="text-xs text-[#956E6F]">Tidak ada konten dijadwalkan.</p>
                    ) : (
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                        {items.map((item) => (
                          <button
                            key={item.id}
                            type="button"
                            onClick={() => openDetailModal(item)}
                            className="rounded-xl border border-[#E8CEC6] bg-white p-2.5 text-left hover:bg-[#FDF6F3] flex items-center justify-between gap-2"
                          >
                            <div className="min-w-0">
                              <p className="text-xs font-bold text-[#4A2C2D] truncate">
                                {item.title || item.goal.campaignTheme || item.id}
                              </p>
                              <p className="text-[11px] text-[#785152] tabular-nums">
                                {item.publication.plannedTime} ·{' '}
                                {item.platformConfig.platforms
                                  .map((p) => getPlatformName(p))
                                  .join(', ') || '-'}
                              </p>
                            </div>
                            <StatusBadge status={item.status} compact />
                          </button>
                        ))}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}

          {viewMode === 'harian' && (
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="font-display text-base font-bold text-[#4A2C2D]">
                  Jadwal Tanggal {formatTanggalIndonesia(selectedDate)}
                </h2>
                <button
                  type="button"
                  onClick={() => openAddForDate(selectedDate)}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-[#FDF2EE] border border-[#DFC2B9] px-3 py-1.5 text-xs font-semibold text-[#5A3435]"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>Tambah di Tanggal Ini</span>
                </button>
              </div>
              {selectedDayContents.length === 0 ? (
                <div className="rounded-2xl border border-dashed border-[#DFC2B9] p-8 text-center text-sm text-[#7D5758]">
                  Belum ada konten yang dijadwalkan pada tanggal ini.
                </div>
              ) : (
                <div className="space-y-3">
                  {selectedDayContents.map((item) => (
                    <div
                      key={item.id}
                      className="rounded-2xl border border-[#EAD2CA] bg-[#FDF8F6] p-4 flex flex-wrap items-center justify-between gap-3"
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        {item.platformConfig.platforms[0] && (
                          <PlatformIcon platform={item.platformConfig.platforms[0]} size={36} />
                        )}
                        <div className="min-w-0">
                          <div className="flex items-center gap-2 flex-wrap">
                            <span className="font-bold text-sm text-[#4A2C2D]">
                              {item.title || item.goal.campaignTheme || item.id}
                            </span>
                            <StatusBadge status={item.status} compact />
                          </div>
                          <p className="text-xs text-[#6E494A] mt-0.5 tabular-nums">
                            {item.publication.plannedTime}{' '}
                            {getTimezoneShort(item.publication.timezone)} ·{' '}
                            {Object.values(item.platformConfig.formatsByPlatform).flat().join(', ') ||
                              'Format belum dipilih'}
                          </p>
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() => openDetailModal(item)}
                        className="px-3.5 py-2 rounded-xl bg-[#704344] text-white text-xs font-semibold hover:bg-[#593435]"
                      >
                        Detail &amp; Kelola
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>

        {/* Right Panel: Selected Date Agenda */}
        <aside className="lg:col-span-4 rounded-3xl bg-white/90 border border-[#EAD2CA] p-5 shadow-xs space-y-4">
          <div className="flex items-center justify-between gap-2">
            <div>
              <p className="text-xs font-semibold text-[#8D5B5C]">Agenda Tanggal Terpilih</p>
              <h2 className="font-display text-base font-bold text-[#4A2C2D]">
                {formatTanggalIndonesia(selectedDate)}
              </h2>
            </div>
            <button
              type="button"
              onClick={() => openAddForDate(selectedDate)}
              className="min-h-[36px] min-w-[36px] rounded-xl bg-[#704344] text-white flex items-center justify-center hover:bg-[#583334]"
              title="Tambah konten di tanggal ini"
              aria-label="Tambah konten di tanggal ini"
            >
              <Plus className="w-4 h-4" />
            </button>
          </div>

          {selectedDayContents.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-[#DFC2B9] bg-[#FDF8F6] p-5 text-center space-y-2">
              <CalendarIcon className="w-7 h-7 text-[#BA6D77] mx-auto" />
              <p className="text-xs font-medium text-[#6E494A]">
                Belum ada konten direncanakan pada {formatTanggalIndonesia(selectedDate)}.
              </p>
              <button
                type="button"
                onClick={() => openAddForDate(selectedDate)}
                className="inline-flex items-center gap-1.5 rounded-xl bg-[#FDF2EE] border border-[#DFC2B9] px-3 py-1.5 text-xs font-semibold text-[#5A3435]"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Tambah Konten</span>
              </button>
            </div>
          ) : (
            <div className="space-y-3">
              {selectedDayContents.map((item) => {
                const primaryPlatform = item.platformConfig.platforms[0] || 'instagram';
                const formats = Object.values(item.platformConfig.formatsByPlatform).flat();
                return (
                  <div
                    key={item.id}
                    className="rounded-2xl border border-[#EAD2CA] bg-[#FDF8F6] p-3.5 space-y-2.5"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div className="flex items-center gap-2.5 min-w-0">
                        <PlatformIcon platform={primaryPlatform} size={32} className="shrink-0" />
                        <div className="min-w-0">
                          <h3 className="text-sm font-bold text-[#4A2C2D] truncate">
                            {item.title || item.goal.campaignTheme || item.id}
                          </h3>
                          <p className="text-[11px] text-[#785152] truncate">
                            {item.platformConfig.platforms
                              .map((p) => getPlatformName(p, item.platformConfig.customPlatformName))
                              .join(', ') || 'Platform belum dipilih'}
                          </p>
                        </div>
                      </div>
                      <StatusBadge status={item.status} compact />
                    </div>

                    <div className="flex flex-wrap items-center gap-2 text-xs text-[#633F40] tabular-nums">
                      <span className="inline-flex items-center gap-1">
                        <Clock className="w-3.5 h-3.5 text-[#8D5B5C]" />
                        {item.publication.plannedTime || '17:00'}{' '}
                        {getTimezoneShort(item.publication.timezone)}
                      </span>
                      {formats.length > 0 && (
                        <>
                          <span aria-hidden="true">·</span>
                          <span className="truncate">{formats.join(', ')}</span>
                        </>
                      )}
                    </div>

                    <div className="pt-2 border-t border-[#EFE0DB] flex items-center justify-between gap-2">
                      <button
                        type="button"
                        onClick={() => openDetailModal(item)}
                        className="text-xs font-semibold text-[#704344] hover:underline inline-flex items-center gap-1"
                      >
                        <Edit3 className="w-3.5 h-3.5" />
                        <span>Detail / Pindah</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => openWorkflowForItem(item)}
                        className="px-2.5 py-1 rounded-lg bg-[#704344] text-white text-xs font-semibold hover:bg-[#593435]"
                      >
                        Proses Alur
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </aside>
      </div>

      {/* Add Content Modal */}
      {addModalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#3D2021]/45 backdrop-blur-xs"
          role="dialog"
          aria-modal="true"
        >
          <form
            onSubmit={handleCreateFromCalendar}
            className="w-full max-w-lg rounded-3xl bg-[#FFFDFB] border border-[#E8CEC6] shadow-xl p-6 space-y-4"
          >
            <div className="flex items-center justify-between">
              <h3 className="font-display text-lg font-bold text-[#4A2C2D]">
                Tambah Konten ke Kalender
              </h3>
              <button
                type="button"
                onClick={() => setAddModalOpen(false)}
                className="p-1.5 rounded-lg text-[#704344] hover:bg-[#F5E6E1]"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div>
              <label className="block text-xs font-bold text-[#4A2C2D] mb-1">
                Judul Konten <span className="text-[#B94150]">*</span>
              </label>
              <input
                type="text"
                value={newTitle}
                onChange={(e) => setNewTitle(e.target.value)}
                placeholder="Contoh: Tips Produktif Kerja Remote"
                className="w-full rounded-xl border border-[#DFC2B9] bg-white px-3.5 py-2 text-sm"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-bold text-[#4A2C2D] mb-1">Platform</label>
                <select
                  value={newPlatform}
                  onChange={(e) => {
                    const p = e.target.value as PlatformId;
                    setNewPlatform(p);
                    const firstFmt =
                      PLATFORM_OPTIONS.find((x) => x.id === p)?.formats[0] || 'Format lainnya';
                    setNewFormat(firstFmt);
                  }}
                  className="w-full rounded-xl border border-[#DFC2B9] bg-white px-3 py-2 text-sm"
                >
                  {PLATFORM_OPTIONS.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.name}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-bold text-[#4A2C2D] mb-1">Format</label>
                <select
                  value={newFormat}
                  onChange={(e) => setNewFormat(e.target.value)}
                  className="w-full rounded-xl border border-[#DFC2B9] bg-white px-3 py-2 text-sm"
                >
                  {selectedPlatformFormats.map((f) => (
                    <option key={f} value={f}>
                      {f}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-bold text-[#4A2C2D] mb-1">Tanggal</label>
                <input
                  type="date"
                  value={newDate}
                  onChange={(e) => setNewDate(e.target.value)}
                  className="w-full rounded-xl border border-[#DFC2B9] bg-white px-3 py-2 text-sm tabular-nums"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-[#4A2C2D] mb-1">Waktu Posting</label>
                <input
                  type="time"
                  value={newTime}
                  onChange={(e) => setNewTime(e.target.value)}
                  className="w-full rounded-xl border border-[#DFC2B9] bg-white px-3 py-2 text-sm tabular-nums"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-[#4A2C2D] mb-1">
                Deskripsi Singkat
              </label>
              <textarea
                rows={2}
                value={newDesc}
                onChange={(e) => setNewDesc(e.target.value)}
                placeholder="Catatan singkat isi konten..."
                className="w-full rounded-xl border border-[#DFC2B9] bg-white px-3.5 py-2 text-sm"
              />
            </div>

            <div className="pt-2 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setAddModalOpen(false)}
                className="px-4 py-2 rounded-xl border border-[#DFC2B9] text-sm font-semibold text-[#5A3435]"
              >
                Batal
              </button>
              <button
                type="submit"
                className="px-4 py-2 rounded-xl bg-[#704344] text-white text-sm font-semibold hover:bg-[#583334]"
              >
                Simpan ke Kalender
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Content Detail & Reschedule Modal */}
      {detailItem && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#3D2021]/45 backdrop-blur-xs"
          role="dialog"
          aria-modal="true"
        >
          <div className="w-full max-w-lg rounded-3xl bg-[#FFFDFB] border border-[#E8CEC6] shadow-xl p-6 space-y-4">
            <div className="flex items-start justify-between gap-3">
              <div>
                <div className="flex items-center gap-2 flex-wrap">
                  <span className="font-mono text-xs text-[#8D5B5C]">{detailItem.id}</span>
                  <StatusBadge status={detailItem.status} compact />
                </div>
                <h3 className="mt-1 font-display text-lg font-bold text-[#4A2C2D]">
                  {detailItem.title || detailItem.goal.campaignTheme || 'Detail Konten'}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setDetailItem(null)}
                className="p-1.5 rounded-lg text-[#704344] hover:bg-[#F5E6E1]"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="rounded-2xl bg-[#FDF6F3] border border-[#EAD4CC] p-3.5 text-xs space-y-1.5 text-[#5A3435]">
              <p>
                <span className="font-bold">Platform:</span>{' '}
                {detailItem.platformConfig.platforms.map((p) => getPlatformName(p)).join(', ') ||
                  'Belum dipilih'}
              </p>
              <p>
                <span className="font-bold">Format:</span>{' '}
                {Object.values(detailItem.platformConfig.formatsByPlatform).flat().join(', ') ||
                  'Belum dipilih'}
              </p>
              <p>
                <span className="font-bold">Deskripsi:</span>{' '}
                {detailItem.shortDescription || detailItem.goal.description || '-'}
              </p>
            </div>

            <div className="space-y-2">
              <p className="text-xs font-bold text-[#4A2C2D] flex items-center gap-1.5">
                <MoveRight className="w-3.5 h-3.5" />
                <span>Pindahkan / Edit Tanggal &amp; Jam di Kalender</span>
              </p>
              <div className="grid grid-cols-2 gap-3">
                <input
                  type="date"
                  value={moveDateValue}
                  onChange={(e) => setMoveDateValue(e.target.value)}
                  className="rounded-xl border border-[#DFC2B9] bg-white px-3 py-2 text-sm tabular-nums"
                />
                <input
                  type="time"
                  value={moveTimeValue}
                  onChange={(e) => setMoveTimeValue(e.target.value)}
                  className="rounded-xl border border-[#DFC2B9] bg-white px-3 py-2 text-sm tabular-nums"
                />
              </div>
            </div>

            <div className="pt-2 border-t border-[#EFE0DB] flex flex-wrap items-center justify-between gap-2">
              <button
                type="button"
                onClick={() => {
                  setDeleteTarget(detailItem);
                  setDetailItem(null);
                }}
                className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-[#E7CDC5] text-xs font-semibold text-[#9C2B39] hover:bg-[#FCE2E4]"
              >
                <Trash2 className="w-3.5 h-3.5" />
                <span>Hapus</span>
              </button>

              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={handleMoveOrEditSchedule}
                  className="px-3.5 py-2 rounded-xl border border-[#D88F98] bg-[#FDF2EE] text-xs font-semibold text-[#704344] hover:bg-[#F5E1DA]"
                >
                  Simpan Perubahan Jadwal
                </button>
                <button
                  type="button"
                  onClick={() => openWorkflowForItem(detailItem)}
                  className="px-4 py-2 rounded-xl bg-[#704344] text-white text-xs font-semibold hover:bg-[#583334]"
                >
                  Buka Alur Konten
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      <ConfirmModal
        open={Boolean(deleteTarget)}
        title="Hapus Jadwal Konten?"
        description={`Konten "${
          deleteTarget?.title || deleteTarget?.id
        }" akan dihapus dari kalender dan sistem. Tindakan ini tidak dapat dibatalkan.`}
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
