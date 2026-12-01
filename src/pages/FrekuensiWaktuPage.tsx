import React, { useEffect, useMemo, useState } from 'react';
import {
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  CalendarDays,
  Plus,
  Save,
  Trash2,
} from 'lucide-react';
import { useKontenPlan } from '../context/KontenPlanContext';
import {
  DAYS_OF_WEEK,
  FREQUENCY_OPTIONS,
  getPlatformName,
  TIMEZONES,
} from '../constants/workflow';
import { ScheduleSlot } from '../types/kontenplan';
import { findScheduleConflicts, generateId } from '../utils/storage';
import { WorkflowBanner } from '../components/WorkflowBanner';
import { ConfirmModal } from '../components/ConfirmModal';

export const FrekuensiWaktuPage: React.FC = () => {
  const { state, activeContent, createNewContent, updateContent, navigate, showToast } =
    useKontenPlan();

  const [frequency, setFrequency] = useState('');
  const [customFrequency, setCustomFrequency] = useState('');
  const [selectedDays, setSelectedDays] = useState<string[]>([]);
  const [slots, setSlots] = useState<ScheduleSlot[]>([
    { id: generateId('SLOT'), day: 'Senin', time: '17:00' },
  ]);
  const [timezone, setTimezone] = useState(state.preferences.timezone || 'Asia/Jakarta');
  const [plannedDate, setPlannedDate] = useState(new Date().toISOString().slice(0, 10));
  const [plannedTime, setPlannedTime] = useState('17:00');
  const [pendingNext, setPendingNext] = useState<boolean | null>(null);

  useEffect(() => {
    if (!activeContent) return;
    const f = activeContent.frequencyConfig;
    setFrequency(f.frequency || '');
    setCustomFrequency(f.customFrequency || '');
    setSelectedDays(f.selectedDays || []);
    setSlots(
      f.slots && f.slots.length > 0
        ? f.slots
        : [{ id: generateId('SLOT'), day: 'Senin', time: '17:00' }]
    );
    setTimezone(f.timezone || state.preferences.timezone || 'Asia/Jakarta');
    setPlannedDate(activeContent.publication.plannedDate || new Date().toISOString().slice(0, 10));
    setPlannedTime(activeContent.publication.plannedTime || '17:00');
  }, [activeContent?.id, state.preferences.timezone]);

  const toggleDay = (day: string) => {
    setSelectedDays((prev) =>
      prev.includes(day) ? prev.filter((d) => d !== day) : [...prev, day]
    );
  };

  const addSlot = () => {
    const defaultDay = selectedDays[0] || 'Senin';
    setSlots((prev) => [...prev, { id: generateId('SLOT'), day: defaultDay, time: '19:00' }]);
  };

  const updateSlot = (id: string, field: 'day' | 'time', value: string) => {
    setSlots((prev) => prev.map((s) => (s.id === id ? { ...s, [field]: value } : s)));
  };

  const removeSlot = (id: string) => {
    if (slots.length <= 1) return;
    setSlots((prev) => prev.filter((s) => s.id !== id));
  };

  // Detect duplicate slot within same content or conflict with other contents
  const duplicateInternalSlots = useMemo(() => {
    const seen = new Set<string>();
    const dupes: string[] = [];
    for (const s of slots) {
      const key = `${s.day}|${s.time}`;
      if (seen.has(key)) dupes.push(`${s.day} ${s.time}`);
      seen.add(key);
    }
    return dupes;
  }, [slots]);

  const scheduleConflicts = useMemo(() => {
    if (!activeContent) return [];
    return findScheduleConflicts(
      state.contents,
      activeContent.id,
      activeContent.platformConfig.platforms,
      plannedDate,
      plannedTime
    );
  }, [state.contents, activeContent, plannedDate, plannedTime]);

  const commitSave = (goNext: boolean) => {
    const target = activeContent || createNewContent();
    updateContent(target.id, (prev) => ({
      ...prev,
      frequencyConfig: {
        frequency,
        customFrequency: customFrequency.trim(),
        selectedDays,
        slots,
        timezone,
      },
      publication: {
        ...prev.publication,
        plannedDate,
        plannedTime,
        timezone,
      },
    }));
    showToast('Frekuensi dan jadwal waktu posting berhasil disimpan ke Content Calendar.');
    if (goNext) {
      navigate('kalender', target.id);
    }
  };

  const handleSave = (goNext: boolean) => {
    if (!frequency) {
      showToast('Pilih frekuensi posting terlebih dahulu.', 'error');
      return;
    }
    if (selectedDays.length === 0) {
      showToast('Pilih minimal satu hari posting.', 'error');
      return;
    }
    if (!plannedDate || !plannedTime) {
      showToast('Tanggal dan jam rencana posting utama wajib diisi.', 'error');
      return;
    }
    if (duplicateInternalSlots.length > 0) {
      showToast(
        `Terdapat slot waktu ganda (${duplicateInternalSlots.join(', ')}). Ubah salah satu slot.`,
        'error'
      );
      return;
    }

    if (scheduleConflicts.length > 0) {
      setPendingNext(goNext);
      return;
    }

    commitSave(goNext);
  };

  return (
    <div className="max-w-4xl mx-auto">
      <WorkflowBanner
        stepLabel="Tahap 1 · Langkah 4 dari 5"
        title="Frekuensi & Waktu Posting"
        subtitle="Atur frekuensi, hari aktif, zona waktu, dan jam posting secara manual serta terhubung ke Content Calendar."
        backTo="platform"
      />

      <form
        onSubmit={(e) => {
          e.preventDefault();
          handleSave(true);
        }}
        className="rounded-3xl bg-white/90 border border-[#EAD2CA] p-5 sm:p-7 shadow-xs space-y-6"
      >
        {/* Frekuensi */}
        <div>
          <label className="block text-sm font-bold text-[#4A2C2D] mb-2">
            Frekuensi Posting <span className="text-[#B94150]">*</span>
          </label>
          <div className="flex flex-wrap gap-2">
            {FREQUENCY_OPTIONS.map((opt) => {
              const active = frequency === opt;
              return (
                <button
                  key={opt}
                  type="button"
                  onClick={() => setFrequency(opt)}
                  className={`min-h-[40px] px-4 py-2 rounded-xl border text-xs sm:text-sm font-semibold transition-colors ${
                    active
                      ? 'bg-[#704344] border-[#704344] text-white'
                      : 'bg-[#FDF7F4] border-[#E4C9C0] text-[#4A2C2D] hover:bg-[#F7E7E2]'
                  }`}
                >
                  {opt}
                </button>
              );
            })}
          </div>
          {frequency === 'Frekuensi khusus' && (
            <input
              type="text"
              value={customFrequency}
              onChange={(e) => setCustomFrequency(e.target.value)}
              placeholder="Contoh: 2 kali sebulan pada tanggal gajian"
              className="mt-2.5 w-full rounded-xl border border-[#DFC2B9] bg-white px-3.5 py-2.5 text-sm text-[#4A2C2D]"
            />
          )}
        </div>

        {/* Pilihan Hari */}
        <div>
          <label className="block text-sm font-bold text-[#4A2C2D] mb-2">
            Pilihan Hari Posting <span className="text-[#B94150]">*</span>
          </label>
          <div className="grid grid-cols-3 sm:grid-cols-7 gap-2">
            {DAYS_OF_WEEK.map((day) => {
              const active = selectedDays.includes(day);
              return (
                <button
                  key={day}
                  type="button"
                  onClick={() => toggleDay(day)}
                  className={`min-h-[40px] px-2 py-2 rounded-xl border text-xs sm:text-sm font-semibold transition-colors ${
                    active
                      ? 'bg-[#D88F98] border-[#C47781] text-white'
                      : 'bg-[#FDF7F4] border-[#E4C9C0] text-[#4A2C2D] hover:bg-[#F7E7E2]'
                  }`}
                >
                  {day}
                </button>
              );
            })}
          </div>
        </div>

        {/* Multi-slot Manual Time Picker */}
        <div className="rounded-2xl bg-[#FDF6F3] border border-[#EAD4CC] p-4 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="font-display text-sm font-bold text-[#4A2C2D]">
                Slot Waktu Posting Rutin (Manual)
              </h2>
              <p className="text-xs text-[#7D5758]">
                Kamu bebas mengatur jam posting secara manual sesuai kebiasaan audiensmu.
              </p>
            </div>
            <button
              type="button"
              onClick={addSlot}
              className="min-h-[36px] inline-flex items-center gap-1.5 rounded-xl bg-white border border-[#DFC2B9] hover:bg-[#F5E4DF] px-3 py-1.5 text-xs font-semibold text-[#5A3435]"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Tambah Slot Jam</span>
            </button>
          </div>

          <div className="space-y-2.5">
            {slots.map((slot, index) => (
              <div key={slot.id} className="flex flex-wrap items-center gap-2.5">
                <span className="text-xs font-semibold text-[#785152] w-14 tabular-nums">
                  Slot {index + 1}
                </span>
                <select
                  value={slot.day}
                  onChange={(e) => updateSlot(slot.id, 'day', e.target.value)}
                  aria-label={`Hari untuk slot ${index + 1}`}
                  className="rounded-xl border border-[#DFC2B9] bg-white px-3 py-2 text-sm text-[#4A2C2D]"
                >
                  {DAYS_OF_WEEK.map((d) => (
                    <option key={d} value={d}>
                      {d}
                    </option>
                  ))}
                </select>
                <input
                  type="time"
                  value={slot.time}
                  onChange={(e) => updateSlot(slot.id, 'time', e.target.value)}
                  aria-label={`Jam untuk slot ${index + 1}`}
                  className="rounded-xl border border-[#DFC2B9] bg-white px-3 py-2 text-sm text-[#4A2C2D] tabular-nums"
                />
                {slots.length > 1 && (
                  <button
                    type="button"
                    onClick={() => removeSlot(slot.id)}
                    className="p-2 rounded-xl border border-[#E7CDC5] text-[#9C2B39] hover:bg-[#FCE2E4]"
                    aria-label="Hapus slot"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                )}
              </div>
            ))}
          </div>
        </div>

        {/* Rencana Tanggal & Jam untuk Content Calendar */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div>
            <label htmlFor="plannedDate" className="block text-sm font-bold text-[#4A2C2D] mb-1.5">
              Tanggal Target di Kalender <span className="text-[#B94150]">*</span>
            </label>
            <input
              id="plannedDate"
              type="date"
              value={plannedDate}
              onChange={(e) => setPlannedDate(e.target.value)}
              className="w-full rounded-xl border border-[#DFC2B9] bg-white px-3.5 py-2.5 text-sm text-[#4A2C2D] tabular-nums"
            />
          </div>

          <div>
            <label htmlFor="plannedTime" className="block text-sm font-bold text-[#4A2C2D] mb-1.5">
              Jam Posting Utama <span className="text-[#B94150]">*</span>
            </label>
            <input
              id="plannedTime"
              type="time"
              value={plannedTime}
              onChange={(e) => setPlannedTime(e.target.value)}
              className="w-full rounded-xl border border-[#DFC2B9] bg-white px-3.5 py-2.5 text-sm text-[#4A2C2D] tabular-nums"
            />
          </div>

          <div>
            <label htmlFor="timezoneSelect" className="block text-sm font-bold text-[#4A2C2D] mb-1.5">
              Zona Waktu
            </label>
            <select
              id="timezoneSelect"
              value={timezone}
              onChange={(e) => setTimezone(e.target.value)}
              className="w-full rounded-xl border border-[#DFC2B9] bg-white px-3.5 py-2.5 text-sm text-[#4A2C2D]"
            >
              {TIMEZONES.map((tz) => (
                <option key={tz.value} value={tz.value}>
                  {tz.label}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Conflict Warning */}
        {scheduleConflicts.length > 0 && (
          <div className="rounded-2xl bg-[#FFF3CC] border border-[#E4C977] p-4 flex items-start gap-3">
            <AlertTriangle className="w-5 h-5 text-[#7A5908] shrink-0 mt-0.5" />
            <div className="text-xs sm:text-sm text-[#6B4F0A]">
              <p className="font-bold">Peringatan Jadwal Ganda Terdeteksi</p>
              <p className="mt-1">
                Sudah ada konten lain pada platform dan waktu yang sama ({plannedDate} pukul{' '}
                {plannedTime}):
              </p>
              <ul className="mt-1 list-disc list-inside font-medium">
                {scheduleConflicts.map((c) => (
                  <li key={`${c.contentId}-${c.platform}`}>
                    {c.title} ({getPlatformName(c.platform)})
                  </li>
                ))}
              </ul>
            </div>
          </div>
        )}

        <div className="pt-4 border-t border-[#EFE0DB] flex flex-wrap items-center justify-between gap-3">
          <button
            type="button"
            onClick={() => navigate('platform')}
            className="min-h-[42px] inline-flex items-center gap-2 rounded-xl border border-[#DFC2B9] bg-white hover:bg-[#FDF2EE] text-[#5A3435] px-4 py-2 text-sm font-semibold transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Kembali</span>
          </button>

          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={() => handleSave(false)}
              className="min-h-[42px] inline-flex items-center gap-2 rounded-xl border border-[#D88F98] bg-[#FDF2EE] hover:bg-[#F6E1DC] text-[#704344] px-4 py-2 text-sm font-semibold transition-colors"
            >
              <Save className="w-4 h-4" />
              <span>Simpan</span>
            </button>
            <button
              type="submit"
              className="min-h-[42px] inline-flex items-center gap-2 rounded-xl bg-[#704344] hover:bg-[#583334] text-white px-5 py-2 text-sm font-semibold transition-colors"
            >
              <CalendarDays className="w-4 h-4" />
              <span>Lihat Content Calendar</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </form>

      <ConfirmModal
        open={pendingNext !== null}
        title="Konfirmasi Jadwal Ganda"
        description={`Terdapat konten lain yang dijadwalkan pada platform, tanggal (${plannedDate}), dan jam (${plannedTime}) yang sama. Apakah Anda tetap ingin menyimpan jadwal ini?`}
        confirmLabel="Ya, Tetap Simpan"
        cancelLabel="Ubah Waktu"
        tone="warning"
        onCancel={() => setPendingNext(null)}
        onConfirm={() => {
          const goNext = Boolean(pendingNext);
          setPendingNext(null);
          commitSave(goNext);
        }}
      />
    </div>
  );
};
