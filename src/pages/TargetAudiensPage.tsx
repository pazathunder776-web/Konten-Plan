import React, { useEffect, useState } from 'react';
import { ArrowLeft, ArrowRight, BookmarkPlus, Save, Trash2, Users } from 'lucide-react';
import { useKontenPlan } from '../context/KontenPlanContext';
import { AUDIENCE_CATEGORIES } from '../constants/workflow';
import { WorkflowBanner } from '../components/WorkflowBanner';
import { TargetAudience } from '../types/kontenplan';

export const TargetAudiensPage: React.FC = () => {
  const {
    state,
    activeContent,
    createNewContent,
    updateContent,
    saveAudiencePreset,
    deleteAudiencePreset,
    navigate,
    showToast,
  } = useKontenPlan();

  const [category, setCategory] = useState('');
  const [customCategory, setCustomCategory] = useState('');
  const [ageRange, setAgeRange] = useState('');
  const [gender, setGender] = useState('');
  const [location, setLocation] = useState('');
  const [occupation, setOccupation] = useState('');
  const [interests, setInterests] = useState('');
  const [socialHabits, setSocialHabits] = useState('');
  const [characteristics, setCharacteristics] = useState('');
  const [painPoints, setPainPoints] = useState('');
  const [description, setDescription] = useState('');

  useEffect(() => {
    if (!activeContent) return;
    const a = activeContent.audience;
    setCategory(a.category || '');
    setCustomCategory(a.customCategory || '');
    setAgeRange(a.ageRange || '');
    setGender(a.gender || '');
    setLocation(a.location || '');
    setOccupation(a.occupation || '');
    setInterests(a.interests || '');
    setSocialHabits(a.socialHabits || '');
    setCharacteristics(a.characteristics || '');
    setPainPoints(a.painPoints || '');
    setDescription(a.description || '');
  }, [activeContent?.id]);

  const buildPayload = (): TargetAudience => ({
    category,
    customCategory: customCategory.trim(),
    ageRange: ageRange.trim(),
    gender: gender.trim(),
    location: location.trim(),
    occupation: occupation.trim(),
    interests: interests.trim(),
    socialHabits: socialHabits.trim(),
    characteristics: characteristics.trim(),
    painPoints: painPoints.trim(),
    description: description.trim(),
  });

  const handleSave = (goNext: boolean) => {
    if (!category) {
      showToast('Pilih kategori target audiens terlebih dahulu.', 'error');
      return;
    }
    if (!ageRange.trim()) {
      showToast('Rentang usia wajib diisi.', 'error');
      return;
    }

    const target = activeContent || createNewContent();
    updateContent(target.id, (prev) => ({
      ...prev,
      audience: buildPayload(),
    }));
    showToast('Data target audiens berhasil disimpan.');
    if (goNext) {
      navigate('platform', target.id);
    }
  };

  const applyPreset = (preset: TargetAudience) => {
    setCategory(preset.category || '');
    setCustomCategory(preset.customCategory || '');
    setAgeRange(preset.ageRange || '');
    setGender(preset.gender || '');
    setLocation(preset.location || '');
    setOccupation(preset.occupation || '');
    setInterests(preset.interests || '');
    setSocialHabits(preset.socialHabits || '');
    setCharacteristics(preset.characteristics || '');
    setPainPoints(preset.painPoints || '');
    setDescription(preset.description || '');
    showToast(`Profil "${preset.presetName || preset.category}" diterapkan.`);
  };

  return (
    <div className="max-w-4xl mx-auto">
      <WorkflowBanner
        stepLabel="Tahap 1 · Langkah 2 dari 5"
        title="Target Audiens"
        subtitle="Definisikan siapa audiens yang dituju agar pesan, gaya bahasa, dan waktu posting tepat sasaran."
        backTo="tujuan"
      />

      {state.savedAudiences.length > 0 && (
        <section className="mb-6 rounded-2xl bg-white/85 border border-[#EAD2CA] p-4">
          <p className="text-xs font-bold text-[#5A3435] mb-2.5 flex items-center gap-1.5">
            <Users className="w-3.5 h-3.5" />
            <span>Profil Audiens Tersimpan (Klik untuk Terapkan)</span>
          </p>
          <div className="flex flex-wrap gap-2">
            {state.savedAudiences.map((preset) => (
              <div
                key={preset.id}
                className="inline-flex items-center gap-1 rounded-xl border border-[#DFC2B9] bg-[#FDF6F3] pl-3 pr-1.5 py-1"
              >
                <button
                  type="button"
                  onClick={() => applyPreset(preset)}
                  className="text-xs font-semibold text-[#4A2C2D] hover:underline"
                >
                  {preset.presetName || preset.category}
                </button>
                {preset.id && (
                  <button
                    type="button"
                    onClick={() => deleteAudiencePreset(preset.id!)}
                    className="p-1 rounded-lg text-[#9C2B39] hover:bg-[#FCE2E4]"
                    aria-label="Hapus profil audiens"
                  >
                    <Trash2 className="w-3 h-3" />
                  </button>
                )}
              </div>
            ))}
          </div>
        </section>
      )}

      <form
        onSubmit={(e) => {
          e.preventDefault();
          handleSave(true);
        }}
        className="rounded-3xl bg-white/90 border border-[#EAD2CA] p-5 sm:p-7 shadow-xs space-y-5"
      >
        <div>
          <label className="block text-sm font-bold text-[#4A2C2D] mb-2">
            Kategori Audiens <span className="text-[#B94150]">*</span>
          </label>
          <div className="flex flex-wrap gap-2">
            {AUDIENCE_CATEGORIES.map((cat) => {
              const active = category === cat;
              return (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setCategory(cat)}
                  className={`min-h-[40px] px-4 py-2 rounded-xl border text-xs sm:text-sm font-semibold transition-colors ${
                    active
                      ? 'bg-[#704344] border-[#704344] text-white'
                      : 'bg-[#FDF7F4] border-[#E4C9C0] text-[#4A2C2D] hover:bg-[#F7E7E2]'
                  }`}
                >
                  {cat}
                </button>
              );
            })}
          </div>
          {category === 'Lainnya' && (
            <input
              type="text"
              value={customCategory}
              onChange={(e) => setCustomCategory(e.target.value)}
              placeholder="Tuliskan kategori audiens spesifik..."
              className="mt-2.5 w-full rounded-xl border border-[#DFC2B9] bg-white px-3.5 py-2.5 text-sm text-[#4A2C2D]"
            />
          )}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div>
            <label htmlFor="ageRange" className="block text-sm font-bold text-[#4A2C2D] mb-1.5">
              Rentang Usia <span className="text-[#B94150]">*</span>
            </label>
            <input
              id="ageRange"
              type="text"
              value={ageRange}
              onChange={(e) => setAgeRange(e.target.value)}
              placeholder="Contoh: 18–25 tahun"
              className="w-full rounded-xl border border-[#DFC2B9] bg-white px-3.5 py-2.5 text-sm text-[#4A2C2D]"
            />
          </div>

          <div>
            <label htmlFor="gender" className="block text-sm font-bold text-[#4A2C2D] mb-1.5">
              Jenis Kelamin (Opsional)
            </label>
            <select
              id="gender"
              value={gender}
              onChange={(e) => setGender(e.target.value)}
              className="w-full rounded-xl border border-[#DFC2B9] bg-white px-3.5 py-2.5 text-sm text-[#4A2C2D]"
            >
              <option value="">Semua Jenis Kelamin</option>
              <option value="Perempuan">Perempuan</option>
              <option value="Laki-laki">Laki-laki</option>
            </select>
          </div>

          <div>
            <label htmlFor="location" className="block text-sm font-bold text-[#4A2C2D] mb-1.5">
              Lokasi / Wilayah
            </label>
            <input
              id="location"
              type="text"
              value={location}
              onChange={(e) => setLocation(e.target.value)}
              placeholder="Contoh: Jabodetabek / Seluruh Indonesia"
              className="w-full rounded-xl border border-[#DFC2B9] bg-white px-3.5 py-2.5 text-sm text-[#4A2C2D]"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label htmlFor="occupation" className="block text-sm font-bold text-[#4A2C2D] mb-1.5">
              Pekerjaan atau Status
            </label>
            <input
              id="occupation"
              type="text"
              value={occupation}
              onChange={(e) => setOccupation(e.target.value)}
              placeholder="Contoh: Mahasiswa akhir & pekerja kantoran pemula"
              className="w-full rounded-xl border border-[#DFC2B9] bg-white px-3.5 py-2.5 text-sm text-[#4A2C2D]"
            />
          </div>

          <div>
            <label htmlFor="interests" className="block text-sm font-bold text-[#4A2C2D] mb-1.5">
              Minat dan Ketertarikan
            </label>
            <input
              id="interests"
              type="text"
              value={interests}
              onChange={(e) => setInterests(e.target.value)}
              placeholder="Contoh: Produktivitas, self-care, desain minimalis"
              className="w-full rounded-xl border border-[#DFC2B9] bg-white px-3.5 py-2.5 text-sm text-[#4A2C2D]"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label htmlFor="socialHabits" className="block text-sm font-bold text-[#4A2C2D] mb-1.5">
              Kebiasaan Menggunakan Media Sosial
            </label>
            <textarea
              id="socialHabits"
              rows={2}
              value={socialHabits}
              onChange={(e) => setSocialHabits(e.target.value)}
              placeholder="Contoh: Aktif scrolling Reels & TikTok pukul 17.00–21.00 WIB"
              className="w-full rounded-xl border border-[#DFC2B9] bg-white px-3.5 py-2.5 text-sm text-[#4A2C2D]"
            />
          </div>

          <div>
            <label htmlFor="characteristics" className="block text-sm font-bold text-[#4A2C2D] mb-1.5">
              Karakteristik Audiens
            </label>
            <textarea
              id="characteristics"
              rows={2}
              value={characteristics}
              onChange={(e) => setCharacteristics(e.target.value)}
              placeholder="Contoh: Menyukai konten visual singkat, cepat dipahami, dan aplikatif"
              className="w-full rounded-xl border border-[#DFC2B9] bg-white px-3.5 py-2.5 text-sm text-[#4A2C2D]"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label htmlFor="painPoints" className="block text-sm font-bold text-[#4A2C2D] mb-1.5">
              Kebutuhan atau Permasalahan Audiens
            </label>
            <textarea
              id="painPoints"
              rows={2}
              value={painPoints}
              onChange={(e) => setPainPoints(e.target.value)}
              placeholder="Contoh: Kesulitan mengatur waktu dan mencari referensi tepercaya"
              className="w-full rounded-xl border border-[#DFC2B9] bg-white px-3.5 py-2.5 text-sm text-[#4A2C2D]"
            />
          </div>

          <div>
            <label htmlFor="audienceDesc" className="block text-sm font-bold text-[#4A2C2D] mb-1.5">
              Deskripsi Audiens Spesifik
            </label>
            <textarea
              id="audienceDesc"
              rows={2}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Tambahkan catatan detail mengenai persona audiens..."
              className="w-full rounded-xl border border-[#DFC2B9] bg-white px-3.5 py-2.5 text-sm text-[#4A2C2D]"
            />
          </div>
        </div>

        <div className="pt-4 border-t border-[#EFE0DB] flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => navigate('tujuan')}
              className="min-h-[42px] inline-flex items-center gap-2 rounded-xl border border-[#DFC2B9] bg-white hover:bg-[#FDF2EE] text-[#5A3435] px-4 py-2 text-sm font-semibold transition-colors"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>Kembali</span>
            </button>

            <button
              type="button"
              onClick={() => {
                if (!category) {
                  showToast('Pilih kategori sebelum menyimpan sebagai preset.', 'error');
                  return;
                }
                saveAudiencePreset(buildPayload());
              }}
              className="min-h-[42px] inline-flex items-center gap-1.5 rounded-xl border border-[#DFC2B9] bg-[#FDF7F4] hover:bg-[#F5E4DF] text-[#5A3435] px-3.5 py-2 text-xs sm:text-sm font-semibold transition-colors"
            >
              <BookmarkPlus className="w-4 h-4" />
              <span>Simpan sebagai Profil</span>
            </button>
          </div>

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
