import React, { useEffect, useMemo, useState } from 'react';
import { ArrowLeft, ArrowRight, Check, Lightbulb, Save } from 'lucide-react';
import { useKontenPlan } from '../context/KontenPlanContext';
import { GOAL_OPTIONS } from '../constants/workflow';
import { WorkflowBanner } from '../components/WorkflowBanner';

export const TujuanKontenPage: React.FC = () => {
  const { state, activeContent, createNewContent, updateContent, navigate, showToast } =
    useKontenPlan();

  const [selectedGoals, setSelectedGoals] = useState<string[]>([]);
  const [customGoal, setCustomGoal] = useState('');
  const [campaignTheme, setCampaignTheme] = useState('');
  const [description, setDescription] = useState('');
  const [keyMessage, setKeyMessage] = useState('');
  const [expectedOutcome, setExpectedOutcome] = useState('');
  const [kpi, setKpi] = useState('');

  useEffect(() => {
    if (!activeContent) return;
    setSelectedGoals(activeContent.goal.selectedGoals || []);
    setCustomGoal(activeContent.goal.customGoal || '');
    setCampaignTheme(activeContent.goal.campaignTheme || '');
    setDescription(activeContent.goal.description || '');
    setKeyMessage(activeContent.goal.keyMessage || '');
    setExpectedOutcome(activeContent.goal.expectedOutcome || '');
    setKpi(activeContent.goal.kpi || '');
  }, [activeContent?.id]);

  // Previous evaluation insights as optimization reference for next planning cycle
  const pastRecommendations = useMemo(() => {
    return state.contents
      .filter((c) => c.evaluation && c.id !== activeContent?.id)
      .map((c) => ({
        title: c.title || c.goal.campaignTheme || c.id,
        bestTime: c.evaluation!.effectivePostingTime,
        bestPlatform: c.evaluation!.bestPerformingPlatform,
        recommendation: c.evaluation!.nextScheduleRecommendation,
      }))
      .slice(0, 3);
  }, [state.contents, activeContent?.id]);

  const toggleGoal = (goal: string) => {
    setSelectedGoals((prev) =>
      prev.includes(goal) ? prev.filter((g) => g !== goal) : [...prev, goal]
    );
  };

  const handleSave = (goNext: boolean) => {
    if (selectedGoals.length === 0) {
      showToast('Pilih minimal satu tujuan konten terlebih dahulu.', 'error');
      return;
    }
    if (!campaignTheme.trim()) {
      showToast('Nama atau tema kampanye wajib diisi.', 'error');
      return;
    }

    const target = activeContent || createNewContent();
    updateContent(target.id, (prev) => ({
      ...prev,
      title: prev.title || campaignTheme.trim(),
      goal: {
        selectedGoals,
        customGoal: customGoal.trim(),
        campaignTheme: campaignTheme.trim(),
        description: description.trim(),
        keyMessage: keyMessage.trim(),
        expectedOutcome: expectedOutcome.trim(),
        kpi: kpi.trim(),
      },
    }));

    showToast('Tujuan konten berhasil disimpan.');
    if (goNext) {
      navigate('audiens', target.id);
    }
  };

  return (
    <div className="max-w-4xl mx-auto">
      <WorkflowBanner
        stepLabel="Tahap 1 · Langkah 1 dari 5"
        title="Tujuan Konten"
        subtitle="Tentukan arah strategis, tema kampanye, pesan utama, dan indikator keberhasilan kontenmu."
        backTo="beranda"
      />

      {pastRecommendations.length > 0 && (
        <div className="mb-6 rounded-2xl bg-[#FFF6E5] border border-[#E7CE98] p-4">
          <div className="flex items-center gap-2 text-sm font-bold text-[#6E4F0B] mb-2">
            <Lightbulb className="w-4 h-4 shrink-0" />
            <span>Referensi Optimasi dari Evaluasi Konten Sebelumnya</span>
          </div>
          <div className="space-y-2">
            {pastRecommendations.map((rec, i) => (
              <div key={i} className="text-xs text-[#6B5016] bg-white/75 rounded-xl px-3 py-2 border border-[#EDDCAE]">
                <span className="font-bold">{rec.title}:</span>{' '}
                {rec.recommendation || 'Optimalkan jadwal sesuai hasil sebelumnya.'}{' '}
                {rec.bestPlatform && <span>· Platform terbaik: {rec.bestPlatform}</span>}{' '}
                {rec.bestTime && <span>· Waktu efektif: {rec.bestTime}</span>}
              </div>
            ))}
          </div>
        </div>
      )}

      <form
        onSubmit={(e) => {
          e.preventDefault();
          handleSave(true);
        }}
        className="rounded-3xl bg-white/90 border border-[#EAD2CA] p-5 sm:p-7 shadow-xs space-y-6"
      >
        {/* Multi-select Tujuan */}
        <div>
          <label className="block text-sm font-bold text-[#4A2C2D] mb-1">
            Pilihan Tujuan Konten <span className="text-[#B94150]">*</span>
          </label>
          <p className="text-xs text-[#7D5758] mb-3">
            Kamu dapat memilih lebih dari satu tujuan sesuai kebutuhan kampanye.
          </p>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            {GOAL_OPTIONS.map((goal) => {
              const active = selectedGoals.includes(goal);
              return (
                <button
                  key={goal}
                  type="button"
                  onClick={() => toggleGoal(goal)}
                  className={`min-h-[44px] px-4 py-2.5 rounded-xl border text-left text-sm font-medium flex items-center justify-between gap-2 transition-colors ${
                    active
                      ? 'bg-[#704344] border-[#704344] text-white'
                      : 'bg-[#FDF7F4] border-[#E4C9C0] text-[#4A2C2D] hover:bg-[#F7E7E2]'
                  }`}
                >
                  <span>{goal}</span>
                  {active && <Check className="w-4 h-4 shrink-0" />}
                </button>
              );
            })}
          </div>

          {selectedGoals.includes('Tujuan lainnya') && (
            <div className="mt-3">
              <label className="block text-xs font-semibold text-[#5A3435] mb-1">
                Sebutkan Tujuan Lainnya
              </label>
              <input
                type="text"
                value={customGoal}
                onChange={(e) => setCustomGoal(e.target.value)}
                placeholder="Contoh: Meningkatkan pendaftaran webinar akhir bulan"
                className="w-full rounded-xl border border-[#DFC2B9] bg-white px-3.5 py-2.5 text-sm text-[#4A2C2D]"
              />
            </div>
          )}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label htmlFor="campaignTheme" className="block text-sm font-bold text-[#4A2C2D] mb-1.5">
              Nama / Tema Kampanye <span className="text-[#B94150]">*</span>
            </label>
            <input
              id="campaignTheme"
              type="text"
              value={campaignTheme}
              onChange={(e) => setCampaignTheme(e.target.value)}
              placeholder="Contoh: Edukasi Produk Skincare Alami"
              className="w-full rounded-xl border border-[#DFC2B9] bg-white px-3.5 py-2.5 text-sm text-[#4A2C2D]"
            />
          </div>

          <div>
            <label htmlFor="kpi" className="block text-sm font-bold text-[#4A2C2D] mb-1.5">
              Indikator Keberhasilan (KPI)
            </label>
            <input
              id="kpi"
              type="text"
              value={kpi}
              onChange={(e) => setKpi(e.target.value)}
              placeholder="Contoh: 5.000 views & Engagement Rate >= 4%"
              className="w-full rounded-xl border border-[#DFC2B9] bg-white px-3.5 py-2.5 text-sm text-[#4A2C2D]"
            />
          </div>
        </div>

        <div>
          <label htmlFor="goalDescription" className="block text-sm font-bold text-[#4A2C2D] mb-1.5">
            Deskripsi Tujuan Konten
          </label>
          <textarea
            id="goalDescription"
            rows={3}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Jelaskan latar belakang dan konteks mengapa konten ini dibuat..."
            className="w-full rounded-xl border border-[#DFC2B9] bg-white px-3.5 py-2.5 text-sm text-[#4A2C2D]"
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label htmlFor="keyMessage" className="block text-sm font-bold text-[#4A2C2D] mb-1.5">
              Pesan Utama yang Ingin Disampaikan
            </label>
            <textarea
              id="keyMessage"
              rows={2}
              value={keyMessage}
              onChange={(e) => setKeyMessage(e.target.value)}
              placeholder="Contoh: Perawatan kulit sehat dimulai dari bahan alami yang aman setiap hari."
              className="w-full rounded-xl border border-[#DFC2B9] bg-white px-3.5 py-2.5 text-sm text-[#4A2C2D]"
            />
          </div>

          <div>
            <label htmlFor="expectedOutcome" className="block text-sm font-bold text-[#4A2C2D] mb-1.5">
              Hasil yang Ingin Dicapai
            </label>
            <textarea
              id="expectedOutcome"
              rows={2}
              value={expectedOutcome}
              onChange={(e) => setExpectedOutcome(e.target.value)}
              placeholder="Contoh: Audiens menyimpan postingan dan mengklik tautan di bio."
              className="w-full rounded-xl border border-[#DFC2B9] bg-white px-3.5 py-2.5 text-sm text-[#4A2C2D]"
            />
          </div>
        </div>

        <div className="pt-4 border-t border-[#EFE0DB] flex flex-wrap items-center justify-between gap-3">
          <button
            type="button"
            onClick={() => navigate('beranda')}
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
              <span>Lanjutkan</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </form>
    </div>
  );
};
