import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import {
  AppNotification,
  AppPreferences,
  ContentItem,
  CorrectiveAction,
  EvaluationRecord,
  KontenPlanState,
  MediaFileRef,
  MonitoringMetrics,
  NotificationSettings,
  PageRoute,
  ProblemIdentification,
  UserProfile,
} from '../types/kontenplan';
import {
  clearAllMediaBlobs,
  createEmptyContent,
  DEFAULT_STATE,
  deleteMediaBlob,
  generateId,
  loadState,
  saveState,
} from '../utils/storage';

export interface ToastMessage {
  id: string;
  type: 'success' | 'error' | 'info' | 'warning';
  message: string;
}

interface KontenPlanContextValue {
  state: KontenPlanState;
  route: PageRoute;
  routeHistory: PageRoute[];
  navigate: (to: PageRoute, contentId?: string | null) => void;
  goBack: () => void;
  activeContent: ContentItem | null;
  setActiveContentId: (id: string | null) => void;
  toasts: ToastMessage[];
  showToast: (message: string, type?: ToastMessage['type']) => void;
  dismissToast: (id: string) => void;
  // Content CRUD & Workflow
  createNewContent: (options?: { plannedDate?: string; navigateTo?: PageRoute }) => ContentItem;
  updateContent: (id: string, updater: (prev: ContentItem) => ContentItem) => void;
  deleteContent: (id: string) => Promise<void>;
  // Stage 2: Production, Review, Revision
  submitForReview: (id: string) => { ok: boolean; error?: string };
  submitReviewDecision: (
    id: string,
    decision: 'ACC' | 'NON ACC',
    reviewerNote: string,
    revisionReason?: string
  ) => { ok: boolean; error?: string };
  resubmitRevision: (
    id: string,
    creatorResponse: string,
    revisedFile?: MediaFileRef | null
  ) => { ok: boolean; error?: string };
  // Stage 3: Scheduling, Publication, Monitoring
  schedulePublication: (
    id: string,
    plannedDate: string,
    plannedTime: string,
    timezone: string
  ) => { ok: boolean; error?: string };
  cancelSchedule: (id: string) => void;
  markPublished: (
    id: string,
    actualDate: string,
    actualTime: string
  ) => { ok: boolean; error?: string };
  saveMonitoringMetrics: (
    id: string,
    input: Omit<MonitoringMetrics, 'engagementRate' | 'updatedAt'>
  ) => { ok: boolean; error?: string };
  submitMonitoringDecision: (
    id: string,
    decision: 'ACC' | 'NON ACC'
  ) => { ok: boolean; error?: string };
  saveProblemIdentification: (id: string, problem: ProblemIdentification) => void;
  saveCorrectiveAction: (id: string, action: CorrectiveAction) => void;
  // Stage 4: Evaluation & Completion
  saveEvaluation: (id: string, evaluation: EvaluationRecord, completeNow: boolean) => void;
  // Audiences
  saveAudiencePreset: (audience: ContentItem['audience']) => void;
  deleteAudiencePreset: (presetId: string) => void;
  // Notifications
  markNotificationRead: (notifId: string) => void;
  markAllNotificationsRead: () => void;
  clearNotifications: () => void;
  // Settings & Data
  updateProfile: (profile: UserProfile) => void;
  updateNotificationSettings: (settings: NotificationSettings) => void;
  updatePreferences: (prefs: AppPreferences) => void;
  importBackupState: (jsonText: string) => { ok: boolean; error?: string };
  resetAllData: () => Promise<void>;
}

const KontenPlanContext = createContext<KontenPlanContextValue | null>(null);

const VALID_ROUTES: PageRoute[] = [
  'beranda',
  'tujuan',
  'audiens',
  'platform',
  'frekuensi',
  'kalender',
  'produksi',
  'penjadwalan',
  'monitoring',
  'identifikasi-masalah',
  'tindakan-perbaikan',
  'evaluasi',
  'pengaturan',
];

function parseHashRoute(): PageRoute {
  const hash = window.location.hash.replace('#/', '').replace('#', '').trim() as PageRoute;
  return VALID_ROUTES.includes(hash) ? hash : 'beranda';
}

export const KontenPlanProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [state, setState] = useState<KontenPlanState>(() => loadState());
  const [route, setRoute] = useState<PageRoute>(() => parseHashRoute());
  const [routeHistory, setRouteHistory] = useState<PageRoute[]>(['beranda']);
  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  // Persist state on change
  useEffect(() => {
    saveState(state);
  }, [state]);

  // Sync hash changes (browser back/forward)
  useEffect(() => {
    const onHashChange = () => {
      const next = parseHashRoute();
      setRoute(next);
    };
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, []);

  const showToast = useCallback((message: string, type: ToastMessage['type'] = 'success') => {
    const id = generateId('TOAST');
    setToasts((prev) => [...prev, { id, type, message }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 3600);
  }, []);

  const dismissToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const pushNotification = useCallback(
    (
      notif: Omit<AppNotification, 'id' | 'read' | 'createdAt'>,
      settingKey?: keyof NotificationSettings
    ) => {
      setState((prev) => {
        if (settingKey && !prev.notificationSettings[settingKey]) {
          return prev;
        }
        const entry: AppNotification = {
          ...notif,
          id: generateId('NOTIF'),
          read: false,
          createdAt: new Date().toISOString(),
        };
        return {
          ...prev,
          notifications: [entry, ...prev.notifications].slice(0, 40),
        };
      });
    },
    []
  );

  // Check due/upcoming scheduled posts on load for real schedule reminders
  useEffect(() => {
    if (!state.notificationSettings.scheduleReminder) return;
    const today = new Date().toISOString().slice(0, 10);
    const scheduledToday = state.contents.filter(
      (c) => c.status === 'Terjadwal' && c.publication.plannedDate <= today
    );
    if (scheduledToday.length === 0) return;

    setState((prev) => {
      const existingIds = new Set(
        prev.notifications
          .filter((n) => n.category === 'jadwal' && n.createdAt.slice(0, 10) === today)
          .map((n) => n.contentId)
      );
      const newNotifs: AppNotification[] = scheduledToday
        .filter((c) => !existingIds.has(c.id))
        .map((c) => ({
          id: generateId('NOTIF'),
          contentId: c.id,
          title: 'Pengingat Jadwal Publikasi',
          message: `"${c.title || c.goal.campaignTheme || c.id}" dijadwalkan tayang pada ${c.publication.plannedDate} pukul ${c.publication.plannedTime}.`,
          category: 'jadwal',
          read: false,
          createdAt: new Date().toISOString(),
          targetRoute: 'penjadwalan',
        }));
      if (newNotifs.length === 0) return prev;
      return {
        ...prev,
        notifications: [...newNotifs, ...prev.notifications].slice(0, 40),
      };
    });
  }, [state.contents.length, state.notificationSettings.scheduleReminder]);

  const navigate = useCallback(
    (to: PageRoute, contentId?: string | null) => {
      if (contentId !== undefined) {
        setState((prev) => ({ ...prev, activeContentId: contentId }));
      }
      setRoute((prev) => {
        if (prev !== to) {
          setRouteHistory((h) => [...h.slice(-15), prev]);
        }
        return to;
      });
      window.location.hash = `#/${to}`;
      window.scrollTo({ top: 0, behavior: 'smooth' });
    },
    []
  );

  const goBack = useCallback(() => {
    setRouteHistory((h) => {
      const copy = [...h];
      const prevRoute = copy.pop() || 'beranda';
      setRoute(prevRoute);
      window.location.hash = `#/${prevRoute}`;
      return copy;
    });
  }, []);

  const setActiveContentId = useCallback((id: string | null) => {
    setState((prev) => ({ ...prev, activeContentId: id }));
  }, []);

  const activeContent = useMemo(() => {
    if (!state.activeContentId) return state.contents[0] || null;
    return state.contents.find((c) => c.id === state.activeContentId) || state.contents[0] || null;
  }, [state.activeContentId, state.contents]);

  const createNewContent = useCallback(
    (options?: { plannedDate?: string; navigateTo?: PageRoute }) => {
      const newItem = createEmptyContent(state.preferences.timezone);
      if (options?.plannedDate) {
        newItem.publication.plannedDate = options.plannedDate;
      }
      setState((prev) => ({
        ...prev,
        contents: [newItem, ...prev.contents],
        activeContentId: newItem.id,
      }));
      if (options?.navigateTo) {
        navigate(options.navigateTo, newItem.id);
      }
      return newItem;
    },
    [state.preferences.timezone, navigate]
  );

  const updateContent = useCallback((id: string, updater: (prev: ContentItem) => ContentItem) => {
    setState((prev) => ({
      ...prev,
      contents: prev.contents.map((item) =>
        item.id === id ? { ...updater(item), updatedAt: new Date().toISOString() } : item
      ),
    }));
  }, []);

  const deleteContent = useCallback(
    async (id: string) => {
      const target = state.contents.find((c) => c.id === id);
      if (target?.mediaFile?.id) {
        await deleteMediaBlob(target.mediaFile.id);
      }
      setState((prev) => {
        const remaining = prev.contents.filter((c) => c.id !== id);
        return {
          ...prev,
          contents: remaining,
          activeContentId:
            prev.activeContentId === id ? remaining[0]?.id || null : prev.activeContentId,
        };
      });
      showToast('Konten berhasil dihapus.', 'info');
    },
    [state.contents, showToast]
  );

  const submitForReview = useCallback(
    (id: string): { ok: boolean; error?: string } => {
      const item = state.contents.find((c) => c.id === id);
      if (!item) return { ok: false, error: 'Konten tidak ditemukan.' };
      if (!item.title.trim()) {
        return { ok: false, error: 'Judul konten wajib diisi sebelum dikirim untuk review.' };
      }
      if (!item.caption.trim() && !item.shortDescription.trim()) {
        return { ok: false, error: 'Caption atau deskripsi konten wajib diisi.' };
      }
      if (item.platformConfig.platforms.length === 0) {
        return { ok: false, error: 'Pilih minimal satu platform tujuan konten.' };
      }

      updateContent(id, (prev) => ({
        ...prev,
        status: 'Menunggu Review',
      }));
      pushNotification(
        {
          contentId: id,
          title: 'Konten Menunggu Review',
          message: `"${item.title}" telah dikirim dan sedang menunggu review oleh tim terkait.`,
          category: 'review',
          targetRoute: 'produksi',
        },
        'pendingReviewAlert'
      );
      showToast('Konten dikirim! Status berubah menjadi Menunggu Review.');
      return { ok: true };
    },
    [state.contents, updateContent, pushNotification, showToast]
  );

  const submitReviewDecision = useCallback(
    (
      id: string,
      decision: 'ACC' | 'NON ACC',
      reviewerNote: string,
      revisionReason?: string
    ): { ok: boolean; error?: string } => {
      const item = state.contents.find((c) => c.id === id);
      if (!item) return { ok: false, error: 'Konten tidak ditemukan.' };
      if (item.status !== 'Menunggu Review') {
        return { ok: false, error: 'Hanya konten dengan status Menunggu Review yang dapat diputuskan.' };
      }
      if (decision === 'NON ACC' && (!revisionReason || !revisionReason.trim())) {
        return { ok: false, error: 'Alasan revisi wajib diisi saat memilih keputusan NON ACC.' };
      }

      const nextVersion = item.revisions.length + 1;
      const entry = {
        id: generateId('REV'),
        version: nextVersion,
        decision,
        reviewerNote: reviewerNote.trim() || (decision === 'ACC' ? 'Disetujui untuk penjadwalan.' : ''),
        revisionReason: decision === 'NON ACC' ? revisionReason?.trim() : undefined,
        previousFile: item.mediaFile,
        decidedAt: new Date().toISOString(),
      };

      updateContent(id, (prev) => ({
        ...prev,
        status: decision === 'ACC' ? 'Disetujui' : 'Perlu Revisi',
        revisions: [...prev.revisions, entry],
      }));

      pushNotification(
        {
          contentId: id,
          title: decision === 'ACC' ? 'Konten Disetujui (ACC)' : 'Konten Perlu Revisi (NON ACC)',
          message:
            decision === 'ACC'
              ? `"${item.title}" telah disetujui dan siap masuk ke tahap Penjadwalan dan Publikasi.`
              : `"${item.title}" memerlukan revisi: ${revisionReason}`,
          category: 'keputusan',
          targetRoute: decision === 'ACC' ? 'penjadwalan' : 'produksi',
        },
        'decisionAlert'
      );

      showToast(
        decision === 'ACC'
          ? 'Keputusan ACC disimpan. Konten siap dijadwalkan!'
          : 'Keputusan NON ACC disimpan. Konten masuk ke tahap Revisi.',
        decision === 'ACC' ? 'success' : 'warning'
      );
      return { ok: true };
    },
    [state.contents, updateContent, pushNotification, showToast]
  );

  const resubmitRevision = useCallback(
    (
      id: string,
      creatorResponse: string,
      revisedFile?: MediaFileRef | null
    ): { ok: boolean; error?: string } => {
      const item = state.contents.find((c) => c.id === id);
      if (!item) return { ok: false, error: 'Konten tidak ditemukan.' };
      if (item.status !== 'Perlu Revisi') {
        return { ok: false, error: 'Konten tidak berada dalam status Perlu Revisi.' };
      }
      if (!creatorResponse.trim()) {
        return { ok: false, error: 'Tanggapan revisi wajib diisi sebelum mengirim ulang.' };
      }

      updateContent(id, (prev) => {
        const updatedRevs = [...prev.revisions];
        for (let i = updatedRevs.length - 1; i >= 0; i--) {
          if (updatedRevs[i].decision === 'NON ACC' && !updatedRevs[i].resubmittedAt) {
            updatedRevs[i] = {
              ...updatedRevs[i],
              creatorResponse: creatorResponse.trim(),
              revisedFile: revisedFile || prev.mediaFile,
              resubmittedAt: new Date().toISOString(),
            };
            break;
          }
        }
        return {
          ...prev,
          mediaFile: revisedFile !== undefined ? revisedFile : prev.mediaFile,
          status: 'Menunggu Review',
          revisions: updatedRevs,
        };
      });

      pushNotification(
        {
          contentId: id,
          title: 'Revisi Konten Dikirim Ulang',
          message: `"${item.title}" telah direvisi dan kembali menunggu review oleh tim terkait.`,
          category: 'review',
          targetRoute: 'produksi',
        },
        'pendingReviewAlert'
      );

      showToast('Hasil revisi dikirim ulang untuk review!');
      return { ok: true };
    },
    [state.contents, updateContent, pushNotification, showToast]
  );

  const schedulePublication = useCallback(
    (
      id: string,
      plannedDate: string,
      plannedTime: string,
      timezone: string
    ): { ok: boolean; error?: string } => {
      const item = state.contents.find((c) => c.id === id);
      if (!item) return { ok: false, error: 'Konten tidak ditemukan.' };

      const allowed = ['Disetujui', 'Terjadwal', 'Perlu Perbaikan'];
      if (!allowed.includes(item.status)) {
        return {
          ok: false,
          error:
            'Konten belum mendapatkan persetujuan (ACC). Selesaikan tahap Review & Approval terlebih dahulu.',
        };
      }
      if (!plannedDate || !plannedTime) {
        return { ok: false, error: 'Tanggal dan jam publikasi wajib diisi.' };
      }

      updateContent(id, (prev) => ({
        ...prev,
        status: 'Terjadwal',
        publication: {
          ...prev.publication,
          plannedDate,
          plannedTime,
          timezone,
          scheduledAt: new Date().toISOString(),
        },
      }));

      pushNotification(
        {
          contentId: id,
          title: 'Konten Terjadwal',
          message: `"${item.title || id}" dijadwalkan untuk dipublikasikan pada ${plannedDate} pukul ${plannedTime}.`,
          category: 'jadwal',
          targetRoute: 'kalender',
        },
        'scheduleReminder'
      );

      showToast('Jadwal publikasi berhasil disimpan! Konten kini berstatus Terjadwal.');
      return { ok: true };
    },
    [state.contents, updateContent, pushNotification, showToast]
  );

  const cancelSchedule = useCallback(
    (id: string) => {
      updateContent(id, (prev) => ({
        ...prev,
        status: 'Disetujui',
      }));
      showToast('Jadwal publikasi dibatalkan. Status kembali menjadi Disetujui.', 'info');
    },
    [updateContent, showToast]
  );

  const markPublished = useCallback(
    (id: string, actualDate: string, actualTime: string): { ok: boolean; error?: string } => {
      const item = state.contents.find((c) => c.id === id);
      if (!item) return { ok: false, error: 'Konten tidak ditemukan.' };
      const allowed = ['Disetujui', 'Terjadwal', 'Perlu Perbaikan'];
      if (!allowed.includes(item.status)) {
        return {
          ok: false,
          error: 'Konten harus disetujui dan dijadwalkan sebelum ditandai sebagai Dipublikasikan.',
        };
      }
      if (!actualDate || !actualTime) {
        return { ok: false, error: 'Tanggal dan jam publikasi aktual wajib diisi.' };
      }

      updateContent(id, (prev) => ({
        ...prev,
        status: 'Dipublikasikan',
        publication: {
          ...prev.publication,
          actualPublishedDate: actualDate,
          actualPublishedTime: actualTime,
          publishedAt: new Date().toISOString(),
        },
      }));

      pushNotification(
        {
          contentId: id,
          title: 'Konten Dipublikasikan',
          message: `"${item.title || id}" telah ditandai sebagai Dipublikasikan. Lanjutkan ke Monitoring Performa.`,
          category: 'evaluasi',
          targetRoute: 'monitoring',
        },
        'evaluationReminder'
      );

      showToast('Status diperbarui menjadi Dipublikasikan! Silakan pantau performanya di Monitoring.');
      return { ok: true };
    },
    [state.contents, updateContent, pushNotification, showToast]
  );

  const saveMonitoringMetrics = useCallback(
    (
      id: string,
      input: Omit<MonitoringMetrics, 'engagementRate' | 'updatedAt'>
    ): { ok: boolean; error?: string } => {
      const item = state.contents.find((c) => c.id === id);
      if (!item) return { ok: false, error: 'Konten tidak ditemukan.' };
      const allowed = ['Dipublikasikan', 'Monitoring', 'Perlu Perbaikan', 'Dievaluasi', 'Selesai'];
      if (!allowed.includes(item.status)) {
        return { ok: false, error: 'Hanya konten yang sudah dipublikasikan yang dapat dimonitoring.' };
      }

      const denominator = input.reach > 0 ? input.reach : input.views;
      const totalEngagements = input.likes + input.comments + input.shares + input.saves;
      const engagementRate =
        denominator > 0 ? Number(((totalEngagements / denominator) * 100).toFixed(2)) : 0;

      updateContent(id, (prev) => ({
        ...prev,
        status: prev.status === 'Dipublikasikan' ? 'Monitoring' : prev.status,
        monitoring: {
          ...input,
          engagementRate,
          decision: prev.monitoring?.decision ?? null,
          updatedAt: new Date().toISOString(),
        },
      }));

      showToast('Data performa monitoring berhasil disimpan.');
      return { ok: true };
    },
    [state.contents, updateContent, showToast]
  );

  const submitMonitoringDecision = useCallback(
    (id: string, decision: 'ACC' | 'NON ACC'): { ok: boolean; error?: string } => {
      const item = state.contents.find((c) => c.id === id);
      if (!item) return { ok: false, error: 'Konten tidak ditemukan.' };
      if (!item.monitoring) {
        return { ok: false, error: 'Masukkan dan simpan data performa monitoring terlebih dahulu.' };
      }

      if (decision === 'ACC') {
        updateContent(id, (prev) => ({
          ...prev,
          status: prev.status === 'Selesai' ? 'Selesai' : 'Monitoring',
          monitoring: prev.monitoring ? { ...prev.monitoring, decision: 'ACC' } : null,
        }));
        pushNotification(
          {
            contentId: id,
            title: 'Monitoring ACC — Siap Evaluasi',
            message: `Performa "${item.title || id}" memenuhi target. Lanjutkan ke Evaluasi dan Optimasi Jadwal.`,
            category: 'keputusan',
            targetRoute: 'evaluasi',
          },
          'decisionAlert'
        );
        showToast('Monitoring ACC! Melanjutkan ke Evaluasi dan Optimasi Jadwal.');
        navigate('evaluasi', id);
      } else {
        updateContent(id, (prev) => ({
          ...prev,
          status: 'Perlu Perbaikan',
          monitoring: prev.monitoring ? { ...prev.monitoring, decision: 'NON ACC' } : null,
        }));
        pushNotification(
          {
            contentId: id,
            title: 'Monitoring NON ACC — Perlu Perbaikan',
            message: `Performa "${item.title || id}" belum memenuhi target. Lakukan Identifikasi Masalah.`,
            category: 'keputusan',
            targetRoute: 'identifikasi-masalah',
          },
          'decisionAlert'
        );
        showToast('Monitoring NON ACC. Silakan lakukan Identifikasi Masalah.', 'warning');
        navigate('identifikasi-masalah', id);
      }
      return { ok: true };
    },
    [state.contents, updateContent, pushNotification, showToast, navigate]
  );

  const saveProblemIdentification = useCallback(
    (id: string, problem: ProblemIdentification) => {
      updateContent(id, (prev) => ({
        ...prev,
        status: 'Perlu Perbaikan',
        problemIdentification: problem,
      }));
      showToast('Identifikasi masalah tersimpan. Lanjut ke Tindakan Perbaikan.');
      navigate('tindakan-perbaikan', id);
    },
    [updateContent, showToast, navigate]
  );

  const saveCorrectiveAction = useCallback(
    (id: string, action: CorrectiveAction) => {
      const item = state.contents.find((c) => c.id === id);
      updateContent(id, (prev) => ({
        ...prev,
        status: 'Perlu Perbaikan',
        correctiveActionHistory: [...prev.correctiveActionHistory, action],
      }));
      pushNotification(
        {
          contentId: id,
          title: 'Tindakan Perbaikan Tersimpan',
          message: `Rencana perbaikan untuk "${item?.title || id}" telah disimpan. Perbarui jadwal & publikasi ulang.`,
          category: 'jadwal',
          targetRoute: 'penjadwalan',
        },
        'scheduleReminder'
      );
      showToast('Tindakan perbaikan disimpan! Silakan perbarui jadwal pada Penjadwalan dan Publikasi.');
      navigate('penjadwalan', id);
    },
    [state.contents, updateContent, pushNotification, showToast, navigate]
  );

  const saveEvaluation = useCallback(
    (id: string, evaluation: EvaluationRecord, completeNow: boolean) => {
      const item = state.contents.find((c) => c.id === id);
      updateContent(id, (prev) => ({
        ...prev,
        status: completeNow ? 'Selesai' : 'Dievaluasi',
        evaluation,
      }));
      pushNotification(
        {
          contentId: id,
          title: completeNow ? 'Siklus Konten Selesai' : 'Evaluasi Konten Disimpan',
          message: `"${item?.title || id}" berhasil dipublikasikan dan dievaluasi!`,
          category: 'evaluasi',
          targetRoute: 'evaluasi',
        },
        'evaluationReminder'
      );
      showToast(
        completeNow
          ? 'Kontenmu berhasil dipublikasikan dan dievaluasi!'
          : 'Evaluasi disimpan dengan status Dievaluasi.'
      );
    },
    [state.contents, updateContent, pushNotification, showToast]
  );

  const saveAudiencePreset = useCallback(
    (audience: ContentItem['audience']) => {
      const preset = {
        ...audience,
        id: audience.id || generateId('AUD'),
        presetName:
          audience.presetName?.trim() ||
          `${audience.category || 'Audiens'} (${audience.ageRange || 'Semua Usia'})`,
      };
      setState((prev) => {
        const exists = prev.savedAudiences.some((a) => a.id === preset.id);
        return {
          ...prev,
          savedAudiences: exists
            ? prev.savedAudiences.map((a) => (a.id === preset.id ? preset : a))
            : [preset, ...prev.savedAudiences],
        };
      });
      showToast('Profil target audiens berhasil disimpan.');
    },
    [showToast]
  );

  const deleteAudiencePreset = useCallback(
    (presetId: string) => {
      setState((prev) => ({
        ...prev,
        savedAudiences: prev.savedAudiences.filter((a) => a.id !== presetId),
      }));
      showToast('Profil audiens dihapus.', 'info');
    },
    [showToast]
  );

  const markNotificationRead = useCallback((notifId: string) => {
    setState((prev) => ({
      ...prev,
      notifications: prev.notifications.map((n) => (n.id === notifId ? { ...n, read: true } : n)),
    }));
  }, []);

  const markAllNotificationsRead = useCallback(() => {
    setState((prev) => ({
      ...prev,
      notifications: prev.notifications.map((n) => ({ ...n, read: true })),
    }));
  }, []);

  const clearNotifications = useCallback(() => {
    setState((prev) => ({ ...prev, notifications: [] }));
  }, []);

  const updateProfile = useCallback(
    (profile: UserProfile) => {
      setState((prev) => ({ ...prev, profile }));
      showToast('Profil pengguna berhasil diperbarui.');
    },
    [showToast]
  );

  const updateNotificationSettings = useCallback(
    (notificationSettings: NotificationSettings) => {
      setState((prev) => ({ ...prev, notificationSettings }));
      showToast('Pengaturan notifikasi berhasil disimpan.');
    },
    [showToast]
  );

  const updatePreferences = useCallback(
    (preferences: AppPreferences) => {
      setState((prev) => ({ ...prev, preferences }));
      showToast('Preferensi aplikasi berhasil disimpan.');
    },
    [showToast]
  );

  const importBackupState = useCallback(
    (jsonText: string): { ok: boolean; error?: string } => {
      try {
        const parsed = JSON.parse(jsonText) as Partial<KontenPlanState>;
        if (!Array.isArray(parsed.contents)) {
          return { ok: false, error: 'Format file cadangan tidak valid.' };
        }
        setState({
          ...DEFAULT_STATE,
          ...parsed,
          profile: { ...DEFAULT_STATE.profile, ...(parsed.profile || {}) },
          notificationSettings: {
            ...DEFAULT_STATE.notificationSettings,
            ...(parsed.notificationSettings || {}),
          },
          preferences: { ...DEFAULT_STATE.preferences, ...(parsed.preferences || {}) },
          contents: parsed.contents,
          savedAudiences: Array.isArray(parsed.savedAudiences) ? parsed.savedAudiences : [],
          notifications: Array.isArray(parsed.notifications) ? parsed.notifications : [],
        });
        showToast('Data cadangan berhasil dipulihkan.');
        return { ok: true };
      } catch {
        return { ok: false, error: 'Gagal membaca file JSON cadangan.' };
      }
    },
    [showToast]
  );

  const resetAllData = useCallback(async () => {
    await clearAllMediaBlobs();
    setState(DEFAULT_STATE);
    localStorage.removeItem('kontenplan_state_v1');
    showToast('Semua data aplikasi berhasil direset.', 'info');
    navigate('beranda', null);
  }, [navigate, showToast]);

  return (
    <KontenPlanContext.Provider
      value={{
        state,
        route,
        routeHistory,
        navigate,
        goBack,
        activeContent,
        setActiveContentId,
        toasts,
        showToast,
        dismissToast,
        createNewContent,
        updateContent,
        deleteContent,
        submitForReview,
        submitReviewDecision,
        resubmitRevision,
        schedulePublication,
        cancelSchedule,
        markPublished,
        saveMonitoringMetrics,
        submitMonitoringDecision,
        saveProblemIdentification,
        saveCorrectiveAction,
        saveEvaluation,
        saveAudiencePreset,
        deleteAudiencePreset,
        markNotificationRead,
        markAllNotificationsRead,
        clearNotifications,
        updateProfile,
        updateNotificationSettings,
        updatePreferences,
        importBackupState,
        resetAllData,
      }}
    >
      {children}
    </KontenPlanContext.Provider>
  );
};

export function useKontenPlan() {
  const ctx = useContext(KontenPlanContext);
  if (!ctx) throw new Error('useKontenPlan must be used within KontenPlanProvider');
  return ctx;
}
