import { PlatformId, WorkflowStatus } from '../types/kontenplan';

export const STATUS_META: Record<
  WorkflowStatus,
  {
    label: string;
    description: string;
    bgClass: string;
    textClass: string;
    borderClass: string;
    dotColor: string;
    calendarColor: string;
  }
> = {
  Draft: {
    label: 'Draft',
    description: 'Konten masih dalam tahap perencanaan',
    bgClass: 'bg-[#F5ECE8]',
    textClass: 'text-[#6B4A4B]',
    borderClass: 'border-[#DFC6BE]',
    dotColor: '#9E7B7D',
    calendarColor: '#EBD9D3',
  },
  Produksi: {
    label: 'Produksi',
    description: 'Konten sedang dibuat atau diedit',
    bgClass: 'bg-[#FBEAD8]',
    textClass: 'text-[#8C5319]',
    borderClass: 'border-[#EBC8A4]',
    dotColor: '#C97B36',
    calendarColor: '#F7DEC3',
  },
  'Menunggu Review': {
    label: 'Menunggu Review',
    description: 'Konten menunggu persetujuan tim terkait',
    bgClass: 'bg-[#FFF3CC]',
    textClass: 'text-[#7A5908]',
    borderClass: 'border-[#E6CE82]',
    dotColor: '#C4941A',
    calendarColor: '#F9E8B2',
  },
  'Perlu Revisi': {
    label: 'Perlu Revisi',
    description: 'Konten mendapatkan keputusan NON ACC pada review',
    bgClass: 'bg-[#FCE2E4]',
    textClass: 'text-[#9C2B39]',
    borderClass: 'border-[#EBB4BB]',
    dotColor: '#C43E4E',
    calendarColor: '#F8CCD1',
  },
  Disetujui: {
    label: 'Disetujui',
    description: 'Konten mendapatkan keputusan ACC dan siap dijadwalkan',
    bgClass: 'bg-[#E3F3EA]',
    textClass: 'text-[#1E6B45]',
    borderClass: 'border-[#B2DBC4]',
    dotColor: '#2B8A5B',
    calendarColor: '#CCEAD9',
  },
  Terjadwal: {
    label: 'Terjadwal',
    description: 'Konten sudah memiliki jadwal publikasi',
    bgClass: 'bg-[#F2DDE0]',
    textClass: 'text-[#704344]',
    borderClass: 'border-[#D88F98]',
    dotColor: '#B85D6A',
    calendarColor: '#EAC6CB',
  },
  Dipublikasikan: {
    label: 'Dipublikasikan',
    description: 'Konten sudah diunggah ke platform tujuan',
    bgClass: 'bg-[#E2EDF8]',
    textClass: 'text-[#1F5385]',
    borderClass: 'border-[#B3CEE8]',
    dotColor: '#2E6FA8',
    calendarColor: '#CCE0F3',
  },
  Monitoring: {
    label: 'Monitoring',
    description: 'Konten sedang dipantau performanya',
    bgClass: 'bg-[#EAE4F7]',
    textClass: 'text-[#4C3282]',
    borderClass: 'border-[#C9BCE8]',
    dotColor: '#6948AD',
    calendarColor: '#DED5F2',
  },
  'Perlu Perbaikan': {
    label: 'Perlu Perbaikan',
    description: 'Hasil monitoring belum memenuhi target',
    bgClass: 'bg-[#FCE6DA]',
    textClass: 'text-[#9A3D17]',
    borderClass: 'border-[#EBBBA2]',
    dotColor: '#C7582A',
    calendarColor: '#F7D3C0',
  },
  Dievaluasi: {
    label: 'Dievaluasi',
    description: 'Konten sudah melalui tahap evaluasi',
    bgClass: 'bg-[#DFF2F0]',
    textClass: 'text-[#18645E]',
    borderClass: 'border-[#ADD9D4]',
    dotColor: '#23857D',
    calendarColor: '#C8E8E4',
  },
  Selesai: {
    label: 'Selesai',
    description: 'Siklus konten telah diselesaikan',
    bgClass: 'bg-[#E4EFE2]',
    textClass: 'text-[#2D5E29]',
    borderClass: 'border-[#B9D4B5]',
    dotColor: '#3D7B38',
    calendarColor: '#D1E4CE',
  },
};

export const GOAL_OPTIONS = [
  'Meningkatkan brand awareness',
  'Meningkatkan engagement',
  'Memberikan informasi atau edukasi',
  'Meningkatkan jumlah pengikut',
  'Meningkatkan traffic',
  'Meningkatkan penjualan atau konversi',
  'Membangun komunitas',
  'Tujuan lainnya',
];

export const AUDIENCE_CATEGORIES = [
  'Pelajar',
  'Mahasiswa',
  'Pekerja',
  'Orang tua',
  'Masyarakat umum',
  'Komunitas tertentu',
  'Lainnya',
];

export const PLATFORM_OPTIONS: {
  id: PlatformId;
  name: string;
  formats: string[];
}[] = [
  {
    id: 'instagram',
    name: 'Instagram',
    formats: ['Instagram Feed', 'Instagram Reels', 'Instagram Story', 'Instagram Carousel'],
  },
  {
    id: 'tiktok',
    name: 'TikTok',
    formats: ['Video pendek', 'Foto atau slideshow'],
  },
  {
    id: 'youtube',
    name: 'YouTube',
    formats: ['YouTube Shorts', 'Video panjang'],
  },
  {
    id: 'facebook',
    name: 'Facebook',
    formats: ['Feed', 'Reels', 'Story'],
  },
  {
    id: 'x',
    name: 'X',
    formats: ['Teks', 'Gambar', 'Video'],
  },
  {
    id: 'linkedin',
    name: 'LinkedIn',
    formats: ['Post teks', 'Gambar', 'Dokumen', 'Video'],
  },
  {
    id: 'lainnya',
    name: 'Platform lainnya',
    formats: ['Artikel / Blog', 'Newsletter', 'Infografis', 'Video / Podcast', 'Format lainnya'],
  },
];

export const CONTENT_TYPES = [
  'Edukasi & Tips',
  'Promosi / Penawaran',
  'Storytelling / Behind the Scene',
  'Hiburan / Tren',
  'Testimoni / Studi Kasus',
  'Interaktif / Q&A',
  'Berita & Pengumuman',
  'Lainnya',
];

export const FREQUENCY_OPTIONS = [
  'Setiap hari',
  '2–3 kali seminggu',
  '4–5 kali seminggu',
  'Seminggu sekali',
  'Frekuensi khusus',
];

export const DAYS_OF_WEEK = [
  'Senin',
  'Selasa',
  'Rabu',
  'Kamis',
  'Jumat',
  'Sabtu',
  'Minggu',
];

export const TIMEZONES = [
  { value: 'Asia/Jakarta', label: 'WIB (Asia/Jakarta)', short: 'WIB' },
  { value: 'Asia/Makassar', label: 'WITA (Asia/Makassar)', short: 'WITA' },
  { value: 'Asia/Jayapura', label: 'WIT (Asia/Jayapura)', short: 'WIT' },
];

export const MONITORING_ISSUE_OPTIONS = [
  'Engagement rendah',
  'Views tidak mencapai target',
  'Jumlah komentar sedikit',
  'Waktu posting kurang efektif',
  'Konten kurang relevan dengan audiens',
  'Format konten kurang sesuai',
  'Caption atau pesan konten kurang menarik',
];

export const CORRECTIVE_ACTION_OPTIONS = [
  'Mengubah waktu publikasi',
  'Mengubah frekuensi posting',
  'Mengganti format konten',
  'Memperbaiki caption',
  'Menyesuaikan tema konten',
  'Menyesuaikan konten dengan target audiens',
];

export function getTimezoneShort(tz: string): string {
  const found = TIMEZONES.find((t) => t.value === tz);
  return found ? found.short : 'WIB';
}

export function getPlatformName(id: PlatformId, customName?: string): string {
  if (id === 'lainnya' && customName?.trim()) return customName.trim();
  const found = PLATFORM_OPTIONS.find((p) => p.id === id);
  return found ? found.name : id;
}

export function formatTanggalIndonesia(dateStr?: string): string {
  if (!dateStr) return 'Belum ditentukan';
  const parts = dateStr.split('-');
  if (parts.length !== 3) return dateStr;
  const [y, m, d] = parts.map(Number);
  const bulan = [
    'Januari',
    'Februari',
    'Maret',
    'April',
    'Mei',
    'Juni',
    'Juli',
    'Agustus',
    'September',
    'Oktober',
    'November',
    'Desember',
  ];
  if (!bulan[m - 1] || isNaN(d)) return dateStr;
  return `${d} ${bulan[m - 1]} ${y}`;
}

export function formatTanggalPendek(dateStr?: string): { day: string; month: string } {
  if (!dateStr) return { day: '--', month: '---' };
  const parts = dateStr.split('-');
  if (parts.length !== 3) return { day: '--', month: '---' };
  const m = Number(parts[1]);
  const d = Number(parts[2]);
  const bulanPendek = ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des'];
  return {
    day: String(d).padStart(2, '0'),
    month: bulanPendek[m - 1] || '---',
  };
}

export function formatFileSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}
