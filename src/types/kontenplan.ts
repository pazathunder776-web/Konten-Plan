export type WorkflowStatus =
  | 'Draft'
  | 'Produksi'
  | 'Menunggu Review'
  | 'Perlu Revisi'
  | 'Disetujui'
  | 'Terjadwal'
  | 'Dipublikasikan'
  | 'Monitoring'
  | 'Perlu Perbaikan'
  | 'Dievaluasi'
  | 'Selesai';

export type PlatformId =
  | 'instagram'
  | 'tiktok'
  | 'youtube'
  | 'facebook'
  | 'x'
  | 'linkedin'
  | 'lainnya';

export type MainTab = 'beranda' | 'kalender' | 'monitoring' | 'pengaturan';

export type PageRoute =
  | 'beranda'
  | 'tujuan'
  | 'audiens'
  | 'platform'
  | 'frekuensi'
  | 'kalender'
  | 'produksi'
  | 'penjadwalan'
  | 'monitoring'
  | 'identifikasi-masalah'
  | 'tindakan-perbaikan'
  | 'evaluasi'
  | 'pengaturan';

export interface ContentGoal {
  selectedGoals: string[];
  customGoal: string;
  campaignTheme: string;
  description: string;
  keyMessage: string;
  expectedOutcome: string;
  kpi: string;
}

export interface TargetAudience {
  id?: string;
  presetName?: string;
  category: string;
  customCategory: string;
  ageRange: string;
  gender: string;
  location: string;
  occupation: string;
  interests: string;
  socialHabits: string;
  characteristics: string;
  painPoints: string;
  description: string;
}

export interface PlatformFormatSelection {
  platforms: PlatformId[];
  customPlatformName: string;
  formatsByPlatform: Partial<Record<PlatformId, string[]>>;
  contentType: string;
  keyMessage: string;
  cta: string;
}

export interface ScheduleSlot {
  id: string;
  day: string;
  time: string;
}

export interface FrequencySchedule {
  frequency: string;
  customFrequency: string;
  selectedDays: string[];
  slots: ScheduleSlot[];
  timezone: string;
}

export interface MediaFileRef {
  id: string;
  name: string;
  type: string;
  size: number;
  kind: 'image' | 'video' | 'document';
  uploadedAt: string;
}

export interface RevisionEntry {
  id: string;
  version: number;
  decision: 'ACC' | 'NON ACC';
  reviewerNote: string;
  revisionReason?: string;
  creatorResponse?: string;
  previousFile?: MediaFileRef | null;
  revisedFile?: MediaFileRef | null;
  decidedAt: string;
  resubmittedAt?: string;
}

export interface PublicationSchedule {
  plannedDate: string; // YYYY-MM-DD
  plannedTime: string; // HH:mm
  timezone: string;
  actualPublishedDate?: string;
  actualPublishedTime?: string;
  scheduledAt?: string;
  publishedAt?: string;
  integrationNote?: string;
}

export interface MonitoringMetrics {
  views: number;
  likes: number;
  comments: number;
  shares: number;
  saves: number;
  reach: number;
  engagementRate: number; // percentage
  targetViews?: number;
  targetEngagementRate?: number;
  decision?: 'ACC' | 'NON ACC' | null;
  updatedAt: string;
}

export interface ProblemIdentification {
  selectedIssues: string[];
  customIssue: string;
  identifiedAt: string;
}

export interface CorrectiveAction {
  issueSummary: string;
  suspectedCause: string;
  selectedActions: string[];
  customAction: string;
  priority: 'Tinggi' | 'Sedang' | 'Rendah';
  notes: string;
  createdAt: string;
}

export interface EvaluationRecord {
  whatWorkedWell: string;
  whatNeedsImprovement: string;
  effectivePostingTime: string;
  bestPerformingPlatform: string;
  nextScheduleRecommendation: string;
  additionalNotes: string;
  completedAt: string;
}

export interface ContentItem {
  id: string;
  title: string;
  shortDescription: string;
  caption: string;
  hashtags: string;
  productionNotes: string;
  status: WorkflowStatus;
  goal: ContentGoal;
  audience: TargetAudience;
  platformConfig: PlatformFormatSelection;
  frequencyConfig: FrequencySchedule;
  mediaFile: MediaFileRef | null;
  revisions: RevisionEntry[];
  publication: PublicationSchedule;
  monitoring: MonitoringMetrics | null;
  problemIdentification: ProblemIdentification | null;
  correctiveActionHistory: CorrectiveAction[];
  evaluation: EvaluationRecord | null;
  createdAt: string;
  updatedAt: string;
}

export interface UserProfile {
  name: string;
  email: string;
  role: string;
  avatarDataUrl: string | null;
}

export interface NotificationSettings {
  scheduleReminder: boolean;
  pendingReviewAlert: boolean;
  decisionAlert: boolean;
  evaluationReminder: boolean;
}

export interface AppPreferences {
  timezone: string;
  density: 'nyaman' | 'ringkas';
  language: 'id';
}

export interface AppNotification {
  id: string;
  contentId?: string;
  title: string;
  message: string;
  category: 'jadwal' | 'review' | 'keputusan' | 'evaluasi' | 'sistem';
  read: boolean;
  createdAt: string;
  targetRoute?: PageRoute;
}

export interface KontenPlanState {
  profile: UserProfile;
  notificationSettings: NotificationSettings;
  preferences: AppPreferences;
  contents: ContentItem[];
  savedAudiences: TargetAudience[];
  notifications: AppNotification[];
  activeContentId: string | null;
}
