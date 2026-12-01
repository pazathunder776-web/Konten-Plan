import { ContentItem, KontenPlanState, PlatformId } from '../types/kontenplan';
import { getPlatformName, getTimezoneShort } from '../constants/workflow';

const STORAGE_KEY = 'kontenplan_state_v1';
const DB_NAME = 'kontenplan_files_db';
const DB_VERSION = 1;
const FILE_STORE = 'media_files';

export const DEFAULT_STATE: KontenPlanState = {
  profile: {
    name: 'Faza',
    email: 'faza@kontenplan.id',
    role: 'Social Media Specialist',
    avatarDataUrl: null,
  },
  notificationSettings: {
    scheduleReminder: true,
    pendingReviewAlert: true,
    decisionAlert: true,
    evaluationReminder: true,
  },
  preferences: {
    timezone: 'Asia/Jakarta',
    density: 'nyaman',
    language: 'id',
  },
  contents: [],
  savedAudiences: [],
  notifications: [],
  activeContentId: null,
};

export function loadState(): KontenPlanState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULT_STATE;
    const parsed = JSON.parse(raw) as Partial<KontenPlanState>;
    return {
      ...DEFAULT_STATE,
      ...parsed,
      profile: { ...DEFAULT_STATE.profile, ...(parsed.profile || {}) },
      notificationSettings: {
        ...DEFAULT_STATE.notificationSettings,
        ...(parsed.notificationSettings || {}),
      },
      preferences: { ...DEFAULT_STATE.preferences, ...(parsed.preferences || {}) },
      contents: Array.isArray(parsed.contents) ? parsed.contents : [],
      savedAudiences: Array.isArray(parsed.savedAudiences) ? parsed.savedAudiences : [],
      notifications: Array.isArray(parsed.notifications) ? parsed.notifications : [],
    };
  } catch {
    return DEFAULT_STATE;
  }
}

export function saveState(state: KontenPlanState): boolean {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    return true;
  } catch {
    return false;
  }
}

export function generateId(prefix = 'KP'): string {
  const rand = Math.random().toString(36).substring(2, 7).toUpperCase();
  const time = Date.now().toString(36).toUpperCase().slice(-4);
  return `${prefix}-${time}${rand}`;
}

export function createEmptyContent(timezone = 'Asia/Jakarta'): ContentItem {
  const now = new Date().toISOString();
  const today = new Date().toISOString().slice(0, 10);
  return {
    id: generateId('KP'),
    title: '',
    shortDescription: '',
    caption: '',
    hashtags: '',
    productionNotes: '',
    status: 'Draft',
    goal: {
      selectedGoals: [],
      customGoal: '',
      campaignTheme: '',
      description: '',
      keyMessage: '',
      expectedOutcome: '',
      kpi: '',
    },
    audience: {
      category: '',
      customCategory: '',
      ageRange: '',
      gender: '',
      location: '',
      occupation: '',
      interests: '',
      socialHabits: '',
      characteristics: '',
      painPoints: '',
      description: '',
    },
    platformConfig: {
      platforms: [],
      customPlatformName: '',
      formatsByPlatform: {},
      contentType: '',
      keyMessage: '',
      cta: '',
    },
    frequencyConfig: {
      frequency: '',
      customFrequency: '',
      selectedDays: [],
      slots: [{ id: generateId('SLOT'), day: 'Senin', time: '17:00' }],
      timezone,
    },
    mediaFile: null,
    revisions: [],
    publication: {
      plannedDate: today,
      plannedTime: '17:00',
      timezone,
    },
    monitoring: null,
    problemIdentification: null,
    correctiveActionHistory: [],
    evaluation: null,
    createdAt: now,
    updatedAt: now,
  };
}

// IndexedDB for uploaded binary files (images, videos, documents)
function openFileDB(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const req = indexedDB.open(DB_NAME, DB_VERSION);
    req.onupgradeneeded = () => {
      const db = req.result;
      if (!db.objectStoreNames.contains(FILE_STORE)) {
        db.createObjectStore(FILE_STORE, { keyPath: 'id' });
      }
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
}

export async function saveMediaBlob(id: string, file: File): Promise<string> {
  const dataUrl = await new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result || ''));
    reader.onerror = () => reject(reader.error);
    reader.readAsDataURL(file);
  });

  const db = await openFileDB();
  await new Promise<void>((resolve, reject) => {
    const tx = db.transaction(FILE_STORE, 'readwrite');
    tx.objectStore(FILE_STORE).put({
      id,
      name: file.name,
      type: file.type,
      size: file.size,
      dataUrl,
      savedAt: new Date().toISOString(),
    });
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error);
  });
  return dataUrl;
}

export async function getMediaDataUrl(id: string): Promise<string | null> {
  try {
    const db = await openFileDB();
    return await new Promise<string | null>((resolve, reject) => {
      const tx = db.transaction(FILE_STORE, 'readonly');
      const req = tx.objectStore(FILE_STORE).get(id);
      req.onsuccess = () => {
        const res = req.result as { dataUrl?: string } | undefined;
        resolve(res?.dataUrl || null);
      };
      req.onerror = () => reject(req.error);
    });
  } catch {
    return null;
  }
}

export async function deleteMediaBlob(id: string): Promise<void> {
  try {
    const db = await openFileDB();
    await new Promise<void>((resolve, reject) => {
      const tx = db.transaction(FILE_STORE, 'readwrite');
      tx.objectStore(FILE_STORE).delete(id);
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error);
    });
  } catch {
    // ignore cleanup failures
  }
}

export async function clearAllMediaBlobs(): Promise<void> {
  try {
    const db = await openFileDB();
    await new Promise<void>((resolve, reject) => {
      const tx = db.transaction(FILE_STORE, 'readwrite');
      tx.objectStore(FILE_STORE).clear();
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error);
    });
  } catch {
    // ignore
  }
}

export interface ScheduleConflict {
  contentId: string;
  title: string;
  platform: PlatformId;
  date: string;
  time: string;
}

export function findScheduleConflicts(
  contents: ContentItem[],
  currentId: string,
  platforms: PlatformId[],
  plannedDate: string,
  plannedTime: string
): ScheduleConflict[] {
  if (!plannedDate || !plannedTime || platforms.length === 0) return [];
  const conflicts: ScheduleConflict[] = [];

  for (const item of contents) {
    if (item.id === currentId) continue;
    if (item.publication.plannedDate !== plannedDate || item.publication.plannedTime !== plannedTime) {
      continue;
    }
    const overlappingPlatform = item.platformConfig.platforms.find((p) => platforms.includes(p));
    if (overlappingPlatform) {
      conflicts.push({
        contentId: item.id,
        title: item.title || item.goal.campaignTheme || item.id,
        platform: overlappingPlatform,
        date: item.publication.plannedDate,
        time: item.publication.plannedTime,
      });
    }
  }
  return conflicts;
}

export function downloadTextFile(filename: string, content: string, mime = 'text/plain;charset=utf-8') {
  const blob = new Blob([content], { type: mime });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

function escapeCsv(val: unknown): string {
  const s = String(val ?? '');
  if (s.includes(',') || s.includes('"') || s.includes('\n')) {
    return `"${s.replace(/"/g, '""')}"`;
  }
  return s;
}

export function exportContentsCsv(contents: ContentItem[]): string {
  const headers = [
    'ID',
    'Judul Konten',
    'Tema Kampanye',
    'Status',
    'Platform',
    'Format',
    'Tanggal Rencana',
    'Waktu Rencana',
    'Zona Waktu',
    'Target Audiens',
    'Tujuan Konten',
  ];
  const rows = contents.map((c) => {
    const platforms = c.platformConfig.platforms
      .map((p) => getPlatformName(p, c.platformConfig.customPlatformName))
      .join('; ');
    const formats = Object.values(c.platformConfig.formatsByPlatform).flat().join('; ');
    return [
      c.id,
      c.title || '-',
      c.goal.campaignTheme || '-',
      c.status,
      platforms || '-',
      formats || '-',
      c.publication.plannedDate || '-',
      c.publication.plannedTime || '-',
      getTimezoneShort(c.publication.timezone),
      c.audience.category || '-',
      c.goal.selectedGoals.join('; ') || '-',
    ]
      .map(escapeCsv)
      .join(',');
  });
  return [headers.join(','), ...rows].join('\n');
}

export function exportScheduleCsv(contents: ContentItem[]): string {
  const headers = [
    'ID',
    'Judul Konten',
    'Platform',
    'Format',
    'Tanggal Publikasi',
    'Jam Publikasi',
    'Zona Waktu',
    'Status',
    'Tanggal Aktual Publikasi',
  ];
  const rows = contents
    .filter((c) => c.publication.plannedDate)
    .map((c) => {
      const platforms = c.platformConfig.platforms
        .map((p) => getPlatformName(p, c.platformConfig.customPlatformName))
        .join('; ');
      const formats = Object.values(c.platformConfig.formatsByPlatform).flat().join('; ');
      return [
        c.id,
        c.title || c.goal.campaignTheme || '-',
        platforms || '-',
        formats || '-',
        c.publication.plannedDate,
        c.publication.plannedTime,
        getTimezoneShort(c.publication.timezone),
        c.status,
        c.publication.actualPublishedDate || '-',
      ]
        .map(escapeCsv)
        .join(',');
    });
  return [headers.join(','), ...rows].join('\n');
}

export function exportMonitoringCsv(contents: ContentItem[]): string {
  const headers = [
    'ID',
    'Judul Konten',
    'Platform',
    'Tanggal Publikasi',
    'Views',
    'Likes',
    'Komentar',
    'Shares',
    'Saves',
    'Reach',
    'Engagement Rate (%)',
    'Keputusan Monitoring',
    'Status',
  ];
  const rows = contents
    .filter((c) => c.monitoring)
    .map((c) => {
      const m = c.monitoring!;
      const platforms = c.platformConfig.platforms
        .map((p) => getPlatformName(p, c.platformConfig.customPlatformName))
        .join('; ');
      return [
        c.id,
        c.title || c.goal.campaignTheme || '-',
        platforms || '-',
        c.publication.actualPublishedDate || c.publication.plannedDate || '-',
        m.views,
        m.likes,
        m.comments,
        m.shares,
        m.saves,
        m.reach,
        m.engagementRate.toFixed(2),
        m.decision || '-',
        c.status,
      ]
        .map(escapeCsv)
        .join(',');
    });
  return [headers.join(','), ...rows].join('\n');
}
