import React from 'react';
import { KontenPlanProvider, useKontenPlan } from './context/KontenPlanContext';
import { Layout } from './components/Layout';
import { ToastContainer } from './components/ToastContainer';
import { BerandaPage } from './pages/BerandaPage';
import { TujuanKontenPage } from './pages/TujuanKontenPage';
import { TargetAudiensPage } from './pages/TargetAudiensPage';
import { PlatformFormatPage } from './pages/PlatformFormatPage';
import { FrekuensiWaktuPage } from './pages/FrekuensiWaktuPage';
import { KalenderPage } from './pages/KalenderPage';
import { ProduksiKontenPage } from './pages/ProduksiKontenPage';
import { PenjadwalanPage } from './pages/PenjadwalanPage';
import { MonitoringPage } from './pages/MonitoringPage';
import { IdentifikasiMasalahPage } from './pages/IdentifikasiMasalahPage';
import { TindakanPerbaikanPage } from './pages/TindakanPerbaikanPage';
import { EvaluasiPage } from './pages/EvaluasiPage';
import { PengaturanPage } from './pages/PengaturanPage';

const AppRouter: React.FC = () => {
  const { route } = useKontenPlan();

  switch (route) {
    case 'beranda':
      return <BerandaPage />;
    case 'tujuan':
      return <TujuanKontenPage />;
    case 'audiens':
      return <TargetAudiensPage />;
    case 'platform':
      return <PlatformFormatPage />;
    case 'frekuensi':
      return <FrekuensiWaktuPage />;
    case 'kalender':
      return <KalenderPage />;
    case 'produksi':
      return <ProduksiKontenPage />;
    case 'penjadwalan':
      return <PenjadwalanPage />;
    case 'monitoring':
      return <MonitoringPage />;
    case 'identifikasi-masalah':
      return <IdentifikasiMasalahPage />;
    case 'tindakan-perbaikan':
      return <TindakanPerbaikanPage />;
    case 'evaluasi':
      return <EvaluasiPage />;
    case 'pengaturan':
      return <PengaturanPage />;
    default:
      return <BerandaPage />;
  }
};

export default function App() {
  return (
    <KontenPlanProvider>
      <Layout>
        <AppRouter />
      </Layout>
      <ToastContainer />
    </KontenPlanProvider>
  );
}
