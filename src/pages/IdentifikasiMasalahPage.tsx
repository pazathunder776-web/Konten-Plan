import React, { useEffect, useState } from 'react';
import { AlertTriangle, ArrowLeft, ArrowRight, Check } from 'lucide-react';
import { useKontenPlan } from '../context/KontenPlanContext';
import { MONITORING_ISSUE_OPTIONS } from '../constants/workflow';
import { WorkflowBanner } from '../components/WorkflowBanner';

export const IdentifikasiMasalahPage: React.FC = () => {
  const { activeContent, saveProblemIdentification, navigate, showToast } = useKontenPlan();

  const [selectedIssues, setSelectedIssues] = useState<string[]>([]);
  const [customIssue, setCustomIssue] = useState('');

  useEffect(() => {
    if (!activeContent?.problemIdentification) {
      setSelectedIssues([]);
      setCustomIssue('');
      return;
    }
    setSelectedIssues(activeContent.problemIdentification.selectedIssues || []);
    setCustomIssue(activeContent.problemIdentification.customIssue || '');
  }, [activeContent?.id]);

  const toggleIssue = (issue: string) => {
    setSelectedIssues((prev) =>
      prev.includes(issue) ? prev.filter((i) => i !== issue) : [...prev, issue]
    );
  };

  if (!activeContent) {
    return (
      <div className="max-w-3xl mx-auto">
        <WorkflowBanner
          stepLabel="Tahap 3 · Monitoring NON ACC"
          title="Identifikasi Masalah"
          subtitle="Pilih konten untuk mencatat kendala performa yang ditemukan."
          backTo="monitoring"
        />
      </div>
    );
  }

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (selectedIssues.length === 0 && !customIssue.trim()) {
      showToast('Pilih atau tuliskan minimal satu masalah yang ditemukan.', 'error');
      return;
    }
    saveProblemIdentification(activeContent.id, {
      selectedIssues,
      customIssue: customIssue.trim(),
      identifiedAt: new Date().toISOString(),
    });
  };

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      <WorkflowBanner
        stepLabel="Tahap 3 · Cabang NON ACC"
        title="Identifikasi Masalah"
        subtitle="Catat penyebab dan kendala performa konten yang belum mencapai target."
        backTo="monitoring"
      />

      <form
        onSubmit={handleSubmit}
        className="rounded-3xl bg-white/90 border border-[#EAD2CA] p-5 sm:p-7 shadow-xs space-y-6"
      >
        <div className="rounded-2xl bg-[#FFF4F5] border border-[#EAB4BA] p-4 flex items-start gap-3">
          <AlertTriangle className="w-5 h-5 text-[#9C2B39] shrink-0 mt-0.5" />
          <div className="text-xs sm:text-sm text-[#6E262E]">
            <p className="font-bold">
              Performa "{activeContent.title || activeContent.id}" Belum Memenuhi Target
            </p>
            {activeContent.monitoring && (
              <p className="mt-0.5 tabular-nums">
                Data terakhir: {activeContent.monitoring.views.toLocaleString('id-ID')} views ·{' '}
                {activeContent.monitoring.engagementRate.toFixed(2)}% Engagement Rate.
              </p>
            )}
          </div>
        </div>

        <div>
          <label className="block text-sm font-bold text-[#4A2C2D] mb-2">
            Pilih Masalah yang Ditemukan <span className="text-[#B94150]">*</span>
          </label>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            {MONITORING_ISSUE_OPTIONS.map((issue) => {
              const active = selectedIssues.includes(issue);
              return (
                <button
                  key={issue}
                  type="button"
                  onClick={() => toggleIssue(issue)}
                  className={`min-h-[44px] px-4 py-2.5 rounded-xl border text-left text-xs sm:text-sm font-medium flex items-center justify-between gap-2 transition-colors ${
                    active
                      ? 'bg-[#704344] border-[#704344] text-white'
                      : 'bg-[#FDF7F4] border-[#E4C9C0] text-[#4A2C2D] hover:bg-[#F7E7E2]'
                  }`}
                >
                  <span>{issue}</span>
                  {active && <Check className="w-4 h-4 shrink-0" />}
                </button>
              );
            })}
          </div>
        </div>

        <div>
          <label htmlFor="customIssue" className="block text-sm font-bold text-[#4A2C2D] mb-1.5">
            Masalah Lainnya (Manual)
          </label>
          <textarea
            id="customIssue"
            rows={3}
            value={customIssue}
            onChange={(e) => setCustomIssue(e.target.value)}
            placeholder="Tuliskan masalah spesifik lainnya yang Anda temukan pada konten ini..."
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
            <span>Kembali ke Monitoring</span>
          </button>

          <button
            type="submit"
            className="min-h-[42px] inline-flex items-center gap-2 rounded-xl bg-[#704344] hover:bg-[#583334] text-white px-5 py-2 text-sm font-semibold"
          >
            <span>Lanjut ke Tindakan Perbaikan</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </form>
    </div>
  );
};
