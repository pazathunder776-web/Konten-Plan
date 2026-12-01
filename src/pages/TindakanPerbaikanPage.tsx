import React, { useMemo, useState } from 'react';
import { ArrowLeft, ArrowRight, Check, Wrench } from 'lucide-react';
import { useKontenPlan } from '../context/KontenPlanContext';
import { CORRECTIVE_ACTION_OPTIONS } from '../constants/workflow';
import { CorrectiveAction } from '../types/kontenplan';
import { WorkflowBanner } from '../components/WorkflowBanner';

export const TindakanPerbaikanPage: React.FC = () => {
  const { activeContent, saveCorrectiveAction, navigate, showToast } = useKontenPlan();

  const issueSummary = useMemo(() => {
    if (!activeContent?.problemIdentification) return '';
    return [
      ...activeContent.problemIdentification.selectedIssues,
      activeContent.problemIdentification.customIssue,
    ]
      .filter(Boolean)
      .join('; ');
  }, [activeContent?.problemIdentification]);

  const [suspectedCause, setSuspectedCause] = useState('');
  const [selectedActions, setSelectedActions] = useState<string[]>([]);
  const [customAction, setCustomAction] = useState('');
  const [priority, setPriority] = useState<CorrectiveAction['priority']>('Tinggi');
  const [notes, setNotes] = useState('');

  const toggleAction = (action: string) => {
    setSelectedActions((prev) =>
      prev.includes(action) ? prev.filter((a) => a !== action) : [...prev, action]
    );
  };

  if (!activeContent) {
    return (
      <div className="max-w-3xl mx-auto">
        <WorkflowBanner
          stepLabel="Tahap 3 · Cabang NON ACC"
          title="Tindakan Perbaikan"
          subtitle="Tentukan langkah perbaikan sebelum menjadwalkan ulang konten."
          backTo="identifikasi-masalah"
        />
      </div>
    );
  }

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (selectedActions.length === 0 && !customAction.trim()) {
      showToast('Pilih atau tuliskan minimal satu tindakan perbaikan.', 'error');
      return;
    }
    if (!suspectedCause.trim()) {
      showToast('Tuliskan dugaan penyebab masalah terlebih dahulu.', 'error');
      return;
    }

    saveCorrectiveAction(activeContent.id, {
      issueSummary: issueSummary || 'Performa belum memenuhi target',
      suspectedCause: suspectedCause.trim(),
      selectedActions,
      customAction: customAction.trim(),
      priority,
      notes: notes.trim(),
      createdAt: new Date().toISOString(),
    });
  };

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      <WorkflowBanner
        stepLabel="Tahap 3 · Perbaikan & Penjadwalan Ulang"
        title="Tindakan Perbaikan"
        subtitle="Rencanakan perbaikan konkret lalu kembali ke Penjadwalan dan Publikasi untuk optimasi ulang."
        backTo="identifikasi-masalah"
      />

      <form
        onSubmit={handleSubmit}
        className="rounded-3xl bg-white/90 border border-[#EAD2CA] p-5 sm:p-7 shadow-xs space-y-6"
      >
        <div className="rounded-2xl bg-[#FDF6F3] border border-[#EAD4CC] p-4 flex items-start gap-3">
          <Wrench className="w-5 h-5 text-[#704344] shrink-0 mt-0.5" />
          <div className="text-xs sm:text-sm text-[#4A2C2D]">
            <p className="font-bold">Masalah yang Ditemukan:</p>
            <p className="mt-0.5 text-[#633F40]">
              {issueSummary || 'Belum ada identifikasi masalah tercatat.'}
            </p>
          </div>
        </div>

        <div>
          <label htmlFor="suspectedCause" className="block text-sm font-bold text-[#4A2C2D] mb-1.5">
            Penyebab atau Dugaan Penyebab <span className="text-[#B94150]">*</span>
          </label>
          <textarea
            id="suspectedCause"
            rows={2}
            value={suspectedCause}
            onChange={(e) => setSuspectedCause(e.target.value)}
            placeholder="Contoh: Jam posting pukul 11.00 WIB kurang sesuai karena audiens pekerja aktif pada sore hari."
            className="w-full rounded-xl border border-[#DFC2B9] bg-white px-3.5 py-2.5 text-sm"
          />
        </div>

        <div>
          <label className="block text-sm font-bold text-[#4A2C2D] mb-2">
            Tindakan Perbaikan yang Akan Dilakukan <span className="text-[#B94150]">*</span>
          </label>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            {CORRECTIVE_ACTION_OPTIONS.map((action) => {
              const active = selectedActions.includes(action);
              return (
                <button
                  key={action}
                  type="button"
                  onClick={() => toggleAction(action)}
                  className={`min-h-[44px] px-4 py-2.5 rounded-xl border text-left text-xs sm:text-sm font-medium flex items-center justify-between gap-2 transition-colors ${
                    active
                      ? 'bg-[#704344] border-[#704344] text-white'
                      : 'bg-[#FDF7F4] border-[#E4C9C0] text-[#4A2C2D] hover:bg-[#F7E7E2]'
                  }`}
                >
                  <span>{action}</span>
                  {active && <Check className="w-4 h-4 shrink-0" />}
                </button>
              );
            })}
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label htmlFor="customAction" className="block text-sm font-bold text-[#4A2C2D] mb-1.5">
              Tindakan Lainnya (Opsional)
            </label>
            <input
              id="customAction"
              type="text"
              value={customAction}
              onChange={(e) => setCustomAction(e.target.value)}
              placeholder="Contoh: Uji hook 3 detik pertama yang lebih kuat"
              className="w-full rounded-xl border border-[#DFC2B9] bg-white px-3.5 py-2.5 text-sm"
            />
          </div>

          <div>
            <label htmlFor="prioritySelect" className="block text-sm font-bold text-[#4A2C2D] mb-1.5">
              Prioritas Perbaikan
            </label>
            <select
              id="prioritySelect"
              value={priority}
              onChange={(e) => setPriority(e.target.value as CorrectiveAction['priority'])}
              className="w-full rounded-xl border border-[#DFC2B9] bg-white px-3.5 py-2.5 text-sm"
            >
              <option value="Tinggi">Tinggi</option>
              <option value="Sedang">Sedang</option>
              <option value="Rendah">Rendah</option>
            </select>
          </div>
        </div>

        <div>
          <label htmlFor="correctiveNotes" className="block text-sm font-bold text-[#4A2C2D] mb-1.5">
            Catatan Tambahan
          </label>
          <textarea
            id="correctiveNotes"
            rows={2}
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            placeholder="Catatan eksekusi untuk penjadwalan ulang..."
            className="w-full rounded-xl border border-[#DFC2B9] bg-white px-3.5 py-2.5 text-sm"
          />
        </div>

        <div className="pt-4 border-t border-[#EFE0DB] flex flex-wrap items-center justify-between gap-3">
          <button
            type="button"
            onClick={() => navigate('identifikasi-masalah', activeContent.id)}
            className="min-h-[42px] inline-flex items-center gap-2 rounded-xl border border-[#DFC2B9] bg-white hover:bg-[#FDF2EE] text-[#5A3435] px-4 py-2 text-sm font-semibold"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Kembali</span>
          </button>

          <button
            type="submit"
            className="min-h-[42px] inline-flex items-center gap-2 rounded-xl bg-[#704344] hover:bg-[#583334] text-white px-5 py-2 text-sm font-semibold"
          >
            <span>Simpan &amp; Kembali ke Penjadwalan</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </form>
    </div>
  );
};
