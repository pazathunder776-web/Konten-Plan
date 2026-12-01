import React from 'react';
import { ArrowLeft, Plus } from 'lucide-react';
import { useKontenPlan } from '../context/KontenPlanContext';
import { StatusBadge } from './StatusBadge';

interface WorkflowBannerProps {
  stepLabel: string;
  title: string;
  subtitle: string;
  backTo?: 'beranda' | 'tujuan' | 'audiens' | 'platform' | 'frekuensi' | 'kalender' | 'produksi' | 'penjadwalan' | 'monitoring' | 'identifikasi-masalah';
  hideContentSelector?: boolean;
}

export const WorkflowBanner: React.FC<WorkflowBannerProps> = ({
  stepLabel,
  title,
  subtitle,
  backTo = 'beranda',
  hideContentSelector = false,
}) => {
  const { state, activeContent, setActiveContentId, createNewContent, navigate } = useKontenPlan();

  return (
    <div className="mb-6 space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => navigate(backTo)}
            className="min-h-[40px] min-w-[40px] rounded-xl bg-[#FDF2EE] border border-[#E5C9C0] text-[#704344] hover:bg-[#F5E1DA] flex items-center justify-center transition-colors"
            aria-label="Kembali"
            title="Kembali"
          >
            <ArrowLeft className="w-4 h-4" />
          </button>
          <div>
            <p className="text-xs font-medium text-[#8D5B5C]">{stepLabel}</p>
            <h1 className="text-xl sm:text-2xl font-bold text-[#4A2C2D] leading-tight">{title}</h1>
          </div>
        </div>

        {!hideContentSelector && (
          <div className="flex flex-wrap items-center gap-2">
            {state.contents.length > 0 && (
              <select
                value={activeContent?.id || ''}
                onChange={(e) => setActiveContentId(e.target.value)}
                aria-label="Pilih konten aktif"
                className="min-h-[40px] max-w-[240px] rounded-xl border border-[#DFC2B9] bg-white px-3 py-1.5 text-xs sm:text-sm font-medium text-[#4A2C2D]"
              >
                {state.contents.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.title || c.goal.campaignTheme || `Konten ${c.id}`} ({c.status})
                  </option>
                ))}
              </select>
            )}
            <button
              type="button"
              onClick={() => createNewContent()}
              className="min-h-[40px] inline-flex items-center gap-1.5 rounded-xl bg-[#704344] hover:bg-[#583334] text-white px-3.5 py-2 text-xs sm:text-sm font-semibold transition-colors whitespace-nowrap"
            >
              <Plus className="w-4 h-4" />
              <span>Konten Baru</span>
            </button>
          </div>
        )}
      </div>

      <div className="flex flex-wrap items-center justify-between gap-2 rounded-2xl bg-white/80 border border-[#EAD4CC] px-4 py-3">
        <p className="text-xs sm:text-sm text-[#633F40]">{subtitle}</p>
        {!hideContentSelector && activeContent && (
          <div className="flex items-center gap-2 text-xs text-[#704344]">
            <span className="font-mono text-[11px] text-[#8D5B5C]">{activeContent.id}</span>
            <span aria-hidden="true">·</span>
            <StatusBadge status={activeContent.status} compact />
          </div>
        )}
      </div>
    </div>
  );
};
