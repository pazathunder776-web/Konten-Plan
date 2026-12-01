import React, { useEffect, useState } from 'react';
import { ArrowLeft, ArrowRight, Check, Save } from 'lucide-react';
import { useKontenPlan } from '../context/KontenPlanContext';
import { CONTENT_TYPES, PLATFORM_OPTIONS } from '../constants/workflow';
import { PlatformId } from '../types/kontenplan';
import { WorkflowBanner } from '../components/WorkflowBanner';
import { PlatformIcon } from '../components/PlatformIcon';

export const PlatformFormatPage: React.FC = () => {
  const { activeContent, createNewContent, updateContent, navigate, showToast } = useKontenPlan();

  const [selectedPlatforms, setSelectedPlatforms] = useState<PlatformId[]>([]);
  const [customPlatformName, setCustomPlatformName] = useState('');
  const [formatsByPlatform, setFormatsByPlatform] = useState<Partial<Record<PlatformId, string[]>>>(
    {}
  );
  const [title, setTitle] = useState('');
  const [shortDescription, setShortDescription] = useState('');
  const [contentType, setContentType] = useState('');
  const [keyMessage, setKeyMessage] = useState('');
  const [cta, setCta] = useState('');

  useEffect(() => {
    if (!activeContent) return;
    setSelectedPlatforms(activeContent.platformConfig.platforms || []);
    setCustomPlatformName(activeContent.platformConfig.customPlatformName || '');
    setFormatsByPlatform(activeContent.platformConfig.formatsByPlatform || {});
    setTitle(activeContent.title || '');
    setShortDescription(activeContent.shortDescription || '');
    setContentType(activeContent.platformConfig.contentType || '');
    setKeyMessage(activeContent.platformConfig.keyMessage || activeContent.goal.keyMessage || '');
    setCta(activeContent.platformConfig.cta || '');
  }, [activeContent?.id]);

  const togglePlatform = (platformId: PlatformId) => {
    setSelectedPlatforms((prev) => {
      if (prev.includes(platformId)) {
        const next = prev.filter((p) => p !== platformId);
        return next;
      }
      return [...prev, platformId];
    });
  };

  const toggleFormat = (platformId: PlatformId, format: string) => {
    setFormatsByPlatform((prev) => {
      const current = prev[platformId] || [];
      const next = current.includes(format)
        ? current.filter((f) => f !== format)
        : [...current, format];
      return { ...prev, [platformId]: next };
    });
  };

  const handleSave = (goNext: boolean) => {
    if (selectedPlatforms.length === 0) {
      showToast('Pilih minimal satu platform distribusi konten.', 'error');
      return;
    }
    const missingFormat = selectedPlatforms.find(
      (p) => !formatsByPlatform[p] || formatsByPlatform[p]!.length === 0
    );
    if (missingFormat) {
      const pName = PLATFORM_OPTIONS.find((x) => x.id === missingFormat)?.name || missingFormat;
      showToast(`Pilih minimal satu format untuk platform ${pName}.`, 'error');
      return;
    }
    if (!title.trim()) {
      showToast('Judul konten wajib diisi.', 'error');
      return;
    }

    const cleanedFormats: Partial<Record<PlatformId, string[]>> = {};
    for (const p of selectedPlatforms) {
      cleanedFormats[p] = formatsByPlatform[p] || [];
    }

    const target = activeContent || createNewContent();
    updateContent(target.id, (prev) => ({
      ...prev,
      title: title.trim(),
      shortDescription: shortDescription.trim(),
      platformConfig: {
        platforms: selectedPlatforms,
        customPlatformName: customPlatformName.trim(),
        formatsByPlatform: cleanedFormats,
        contentType,
        keyMessage: keyMessage.trim(),
        cta: cta.trim(),
      },
    }));

    showToast('Platform dan format konten berhasil disimpan.');
    if (goNext) {
      navigate('frekuensi', target.id);
    }
  };

  return (
    <div className="max-w-4xl mx-auto">
      <WorkflowBanner
        stepLabel="Tahap 1 · Langkah 3 dari 5"
        title="Platform & Format"
        subtitle="Pilih satu atau beberapa platform media sosial beserta format konten yang paling sesuai."
        backTo="audiens"
      />

      <form
        onSubmit={(e) => {
          e.preventDefault();
          handleSave(true);
        }}
        className="rounded-3xl bg-white/90 border border-[#EAD2CA] p-5 sm:p-7 shadow-xs space-y-6"
      >
        {/* Multi-select Platform */}
        <div>
          <label className="block text-sm font-bold text-[#4A2C2D] mb-2">
            Pilih Platform Distribusi <span className="text-[#B94150]">*</span>
          </label>
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-2.5">
            {PLATFORM_OPTIONS.map((platform) => {
              const active = selectedPlatforms.includes(platform.id);
              return (
                <button
                  key={platform.id}
                  type="button"
                  onClick={() => togglePlatform(platform.id)}
                  className={`min-h-[54px] px-3.5 py-2.5 rounded-2xl border flex items-center gap-3 text-left transition-colors ${
                    active
                      ? 'bg-[#704344] border-[#704344] text-white'
                      : 'bg-[#FDF7F4] border-[#E4C9C0] text-[#4A2C2D] hover:bg-[#F7E7E2]'
                  }`}
                >
                  <PlatformIcon platform={platform.id} size={28} className="shrink-0" />
                  <span className="text-xs sm:text-sm font-semibold truncate flex-1">
                    {platform.name}
                  </span>
                  {active && <Check className="w-4 h-4 shrink-0" />}
                </button>
              );
            })}
          </div>

          {selectedPlatforms.includes('lainnya') && (
            <div className="mt-3">
              <label className="block text-xs font-semibold text-[#5A3435] mb-1">
                Nama Platform Lainnya
              </label>
              <input
                type="text"
                value={customPlatformName}
                onChange={(e) => setCustomPlatformName(e.target.value)}
                placeholder="Contoh: Threads, Pinterest, Website Blog"
                className="w-full rounded-xl border border-[#DFC2B9] bg-white px-3.5 py-2.5 text-sm text-[#4A2C2D]"
              />
            </div>
          )}
        </div>

        {/* Dynamic Format Options per Selected Platform */}
        {selectedPlatforms.length > 0 && (
          <div className="space-y-4 rounded-2xl bg-[#FDF6F3] border border-[#EAD4CC] p-4 sm:p-5">
            <h2 className="font-display text-sm font-bold text-[#4A2C2D]">
              Pilih Format Konten per Platform <span className="text-[#B94150]">*</span>
            </h2>
            <div className="space-y-4">
              {selectedPlatforms.map((platformId) => {
                const pInfo = PLATFORM_OPTIONS.find((p) => p.id === platformId)!;
                const chosen = formatsByPlatform[platformId] || [];
                return (
                  <div key={platformId} className="space-y-2">
                    <div className="flex items-center gap-2">
                      <PlatformIcon platform={platformId} size={22} />
                      <span className="text-xs sm:text-sm font-bold text-[#4A2C2D]">
                        {platformId === 'lainnya' && customPlatformName.trim()
                          ? customPlatformName.trim()
                          : pInfo.name}
                      </span>
                    </div>
                    <div className="flex flex-wrap gap-2">
                      {pInfo.formats.map((fmt) => {
                        const isChosen = chosen.includes(fmt);
                        return (
                          <button
                            key={fmt}
                            type="button"
                            onClick={() => toggleFormat(platformId, fmt)}
                            className={`min-h-[38px] px-3.5 py-1.5 rounded-xl border text-xs font-semibold transition-colors ${
                              isChosen
                                ? 'bg-[#D88F98] border-[#C47781] text-white'
                                : 'bg-white border-[#DFC2B9] text-[#5A3435] hover:bg-[#F8EBE7]'
                            }`}
                          >
                            {fmt}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* Metadata Detail */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label htmlFor="contentTitle" className="block text-sm font-bold text-[#4A2C2D] mb-1.5">
              Judul Konten <span className="text-[#B94150]">*</span>
            </label>
            <input
              id="contentTitle"
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Contoh: 5 Cara Menjaga Kelembapan Kulit Saat Bekerja"
              className="w-full rounded-xl border border-[#DFC2B9] bg-white px-3.5 py-2.5 text-sm text-[#4A2C2D]"
            />
          </div>

          <div>
            <label htmlFor="contentType" className="block text-sm font-bold text-[#4A2C2D] mb-1.5">
              Jenis / Kategori Konten
            </label>
            <select
              id="contentType"
              value={contentType}
              onChange={(e) => setContentType(e.target.value)}
              className="w-full rounded-xl border border-[#DFC2B9] bg-white px-3.5 py-2.5 text-sm text-[#4A2C2D]"
            >
              <option value="">Pilih jenis konten</option>
              {CONTENT_TYPES.map((t) => (
                <option key={t} value={t}>
                  {t}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div>
          <label htmlFor="shortDesc" className="block text-sm font-bold text-[#4A2C2D] mb-1.5">
            Deskripsi Singkat Konten
          </label>
          <textarea
            id="shortDesc"
            rows={2}
            value={shortDescription}
            onChange={(e) => setShortDescription(e.target.value)}
            placeholder="Ringkasan konsep visual atau isi konten yang akan diproduksi..."
            className="w-full rounded-xl border border-[#DFC2B9] bg-white px-3.5 py-2.5 text-sm text-[#4A2C2D]"
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label htmlFor="pfKeyMsg" className="block text-sm font-bold text-[#4A2C2D] mb-1.5">
              Pesan Utama
            </label>
            <input
              id="pfKeyMsg"
              type="text"
              value={keyMessage}
              onChange={(e) => setKeyMessage(e.target.value)}
              placeholder="Poin inti yang harus diingat audiens"
              className="w-full rounded-xl border border-[#DFC2B9] bg-white px-3.5 py-2.5 text-sm text-[#4A2C2D]"
            />
          </div>

          <div>
            <label htmlFor="ctaInput" className="block text-sm font-bold text-[#4A2C2D] mb-1.5">
              Call to Action (CTA)
            </label>
            <input
              id="ctaInput"
              type="text"
              value={cta}
              onChange={(e) => setCta(e.target.value)}
              placeholder="Contoh: Simpan postingan ini & tulis pendapatmu di komentar!"
              className="w-full rounded-xl border border-[#DFC2B9] bg-white px-3.5 py-2.5 text-sm text-[#4A2C2D]"
            />
          </div>
        </div>

        <div className="pt-4 border-t border-[#EFE0DB] flex flex-wrap items-center justify-between gap-3">
          <button
            type="button"
            onClick={() => navigate('audiens')}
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
