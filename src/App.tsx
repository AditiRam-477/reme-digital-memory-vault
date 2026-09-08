import { useState } from 'react';
import { Loader2 } from 'lucide-react';
import { AuthProvider, useAuth } from '@/context/AuthContext';
import { AuthPage } from '@/pages/AuthPage';
import { AppShell } from '@/components/AppShell';
import { DashboardPage } from '@/pages/DashboardPage';
import { CreateCapsulePage } from '@/pages/CreateCapsulePage';
import { VaultPage } from '@/pages/VaultPage';
import { CapsuleDetailPage } from '@/pages/CapsuleDetailPage';
import { ReflectionsPage } from '@/pages/ReflectionsPage';
import { TimelinePage } from '@/pages/TimelinePage';
import { ProfilePage } from '@/pages/ProfilePage';
import { AuroraBackground } from '@/components/ui';
import type { Page } from '@/navigation';

function AppContent() {
  const { session, loading } = useAuth();
  const [currentPage, setCurrentPage] = useState<Page>('dashboard');
  const [selectedCapsuleId, setSelectedCapsuleId] = useState<string | null>(null);

  const handleNavigate = (page: Page, capsuleId?: string) => {
    if (page === 'capsule' && capsuleId) {
      setSelectedCapsuleId(capsuleId);
    }
    setCurrentPage(page);
  };

  if (loading) {
    return (
      <div className="relative min-h-screen">
        <AuroraBackground />
        <div className="relative z-10 flex min-h-screen items-center justify-center">
          <Loader2 className="h-10 w-10 animate-spin text-indigo-400" />
        </div>
      </div>
    );
  }

  if (!session) {
    return <AuthPage />;
  }

  const renderPage = () => {
    switch (currentPage) {
      case 'dashboard':
        return <DashboardPage onNavigate={handleNavigate} />;
      case 'create':
        return <CreateCapsulePage onNavigate={handleNavigate} />;
      case 'vault':
        return <VaultPage onNavigate={handleNavigate} />;
      case 'capsule':
        return selectedCapsuleId ? (
          <CapsuleDetailPage capsuleId={selectedCapsuleId} onNavigate={handleNavigate} />
        ) : (
          <VaultPage onNavigate={handleNavigate} />
        );
      case 'reflections':
        return <ReflectionsPage onNavigate={handleNavigate} />;
      case 'timeline':
        return <TimelinePage onNavigate={handleNavigate} />;
      case 'profile':
        return <ProfilePage onNavigate={handleNavigate} />;
      default:
        return <DashboardPage onNavigate={handleNavigate} />;
    }
  };

  return (
    <AppShell currentPage={currentPage} onNavigate={handleNavigate}>
      {renderPage()}
    </AppShell>
  );
}

function App() {
  return (
    <AuthProvider>
      <AppContent />
    </AuthProvider>
  );
}

export default App;
