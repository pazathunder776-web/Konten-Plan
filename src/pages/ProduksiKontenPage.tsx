import React, { useEffect, useRef, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Clock,
  FileText,
  FolderUp,
  Image as ImageIcon,
  RefreshCw,
  Send,
  Trash2,
  Upload,
  Video,
  XCircle,
} from 'lucide-react';
import { useKontenPlan } from '../context/KontenPlanContext';
import { formatFileSize, getPlatformName, PLATFORM_OPTIONS } from '../constants/workflow';
import { MediaFileRef, PlatformId } from '../types/kontenplan';
import {
  deleteMediaBlob,
  generateId,
  getMediaDataUrl,
  saveMediaBlob,
} from '../utils/storage';
import { WorkflowBanner } from '../components/WorkflowBanner';
import { PlatformIcon } from '../components/PlatformIcon';

const MAX_FILE_SIZE_BYTES = 25 * 1024 * 1024; // 25MB

export const ProduksiKontenPage: React.FC = () => {
  const {
    activeContent,
    createNewContent,
    updateContent,
    submitForReview,
    submitReviewDecision,
    resubmitRevision,
    navigate,
    showToast,
  } = useKontenPlan();

  const fileInputRef = useRef<HTMLInputElement>(null);
  const revisionFileInputRef = useRef<HTMLInputElement>(null);

  const [title, setTitle] = useState('');
  const [shortDescription, setShortDescription] = useState('');
  const [caption, setCaption] = useState('');
  const [hashtags, setHashtags] = useState('');
  const [productionNotes, setProductionNotes] = useState('');
  const [plannedDate, setPlannedDate] = useState('');
  const [plannedTime, setPlannedTime] = useState('17:00');
  const [selectedPlatforms, setSelectedPlatforms] = useState<PlatformId[]>([]);
  const [formatsByPlatform, setFormatsByPlatform] = useState<Partial<Record<PlatformId, string[]>>>(
    {}
  );

  // Preview DataURL loaded from IndexedDB
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [prevRevisionPreviewUrl, setPrevRevisionPreviewUrl] = useState<string | null>(null);
  const [uploading, setUploading] = useState(false);

  // Review form state
  const [reviewerNote, setReviewerNote] = useState('');
  const [revisionReason, setRevisionReason] = useState('');
  const [showNonAccForm, setShowNonAccForm] = useState(false);

  // Revision form state
  const [creatorResponse, setCreatorResponse] = useState('');
  const [revisedMedia, setRevisedMedia] = useState<MediaFileRef | null>(null);
  const [revisedPreviewUrl, setRevisedPreviewUrl] = useState<string | null>(null);

  useEffect(() => {
    if (!activeContent) return;
    setTitle(activeContent.title || '');
    setShortDescription(activeContent.shortDescription || '');
    setCaption(activeContent.caption || '');
    setHashtags(activeContent.hashtags || '');
    setProductionNotes(activeContent.productionNotes || '');
    setPlannedDate(activeContent.publication.plannedDate || '');
    setPlannedTime(activeContent.publication.plannedTime || '17:00');
    setSelectedPlatforms(activeContent.platformConfig.platforms || []);
    setFormatsByPlatform(activeContent.platformConfig.formatsByPlatform || {});
    setShowNonAccForm(false);
    setReviewerNote('');
    setRevisionReason('');
    setCreatorResponse('');
    setRevisedMedia(null);
    setRevisedPreviewUrl(null);
  }, [activeContent?.id]);

  // Load media preview from IndexedDB
  useEffect(() => {
    let active = true;
    const loadPreview = async () => {
      if (activeContent?.mediaFile?.id) {
        const url = await getMediaDataUrl(activeContent.mediaFile.id);
        if (active) setPreviewUrl(url);
      } else {
        if (active) setPreviewUrl(null);
      }

      const lastNonAcc = [...(activeContent?.revisions || [])]
        .reverse()
        .find((r) => r.decision === 'NON ACC');
      if (lastNonAcc?.previousFile?.id) {
        const prevUrl = await getMediaDataUrl(lastNonAcc.previousFile.id);
        if (active) setPrevRevisionPreviewUrl(prevUrl);
      } else if (active) {
        setPrevRevisionPreviewUrl(null);
      }
    };
    loadPreview();
    return () => {
      active = false;
    };
  }, [activeContent?.id, activeContent?.mediaFile?.id, activeContent?.revisions.length]);

  const validateAndStoreFile = async (file: File): Promise<{ ref: MediaFileRef; dataUrl: string } | null> => {
    const isImage = file.type.startsWith('image/');
    const isVideo = file.type.startsWith('video/');
    const isDoc =
      file.type === 'application/pdf' ||
      file.type.includes('word') ||
      file.type.includes('document') ||
      file.type.startsWith('text/') ||
      /\.(pdf|doc|docx|txt|ppt|pptx)$/i.test(file.name);

    if (!isImage && !isVideo && !isDoc) {
      showToast(
        'Format file tidak didukung. Unggah gambar, video, atau dokumen pendukung (PDF/DOCX/TXT/PPT).',
        'error'
      );
      return null;
    }
    if (file.size > MAX_FILE_SIZE_BYTES) {
      showToast('Ukuran file melebihi batas maksimal 25 MB.', 'error');
      return null;
    }

    const kind: MediaFileRef['kind'] = isImage ? 'image' : isVideo ? 'video' : 'document';
    const fileId = generateId('FILE');
    const dataUrl = await saveMediaBlob(fileId, file);
    return {
      ref: {
        id: fileId,
        name: file.name,
        type: file.type || 'application/octet-stream',
        size: file.size,
        kind,
        uploadedAt: new Date().toISOString(),
      },
      dataUrl,
    };
  };

  const handlePrimaryFileSelect = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;

    setUploading(true);
    try {
      const result = await validateAndStoreFile(file);
      if (!result) return;
      const target = activeContent || createNewContent();
      if (target.mediaFile?.id) {
        await deleteMediaBlob(target.mediaFile.id);
      }
      updateContent(target.id, (prev) => ({
        ...prev,
        status: prev.status === 'Draft' ? 'Produksi' : prev.status,
        mediaFile: result.ref,
      }));
      setPreviewUrl(result.dataUrl);
      showToast(`File "${file.name}" berhasil diunggah.`);
    } catch {
      showToast('Gagal mengunggah file konten.', 'error');
    } finally {
      setUploading(false);
    }
  };

  const handleRemovePrimaryFile = async () => {
    if (!activeContent?.mediaFile) return;
    await deleteMediaBlob(activeContent.mediaFile.id);
    updateContent(activeContent.id, (prev) => ({
      ...prev,
      mediaFile: null,
    }));
    setPreviewUrl(null);
    showToast('File konten dihapus.', 'info');
  };

  const handleRevisionFileSelect = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    setUploading(true);
    try {
      const result = await validateAndStoreFile(file);
      if (!result) return;
      setRevisedMedia(result.ref);
      setRevisedPreviewUrl(result.dataUrl);
      showToast(`File revisi "${file.name}" siap dikirim.`);
    } catch {
      showToast('Gagal mengunggah file revisi.', 'error');
    } finally {
      setUploading(false);
    }
  };

  const saveMetadataDraft = (targetId: string) => {
    updateContent(targetId, (prev) => ({
      ...prev,
      title: title.trim(),
      shortDescription: shortDescription.trim(),
      caption: caption.trim(),
      hashtags: hashtags.trim(),
      productionNotes: productionNotes.trim(),
      status: prev.status === 'Draft' ? 'Produksi' : prev.status,
      platformConfig: {
        ...prev.platformConfig,
        platforms: selectedPlatforms,
        formatsByPlatform,
      },
      publication: {
        ...prev.publication,
        plannedDate,
        plannedTime,
      },
    }));
  };

  const handleSaveProduction = () => {
    const target = activeContent || createNewContent();
    saveMetadataDraft(target.id);
    showToast('Draf produksi konten berhasil disimpan.');
  };

  const handleSendForReview = () => {
    const target = activeContent || createNewContent();
    if (!title.trim()) {
      showToast('Judul konten wajib diisi.', 'error');
      return;
    }
    if (!caption.trim() && !shortDescription.trim()) {
      showToast('Isi caption atau deskripsi konten terlebih dahulu.', 'error');
      return;
    }
    if (selectedPlatforms.length === 0) {
      showToast('Pilih minimal satu platform tujuan.', 'error');
      return;
    }
    // Persist directly then submit for review
    updateContent(target.id, (prev) => ({
      ...prev,
      title: title.trim(),
      shortDescription: shortDescription.trim(),
      caption: caption.trim(),
      hashtags: hashtags.trim(),
      productionNotes: productionNotes.trim(),
      status: 'Menunggu Review',
      platformConfig: {
        ...prev.platformConfig,
        platforms: selectedPlatforms,
        formatsByPlatform,
      },
      publication: {
        ...prev.publication,
        plannedDate,
        plannedTime,
      },
    }));
    showToast('Konten dikirim! Menunggu review oleh tim terkait.');
  };

  // Determine active step in the 3-step bar (1: Produksi, 2: Review, 3: Revisi)
  const status = activeContent?.status || 'Draft';
  const currentStep: 1 | 2 | 3 =
    status === 'Perlu Revisi'
      ? 3
      : status === 'Menunggu Review' || status === 'Disetujui'
      ? 2
      : 1;

  const isLockedPastApproval = [
    'Terjadwal',
    'Dipublikasikan',
    'Monitoring',
    'Perlu Perbaikan',
    'Dievaluasi',
    'Selesai',
  ].includes(status);

  const latestNonAcc = [...(activeContent?.revisions || [])]
    .reverse()
    .find((r) => r.decision === 'NON ACC');

  const renderMediaPreview = (file: MediaFileRef | null, url: string | null) => {
    if (!file) return null;
    return (
      <div className="rounded-2xl border border-[#DFC2B9] bg-white p-3.5 space-y-2.5">
        {file.kind === 'image' && url && (
          <img
            src={url}
            alt={file.name}
            className="w-full max-h-72 object-contain rounded-xl bg-[#FAF4F1]"
          />
        )}
        {file.kind === 'video' && url && (
          <video
            src={url}
            controls
            className="w-full max-h-72 rounded-xl bg-black"
          />
        )}
        {file.kind === 'document' && (
          <div className="flex items-center gap-3 rounded-xl bg-[#FDF6F3] p-4 border border-[#EFE0DB]">
            <FileText className="w-8 h-8 text-[#704344] shrink-0" />
            <div className="min-w-0 flex-1">
              <p className="text-sm font-bold text-[#4A2C2D] truncate">{file.name}</p>
              <p className="text-xs text-[#7D5758] tabular-nums">
                Dokumen pendukung · {formatFileSize(file.size)}
              </p>
            </div>
            {url && (
              <a
                href={url}
                download={file.name}
                className="px-3 py-1.5 rounded-lg bg-[#704344] text-white text-xs font-semibold shrink-0"
              >
                Unduh
              </a>
            )}
          </div>
        )}
        <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[#6E494A]">
          <div className="flex items-center gap-2 min-w-0">
            {file.kind === 'image' ? (
              <ImageIcon className="w-4 h-4 shrink-0" />
            ) : file.kind === 'video' ? (
              <Video className="w-4 h-4 shrink-0" />
            ) : (
              <FileText className="w-4 h-4 shrink-0" />
            )}
            <span className="font-semibold truncate">{file.name}</span>
            <span className="tabular-nums shrink-0">({formatFileSize(file.size)})</span>
          </div>
        </div>
      </div>
    );
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <WorkflowBanner
        stepLabel="Tahap 2 · Produksi, Review & Revisi"
        title="Produksi Konten"
        subtitle="Siapkan dan edit kontenmu!"
        backTo="kalender"
      />

      {/* 3-Step Progress Indicator matching Mockup Page 2 */}
      <section
        className="rounded-3xl bg-white/85 border border-[#EAD2CA] p-5 sm:p-6 shadow-xs"
        aria-label="Tahapan produksi konten"
      >
        <div className="flex items-center justify-between max-w-xl mx-auto">
          {[
            { num: 1, label: 'Produksi' },
            { num: 2, label: 'Review' },
            { num: 3, label: 'Revisi' },
          ].map((step, idx) => {
            const isCurrent = currentStep === step.num;
            const isDone =
              (step.num === 1 && currentStep > 1) ||
              (step.num === 2 && status === 'Disetujui');
            return (
              <React.Fragment key={step.num}>
                <div className="flex flex-col items-center gap-2">
                  <div
                    className={`w-12 h-12 rounded-full flex items-center justify-center font-display text-lg font-extrabold transition-colors tabular-nums ${
                      isCurrent
                        ? 'bg-[#633839] text-white shadow-md'
                        : isDone
                        ? 'bg-[#B9727B] text-white'
                        : 'bg-[#D89FA2] text-white/90'
                    }`}
                  >
                    {step.num}
                  </div>
                  <span
                    className={`text-xs sm:text-sm font-bold ${
                      isCurrent ? 'text-[#4A2C2D]' : 'text-[#7D5758]'
                    }`}
                  >
                    {step.label}
                  </span>
                </div>
                {idx < 2 && (
                  <div className="flex-1 h-0.5 bg-[#D8A5A7] mx-3 -mt-6" aria-hidden="true" />
                )}
              </React.Fragment>
            );
          })}
        </div>
      </section>

      {/* Banner if already past approval */}
      {isLockedPastApproval && (
        <div className="rounded-2xl bg-[#E3F3EA] border border-[#A5D3B8] p-4 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2.5 text-sm text-[#1D5E3C]">
            <CheckCircle2 className="w-5 h-5 shrink-0" />
            <span>
              Konten ini sudah melewati tahap Produksi &amp; Approval (Status: <strong>{status}</strong>).
            </span>
          </div>
          <button
            type="button"
            onClick={() => navigate('penjadwalan', activeContent?.id)}
            className="px-4 py-2 rounded-xl bg-[#1D5E3C] text-white text-xs font-semibold hover:bg-[#164A2F]"
          >
            Buka Penjadwalan &amp; Publikasi
          </button>
        </div>
      )}

      {/* TAHAP 2C: REVISI KONTEN (when status === 'Perlu Revisi') */}
      {status === 'Perlu Revisi' && activeContent && (
        <section className="rounded-3xl bg-[#FFF6F6] border border-[#EAB4BA] p-5 sm:p-7 shadow-xs space-y-5">
          <div className="flex items-start gap-3">
            <div className="w-10 h-10 rounded-xl bg-[#FCE2E4] text-[#9C2B39] flex items-center justify-center shrink-0">
              <RefreshCw className="w-5 h-5" />
            </div>
            <div>
              <h2 className="font-display text-lg font-bold text-[#7B202C]">
                Tahap Revisi Konten (NON ACC)
              </h2>
              <p className="text-xs sm:text-sm text-[#6E363D]">
                Perbaiki konten berdasarkan masukan reviewer, unggah file revisi bila ada, lalu
                kirim ulang untuk review.
              </p>
            </div>
          </div>

          {latestNonAcc && (
            <div className="rounded-2xl bg-white border border-[#ECC3C8] p-4 space-y-2">
              <p className="text-xs font-bold text-[#9C2B39]">
                Alasan Revisi (Versi #{latestNonAcc.version}):
              </p>
              <p className="text-sm font-semibold text-[#4A2C2D]">{latestNonAcc.revisionReason}</p>
              {latestNonAcc.reviewerNote && (
                <p className="text-xs text-[#6E494A]">
                  <span className="font-bold">Catatan Reviewer:</span> {latestNonAcc.reviewerNote}
                </p>
              )}
            </div>
          )}

          {/* Previous File */}
          {activeContent.mediaFile && (
            <div className="space-y-2">
              <p className="text-xs font-bold text-[#5A3435]">File Konten Sebelumnya:</p>
              {renderMediaPreview(activeContent.mediaFile, prevRevisionPreviewUrl || previewUrl)}
            </div>
          )}

          {/* Edit fields during revision */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-[#4A2C2D] mb-1">Judul Konten</label>
              <input
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                className="w-full rounded-xl border border-[#DFC2B9] bg-white px-3.5 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-[#4A2C2D] mb-1">Hashtag</label>
              <input
                type="text"
                value={hashtags}
                onChange={(e) => setHashtags(e.target.value)}
                className="w-full rounded-xl border border-[#DFC2B9] bg-white px-3.5 py-2 text-sm"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-[#4A2C2D] mb-1">
              Perbarui Caption Konten
            </label>
            <textarea
              rows={3}
              value={caption}
              onChange={(e) => setCaption(e.target.value)}
              className="w-full rounded-xl border border-[#DFC2B9] bg-white px-3.5 py-2 text-sm"
            />
          </div>

          {/* Upload Revised File */}
          <div className="space-y-2">
            <label className="block text-xs font-bold text-[#4A2C2D]">
              Unggah File Revisi Baru (Opsional jika hanya merevisi teks/caption)
            </label>
            <input
              ref={revisionFileInputRef}
              type="file"
              accept="image/*,video/*,.pdf,.doc,.docx,.txt,.ppt,.pptx"
              onChange={handleRevisionFileSelect}
              className="hidden"
            />
            <button
              type="button"
              disabled={uploading}
              onClick={() => revisionFileInputRef.current?.click()}
              className="min-h-[42px] inline-flex items-center gap-2 rounded-xl border border-[#D88F98] bg-white hover:bg-[#FDF2EE] px-4 py-2 text-xs sm:text-sm font-semibold text-[#5A3435]"
            >
              <Upload className="w-4 h-4" />
              <span>{uploading ? 'Mengunggah...' : 'Unggah File Revisi'}</span>
            </button>
            {revisedMedia && renderMediaPreview(revisedMedia, revisedPreviewUrl)}
          </div>

          <div>
            <label className="block text-xs font-bold text-[#4A2C2D] mb-1">
              Tanggapan / Ringkasan Perbaikan <span className="text-[#B94150]">*</span>
            </label>
            <textarea
              rows={2}
              value={creatorResponse}
              onChange={(e) => setCreatorResponse(e.target.value)}
              placeholder="Jelaskan perubahan yang sudah dilakukan..."
              className="w-full rounded-xl border border-[#DFC2B9] bg-white px-3.5 py-2 text-sm"
            />
          </div>

          <div className="flex justify-end">
            <button
              type="button"
              onClick={() => {
                saveMetadataDraft(activeContent.id);
                resubmitRevision(activeContent.id, creatorResponse, revisedMedia || undefined);
              }}
              className="min-h-[44px] inline-flex items-center gap-2 rounded-xl bg-[#704344] hover:bg-[#583334] text-white px-5 py-2.5 text-sm font-semibold transition-colors"
            >
              <Send className="w-4 h-4" />
              <span>Kirim Ulang untuk Review</span>
            </button>
          </div>
        </section>
      )}

      {/* TAHAP 2B: REVIEW & APPROVAL (when status === 'Menunggu Review' or 'Disetujui') */}
      {(status === 'Menunggu Review' || status === 'Disetujui') && activeContent && (
        <section className="rounded-3xl bg-white/90 border border-[#EAD2CA] p-5 sm:p-7 shadow-xs space-y-5">
          {status === 'Menunggu Review' ? (
            <div className="rounded-2xl bg-[#F4D3CE]/65 border border-[#DFB3AD] p-4 flex items-center gap-3.5">
              <FileText className="w-8 h-8 text-[#5A3435] shrink-0" />
              <div className="flex-1">
                <p className="font-display text-sm sm:text-base font-bold text-[#4A2C2D]">
                  Menunggu review oleh tim terkait
                </p>
                <p className="text-xs text-[#6E494A]">
                  Tinjau hasil produksi di bawah ini dan tentukan keputusan ACC atau NON ACC.
                </p>
              </div>
              <Clock className="w-5 h-5 text-[#704344] shrink-0" />
            </div>
          ) : (
            <div className="rounded-2xl bg-[#E3F3EA] border border-[#A5D3B8] p-4 flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                <CheckCircle2 className="w-6 h-6 text-[#1E6B45] shrink-0" />
                <div>
                  <p className="font-display text-sm sm:text-base font-bold text-[#185838]">
                    Konten Disetujui (ACC)
                  </p>
                  <p className="text-xs text-[#256D49]">
                    Konten tidak memerlukan revisi dan siap masuk ke proses Penjadwalan dan Publikasi.
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => navigate('penjadwalan', activeContent.id)}
                className="min-h-[42px] inline-flex items-center gap-2 rounded-xl bg-[#1E6B45] hover:bg-[#175436] text-white px-4 py-2 text-xs sm:text-sm font-semibold whitespace-nowrap"
              >
                <span>Lanjutkan ke Penjadwalan</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          )}

          {/* Review Content Summary */}
          <div className="rounded-2xl bg-[#FDF7F4] border border-[#EFE0DB] p-4 space-y-3">
            <h3 className="font-display text-base font-bold text-[#4A2C2D]">
              {activeContent.title}
            </h3>
            {renderMediaPreview(activeContent.mediaFile, previewUrl)}
            <div className="text-xs sm:text-sm text-[#5A3435] space-y-1">
              <p>
                <span className="font-bold">Platform:</span>{' '}
                {activeContent.platformConfig.platforms
                  .map((p) => getPlatformName(p, activeContent.platformConfig.customPlatformName))
                  .join(', ')}
              </p>
              <p>
                <span className="font-bold">Caption:</span> {activeContent.caption || '-'}
              </p>
              {activeContent.hashtags && (
                <p>
                  <span className="font-bold">Hashtag:</span> {activeContent.hashtags}
                </p>
              )}
            </div>
          </div>

          {/* Decision Controls for Menunggu Review */}
          {status === 'Menunggu Review' && (
            <div className="space-y-4 pt-2 border-t border-[#EFE0DB]">
              <div>
                <label className="block text-xs font-bold text-[#4A2C2D] mb-1">
                  Catatan Reviewer (Opsional untuk ACC, Pelengkap untuk NON ACC)
                </label>
                <textarea
                  rows={2}
                  value={reviewerNote}
                  onChange={(e) => setReviewerNote(e.target.value)}
                  placeholder="Tuliskan masukan kualitas visual, copywriting, atau kesesuaian brand..."
                  className="w-full rounded-xl border border-[#DFC2B9] bg-white px-3.5 py-2 text-sm"
                />
              </div>

              {showNonAccForm && (
                <div className="rounded-2xl bg-[#FFF4F5] border border-[#EAB4BA] p-4 space-y-2">
                  <label className="block text-xs font-bold text-[#9C2B39]">
                    Alasan Revisi (Wajib diisi untuk NON ACC) <span className="text-[#B94150]">*</span>
                  </label>
                  <textarea
                    rows={2}
                    value={revisionReason}
                    onChange={(e) => setRevisionReason(e.target.value)}
                    placeholder="Contoh: Warna teks pada slide kedua kurang kontras dan CTA belum jelas."
                    className="w-full rounded-xl border border-[#E5B4BA] bg-white px-3.5 py-2 text-sm"
                  />
                </div>
              )}

              <div className="flex flex-wrap items-center justify-end gap-2.5">
                {!showNonAccForm ? (
                  <button
                    type="button"
                    onClick={() => setShowNonAccForm(true)}
                    className="min-h-[44px] inline-flex items-center gap-2 rounded-xl border border-[#C43E4E] bg-[#FCE2E4] hover:bg-[#F8CDD1] text-[#8E2431] px-4 py-2 text-sm font-bold transition-colors"
                  >
                    <XCircle className="w-4 h-4" />
                    <span>NON ACC (Perlu Revisi)</span>
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={() =>
                      submitReviewDecision(activeContent.id, 'NON ACC', reviewerNote, revisionReason)
                    }
                    className="min-h-[44px] inline-flex items-center gap-2 rounded-xl bg-[#A63340] hover:bg-[#8A2733] text-white px-4 py-2 text-sm font-bold transition-colors"
                  >
                    <XCircle className="w-4 h-4" />
                    <span>Konfirmasi NON ACC</span>
                  </button>
                )}

                <button
                  type="button"
                  onClick={() => submitReviewDecision(activeContent.id, 'ACC', reviewerNote)}
                  className="min-h-[44px] inline-flex items-center gap-2 rounded-xl bg-[#1E6B45] hover:bg-[#175436] text-white px-5 py-2 text-sm font-bold transition-colors"
                >
                  <CheckCircle2 className="w-4 h-4" />
                  <span>ACC (Setujui Konten)</span>
                </button>
              </div>
            </div>
          )}
        </section>
      )}

      {/* TAHAP 2A: PRODUKSI & EDITING FORM (when Draft or Produksi) */}
      {(status === 'Draft' || status === 'Produksi') && (
        <section className="rounded-3xl bg-white/90 border border-[#EAD2CA] p-5 sm:p-7 shadow-xs space-y-6">
          {/* Upload Box matching Mockup Page 2 */}
          <div className="rounded-3xl bg-[#E8B8B5]/55 border border-[#DCAEA9] p-6 text-center space-y-4">
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*,video/*,.pdf,.doc,.docx,.txt,.ppt,.pptx"
              onChange={handlePrimaryFileSelect}
              className="hidden"
            />
            {!activeContent?.mediaFile ? (
              <div className="py-4 space-y-3">
                <FolderUp className="w-14 h-14 text-[#5A3435] mx-auto" />
                <div>
                  <p className="text-sm font-bold text-[#4A2C2D]">
                    Unggah File Konten (Gambar, Video, atau Dokumen)
                  </p>
                  <p className="text-xs text-[#6E494A] mt-0.5">
                    Maksimal ukuran file 25 MB · Tersimpan aman secara lokal di browser.
                  </p>
                </div>
                <button
                  type="button"
                  disabled={uploading}
                  onClick={() => fileInputRef.current?.click()}
                  className="min-h-[44px] px-6 py-2.5 rounded-full bg-[#DFB4B0] hover:bg-[#D4A29D] border border-[#C9948F] text-[#4A2C2D] font-display text-sm font-bold shadow-sm transition-colors"
                >
                  {uploading ? 'Mengunggah...' : 'Unggah Konten'}
                </button>
              </div>
            ) : (
              <div className="space-y-3 text-left">
                {renderMediaPreview(activeContent.mediaFile, previewUrl)}
                <div className="flex flex-wrap items-center justify-end gap-2">
                  <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    className="px-3.5 py-2 rounded-xl bg-white border border-[#DFC2B9] text-xs font-semibold text-[#5A3435] hover:bg-[#FDF2EE]"
                  >
                    Ganti File
                  </button>
                  <button
                    type="button"
                    onClick={handleRemovePrimaryFile}
                    className="inline-flex items-center gap-1 px-3.5 py-2 rounded-xl bg-[#FCE2E4] text-xs font-semibold text-[#9C2B39] hover:bg-[#F8CDD1]"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    <span>Hapus File</span>
                  </button>
                </div>
              </div>
            )}
          </div>

          {/* Form Fields */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-bold text-[#4A2C2D] mb-1.5">
                Judul Konten <span className="text-[#B94150]">*</span>
              </label>
              <input
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="Judul konten yang diproduksi"
                className="w-full rounded-xl border border-[#DFC2B9] bg-white px-3.5 py-2.5 text-sm"
              />
            </div>

            <div>
              <label className="block text-sm font-bold text-[#4A2C2D] mb-1.5">
                Hashtag
              </label>
              <input
                type="text"
                value={hashtags}
                onChange={(e) => setHashtags(e.target.value)}
                placeholder="#KontenPlan #TipsHarian #DigitalMarketing"
                className="w-full rounded-xl border border-[#DFC2B9] bg-white px-3.5 py-2.5 text-sm"
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-bold text-[#4A2C2D] mb-1.5">
              Deskripsi Konten
            </label>
            <textarea
              rows={2}
              value={shortDescription}
              onChange={(e) => setShortDescription(e.target.value)}
              placeholder="Ringkasan visual/naskah konten..."
              className="w-full rounded-xl border border-[#DFC2B9] bg-white px-3.5 py-2.5 text-sm"
            />
          </div>

          <div>
            <label className="block text-sm font-bold text-[#4A2C2D] mb-1.5">
              Caption <span className="text-[#B94150]">*</span>
            </label>
            <textarea
              rows={4}
              value={caption}
              onChange={(e) => setCaption(e.target.value)}
              placeholder="Tulis caption lengkap yang akan dipublikasikan..."
              className="w-full rounded-xl border border-[#DFC2B9] bg-white px-3.5 py-2.5 text-sm"
            />
          </div>

          {/* Platform & Format Quick Check */}
          <div>
            <label className="block text-sm font-bold text-[#4A2C2D] mb-2">
              Platform Tujuan <span className="text-[#B94150]">*</span>
            </label>
            <div className="flex flex-wrap gap-2">
              {PLATFORM_OPTIONS.map((p) => {
                const active = selectedPlatforms.includes(p.id);
                return (
                  <button
                    key={p.id}
                    type="button"
                    onClick={() => {
                      setSelectedPlatforms((prev) =>
                        prev.includes(p.id) ? prev.filter((x) => x !== p.id) : [...prev, p.id]
                      );
                      if (!formatsByPlatform[p.id]?.length) {
                        setFormatsByPlatform((prev) => ({ ...prev, [p.id]: [p.formats[0]] }));
                      }
                    }}
                    className={`inline-flex items-center gap-2 px-3 py-2 rounded-xl border text-xs font-semibold transition-colors ${
                      active
                        ? 'bg-[#704344] border-[#704344] text-white'
                        : 'bg-[#FDF7F4] border-[#E4C9C0] text-[#4A2C2D]'
                    }`}
                  >
                    <PlatformIcon platform={p.id} size={18} />
                    <span>{p.name}</span>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className="block text-sm font-bold text-[#4A2C2D] mb-1.5">
                Tanggal Rencana Publikasi
              </label>
              <input
                type="date"
                value={plannedDate}
                onChange={(e) => setPlannedDate(e.target.value)}
                className="w-full rounded-xl border border-[#DFC2B9] bg-white px-3.5 py-2.5 text-sm tabular-nums"
              />
            </div>
            <div>
              <label className="block text-sm font-bold text-[#4A2C2D] mb-1.5">
                Waktu Rencana Publikasi
              </label>
              <input
                type="time"
                value={plannedTime}
                onChange={(e) => setPlannedTime(e.target.value)}
                className="w-full rounded-xl border border-[#DFC2B9] bg-white px-3.5 py-2.5 text-sm tabular-nums"
              />
            </div>
            <div>
              <label className="block text-sm font-bold text-[#4A2C2D] mb-1.5">
                Catatan Tambahan
              </label>
              <input
                type="text"
                value={productionNotes}
                onChange={(e) => setProductionNotes(e.target.value)}
                placeholder="Catatan untuk tim desain/reviewer"
                className="w-full rounded-xl border border-[#DFC2B9] bg-white px-3.5 py-2.5 text-sm"
              />
            </div>
          </div>

          {/* Bottom Bar matching Mockup Page 2 */}
          <div className="pt-4 border-t border-[#EFE0DB] flex flex-wrap items-center justify-between gap-3">
            <button
              type="button"
              onClick={() => navigate('kalender')}
              className="min-h-[42px] inline-flex items-center gap-2 rounded-full bg-[#F5D6D2] hover:bg-[#EDC6C1] text-[#5A3435] px-5 py-2 text-sm font-semibold transition-colors"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>Kembali</span>
            </button>

            <div className="flex flex-wrap items-center gap-2.5">
              <button
                type="button"
                onClick={handleSaveProduction}
                className="min-h-[42px] rounded-full border border-[#D88F98] bg-[#FDF2EE] hover:bg-[#F5E1DA] text-[#704344] px-5 py-2 text-sm font-semibold transition-colors"
              >
                Simpan Draf
              </button>
              <button
                type="button"
                onClick={handleSendForReview}
                className="min-h-[42px] inline-flex items-center gap-2 rounded-full bg-[#704344] hover:bg-[#583334] text-white px-6 py-2 text-sm font-semibold transition-colors"
              >
                <span>Kirim untuk Review</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        </section>
      )}

      {/* Revision History Log */}
      {activeContent && activeContent.revisions.length > 0 && (
        <section className="rounded-3xl bg-white/85 border border-[#EAD2CA] p-5 space-y-3">
          <h3 className="font-display text-sm font-bold text-[#4A2C2D]">
            Riwayat Review &amp; Revisi ({activeContent.revisions.length})
          </h3>
          <div className="space-y-2.5">
            {activeContent.revisions.map((rev) => (
              <div
                key={rev.id}
                className="rounded-2xl border border-[#EFE0DB] bg-[#FDF8F6] p-3.5 text-xs space-y-1"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="font-bold text-[#4A2C2D]">
                    Putaran #{rev.version} · Keputusan: {rev.decision}
                  </span>
                  <span className="text-[#8D5B5C] tabular-nums">
                    {new Date(rev.decidedAt).toLocaleString('id-ID')}
                  </span>
                </div>
                {rev.revisionReason && (
                  <p className="text-[#9C2B39]">
                    <span className="font-bold">Alasan Revisi:</span> {rev.revisionReason}
                  </p>
                )}
                {rev.reviewerNote && (
                  <p className="text-[#5A3435]">
                    <span className="font-bold">Catatan Reviewer:</span> {rev.reviewerNote}
                  </p>
                )}
                {rev.creatorResponse && (
                  <p className="text-[#1E6B45]">
                    <span className="font-bold">Tanggapan Revisi:</span> {rev.creatorResponse}
                  </p>
                )}
              </div>
            ))}
          </div>
        </section>
      )}
    </div>
  );
};
