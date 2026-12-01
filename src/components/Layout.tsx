import React, { useMemo, useState } from 'react';
import {
  BarChart3,
  Bell,
  Calendar,
  CheckCheck,
  Clapperboard,
  Home,
  Plus,
  Send,
  Settings,
  Sparkles,
  Trash2,
} from 'lucide-react';
import { useKontenPlan } from '../context/KontenPlanContext';
import { PageRoute } from '../types/kontenplan';
import { KontenPlanLogo } from './PlatformIcon';

interface LayoutProps {
  children: React.ReactNode;
}

export const Layout: React.FC<LayoutProps> = ({ children }) => {
  const {
    state,
    route,
    navigate,
    createNewContent,
    markNotificationRead,
    markAllNotificationsRead,
    clearNotifications,
  } = useKontenPlan();
  const [notifOpen, setNotifOpen] = useState(false);

  const unreadCount = useMemo(
    () => state.notifications.filter((n) => !n.read).length,
    [state.notifications]
  );

  const isTabActive = (tab: 'beranda' | 'kalender' | 'monitoring' | 'pengaturan') => {
    if (tab === 'beranda') {
      return ['beranda', 'tujuan', 'audiens', 'platform', 'frekuensi'].includes(route);
    }
    if (tab === 'kalender') return route === 'kalender';
    if (tab === 'monitoring') {
      return ['monitoring', 'identifikasi-masalah', 'tindakan-perbaikan'].includes(route);
    }
    return route === 'pengaturan';
  };

  const sidebarMainItems: { id: PageRoute; label: string; icon: React.ReactNode; active: boolean }[] = [
    {
      id: 'beranda',
      label: 'Beranda',
      icon: <Home className="w-4 h-4" />,
      active: isTabActive('beranda'),
    },
    {
      id: 'kalender',
      label: 'Kalender',
      icon: <Calendar className="w-4 h-4" />,
      active: isTabActive('kalender'),
    },
    {
      id: 'monitoring',
      label: 'Monitoring',
      icon: <BarChart3 className="w-4 h-4" />,
      active: isTabActive('monitoring'),
    },
    {
      id: 'pengaturan',
      label: 'Pengaturan',
      icon: <Settings className="w-4 h-4" />,
      active: isTabActive('pengaturan'),
    },
  ];

  const sidebarWorkflowItems: { id: PageRoute; label: string; icon: React.ReactNode }[] = [
    { id: 'tujuan', label: '1. Tujuan Konten', icon: <span className="text-xs font-bold">01</span> },
    { id: 'audiens', label: '2. Target Audiens', icon: <span className="text-xs font-bold">02</span> },
    { id: 'platform', label: '3. Platform & Format', icon: <span className="text-xs font-bold">03</span> },
    { id: 'frekuensi', label: '4. Frekuensi & Waktu', icon: <span className="text-xs font-bold">04</span> },
    { id: 'produksi', label: '5. Produksi & Review', icon: <Clapperboard className="w-3.5 h-3.5" /> },
    { id: 'penjadwalan', label: '6. Penjadwalan & Publikasi', icon: <Send className="w-3.5 h-3.5" /> },
    { id: 'evaluasi', label: '7. Evaluasi & Optimasi', icon: <Sparkles className="w-3.5 h-3.5" /> },
  ];

  const pageTitleMap: Record<PageRoute, string> = {
    beranda: 'Beranda',
    tujuan: 'Tujuan Konten',
    audiens: 'Target Audiens',
    platform: 'Platform & Format',
    frekuensi: 'Frekuensi & Waktu Posting',
    kalender: 'Content Calendar',
    produksi: 'Produksi Konten',
    penjadwalan: 'Penjadwalan & Publikasi',
    monitoring: 'Monitoring Performa',
    'identifikasi-masalah': 'Identifikasi Masalah',
    'tindakan-perbaikan': 'Tindakan Perbaikan',
    evaluasi: 'Evaluasi & Optimasi Jadwal',
    pengaturan: 'Pengaturan',
  };

  return (
    <div className="min-h-screen kp-gradient-bg text-[#4A2C2D] flex flex-col md:flex-row">
      {/* Desktop Sidebar */}
      <aside className="hidden md:flex md:flex-col md:w-64 lg:w-72 shrink-0 border-r border-[#E8CEC6] bg-[#FDF4F0]/90 backdrop-blur-sm sticky top-0 h-screen">
        <div className="px-5 py-5 flex items-center gap-3 border-b border-[#EED9D2]">
          <button
            type="button"
            onClick={() => navigate('beranda')}
            className="flex items-center gap-3 text-left focus:outline-none"
          >
            <KontenPlanLogo className="w-9 h-9 shrink-0" />
            <span className="font-display text-lg font-extrabold tracking-tight text-[#5A3435] whitespace-nowrap">
              KontenPlan
            </span>
          </button>
        </div>

        <div className="flex-1 overflow-y-auto px-3 py-4 space-y-6">
          <div>
            <p className="px-3 mb-2 text-xs font-semibold text-[#8D5B5C]">Menu Utama</p>
            <nav className="space-y-1" aria-label="Navigasi utama">
              {sidebarMainItems.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => navigate(item.id)}
                  className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-semibold transition-colors whitespace-nowrap ${
                    item.active
                      ? 'bg-[#704344] text-white shadow-sm'
                      : 'text-[#633F40] hover:bg-[#F5E1DA]'
                  }`}
                >
                  {item.icon}
                  <span>{item.label}</span>
                </button>
              ))}
            </nav>
          </div>

          <div>
            <p className="px-3 mb-2 text-xs font-semibold text-[#8D5B5C]">Alur Penjadwalan Optimal</p>
            <nav className="space-y-1" aria-label="Tahapan alur kerja">
              {sidebarWorkflowItems.map((item) => {
                const isActive = route === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => navigate(item.id)}
                    className={`w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-medium transition-colors whitespace-nowrap ${
                      isActive
                        ? 'bg-[#E8B8B5] text-[#4A2C2D] font-semibold'
                        : 'text-[#6E494A] hover:bg-[#F6E6E0]'
                    }`}
                  >
                    <span className="w-5 text-center shrink-0 text-[#704344]">{item.icon}</span>
                    <span className="truncate">{item.label}</span>
                  </button>
                );
              })}
            </nav>
          </div>
        </div>

        <div className="p-4 border-t border-[#EED9D2]">
          <button
            type="button"
            onClick={() => createNewContent({ navigateTo: 'tujuan' })}
            className="w-full min-h-[42px] flex items-center justify-center gap-2 rounded-xl bg-[#D88F98] hover:bg-[#C67A84] text-white text-sm font-semibold shadow-sm transition-colors whitespace-nowrap"
          >
            <Plus className="w-4 h-4" />
            <span>Buat Perencanaan Baru</span>
          </button>
        </div>
      </aside>

      {/* Main Column */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Top Bar (Compact on Mobile <= 54px, Clean 3-zone on Desktop) */}
        <header className="sticky top-0 z-30 h-14 md:h-16 bg-[#FDF6F2]/90 backdrop-blur-md border-b border-[#EBD5CD] px-4 sm:px-6 flex items-center justify-between gap-4">
          <div className="flex items-center gap-2.5 min-w-0">
            <button
              type="button"
              onClick={() => navigate('beranda')}
              className="md:hidden flex items-center gap-2 shrink-0"
              aria-label="Kembali ke Beranda"
            >
              <KontenPlanLogo className="w-7 h-7" />
            </button>
            <span className="font-display font-bold text-base sm:text-lg text-[#543031] truncate">
              {pageTitleMap[route]}
            </span>
          </div>

          <div className="flex items-center gap-2.5 shrink-0">
            <button
              type="button"
              onClick={() => createNewContent({ navigateTo: 'tujuan' })}
              className="hidden sm:inline-flex items-center gap-1.5 rounded-xl bg-[#704344] hover:bg-[#593435] text-white px-3.5 py-2 text-xs font-semibold transition-colors whitespace-nowrap shrink-0"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Konten Baru</span>
            </button>

            {/* Notification Bell */}
            <div className="relative">
              <button
                type="button"
                onClick={() => setNotifOpen((v) => !v)}
                className="relative min-h-[40px] min-w-[40px] rounded-xl border border-[#E7CDC5] bg-white/80 hover:bg-[#F7E7E2] text-[#704344] flex items-center justify-center transition-colors"
                aria-label="Buka notifikasi"
              >
                <Bell className="w-4.5 h-4.5" />
                {unreadCount > 0 && (
                  <span className="absolute -top-1 -right-1 min-w-[18px] h-[18px] px-1 rounded-full bg-[#B94150] text-white text-[10px] font-bold flex items-center justify-center tabular-nums">
                    {unreadCount > 9 ? '9+' : unreadCount}
                  </span>
                )}
              </button>

              {notifOpen && (
                <>
                  <div
                    className="fixed inset-0 z-30"
                    onClick={() => setNotifOpen(false)}
                    aria-hidden="true"
                  />
                  <div className="absolute right-0 mt-2 w-80 sm:w-96 max-h-[70vh] overflow-hidden rounded-2xl bg-[#FFFDFB] border border-[#E5C8BF] shadow-xl z-40 flex flex-col">
                    <div className="px-4 py-3 border-b border-[#EFE0DB] flex items-center justify-between">
                      <span className="font-display text-sm font-bold text-[#4A2C2D]">
                        Notifikasi ({state.notifications.length})
                      </span>
                      <div className="flex items-center gap-1">
                        {unreadCount > 0 && (
                          <button
                            type="button"
                            onClick={markAllNotificationsRead}
                            className="px-2 py-1 rounded-lg text-[11px] font-medium text-[#704344] hover:bg-[#F5E4DF] inline-flex items-center gap-1"
                          >
                            <CheckCheck className="w-3.5 h-3.5" />
                            <span>Tandai dibaca</span>
                          </button>
                        )}
                        {state.notifications.length > 0 && (
                          <button
                            type="button"
                            onClick={clearNotifications}
                            className="p-1.5 rounded-lg text-[#8D5B5C] hover:bg-[#FCE2E4] hover:text-[#9C2B39]"
                            title="Hapus semua notifikasi"
                            aria-label="Hapus semua notifikasi"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        )}
                      </div>
                    </div>

                    <div className="overflow-y-auto divide-y divide-[#F4E6E1]">
                      {state.notifications.length === 0 ? (
                        <div className="p-6 text-center text-xs text-[#8D5B5C]">
                          Belum ada notifikasi aktivitas. Notifikasi pengingat jadwal, review, dan
                          evaluasi akan muncul di sini.
                        </div>
                      ) : (
                        state.notifications.map((n) => (
                          <button
                            key={n.id}
                            type="button"
                            onClick={() => {
                              markNotificationRead(n.id);
                              setNotifOpen(false);
                              if (n.targetRoute) {
                                navigate(n.targetRoute, n.contentId ?? undefined);
                              }
                            }}
                            className={`w-full text-left px-4 py-3 hover:bg-[#FAF0EC] transition-colors ${
                              n.read ? 'opacity-75' : 'bg-[#FDF5F2]'
                            }`}
                          >
                            <div className="flex items-center justify-between gap-2">
                              <span className="text-xs font-bold text-[#4A2C2D]">{n.title}</span>
                              {!n.read && (
                                <span className="text-[10px] font-semibold text-[#B94150]">Baru</span>
                              )}
                            </div>
                            <p className="mt-1 text-xs text-[#633F40] leading-snug">{n.message}</p>
                            <p className="mt-1 text-[10px] text-[#9A7273] tabular-nums">
                              {new Date(n.createdAt).toLocaleString('id-ID', {
                                day: '2-digit',
                                month: 'short',
                                hour: '2-digit',
                                minute: '2-digit',
                              })}
                            </p>
                          </button>
                        ))
                      )}
                    </div>
                  </div>
                </>
              )}
            </div>

            {/* User Avatar button -> Pengaturan */}
            <button
              type="button"
              onClick={() => navigate('pengaturan')}
              className="hidden sm:flex items-center gap-2 rounded-xl border border-[#E7CDC5] bg-white/80 hover:bg-[#F7E7E2] px-2.5 py-1.5 transition-colors"
              title="Pengaturan Profil"
            >
              {state.profile.avatarDataUrl ? (
                <img
                  src={state.profile.avatarDataUrl}
                  alt={state.profile.name}
                  className="w-6 h-6 rounded-full object-cover"
                />
              ) : (
                <span className="w-6 h-6 rounded-full bg-[#D88F98] text-white text-xs font-bold flex items-center justify-center">
                  {(state.profile.name || 'F').charAt(0).toUpperCase()}
                </span>
              )}
              <span className="text-xs font-semibold text-[#543031] max-w-[90px] truncate">
                {state.profile.name || 'Pengguna'}
              </span>
            </button>
          </div>
        </header>

        {/* Main Content Area */}
        <main
          className={`flex-1 w-full max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 pb-24 md:pb-10 ${
            state.preferences.density === 'ringkas' ? 'py-4' : 'py-6'
          }`}
        >
          {children}
        </main>
      </div>

      {/* Mobile Bottom Navigation (4 tabs matching Mockup, height 60px <= 15% mobile height) */}
      <nav
        className="md:hidden fixed bottom-0 left-0 right-0 z-30 h-[60px] bg-[#F7E5DF]/95 backdrop-blur-md border-t border-[#E4C5BC] grid grid-cols-4 items-center px-2"
        aria-label="Navigasi bawah"
      >
        {[
          { id: 'beranda' as const, label: 'Beranda', icon: Home },
          { id: 'kalender' as const, label: 'Kalender', icon: Calendar },
          { id: 'monitoring' as const, label: 'Monitoring', icon: BarChart3 },
          { id: 'pengaturan' as const, label: 'Pengaturan', icon: Settings },
        ].map((tab) => {
          const Icon = tab.icon;
          const active = isTabActive(tab.id);
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => navigate(tab.id)}
              className={`min-h-[44px] flex flex-col items-center justify-center gap-0.5 rounded-xl transition-colors ${
                active ? 'text-[#5A3031] font-bold' : 'text-[#875D5E] font-medium'
              }`}
            >
              <Icon className={`w-5 h-5 ${active ? 'stroke-[2.4]' : 'stroke-[1.9]'}`} />
              <span className="text-[11px] leading-none">{tab.label}</span>
            </button>
          );
        })}
      </nav>
    </div>
  );
};
