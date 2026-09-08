import { useState, type ReactNode } from 'react';
import { Sparkles, LogOut, Menu, X } from 'lucide-react';
import { useAuth } from '@/context/AuthContext';
import { NAV_ITEMS, type Page } from '@/navigation';

export function AppShell({
  currentPage,
  onNavigate,
  children,
}: {
  currentPage: Page;
  onNavigate: (page: Page) => void;
  children: ReactNode;
}) {
  const { profile, signOut } = useAuth();
  const [mobileOpen, setMobileOpen] = useState(false);

  const handleNav = (page: Page) => {
    onNavigate(page);
    setMobileOpen(false);
  };

  const SidebarContent = () => (
    <>
      {/* Logo */}
      <div className="mb-8 flex items-center gap-3 px-2">
        <div className="rounded-xl bg-gradient-to-br from-indigo-500 to-violet-600 p-2.5 shadow-lg shadow-indigo-500/30">
          <Sparkles className="h-6 w-6 text-white" />
        </div>
        <div>
          <h1 className="font-display text-xl font-bold gradient-text">RE:ME</h1>
          <p className="text-[10px] text-slate-500">Digital Memory Vault</p>
        </div>
      </div>

      {/* Nav */}
      <nav className="flex flex-1 flex-col gap-1">
        {NAV_ITEMS.map((item) => {
          const Icon = item.icon;
          const isActive = currentPage === item.id;
          return (
            <button
              key={item.id}
              onClick={() => handleNav(item.id)}
              className={`flex items-center gap-3 rounded-xl px-4 py-3 text-sm font-medium transition-all ${
                isActive
                  ? 'bg-gradient-to-r from-indigo-500/20 to-violet-500/10 text-indigo-200 border border-indigo-400/20'
                  : 'text-slate-400 hover:bg-white/5 hover:text-slate-200'
              }`}
            >
              <Icon className={`h-5 w-5 ${isActive ? 'text-indigo-400' : ''}`} />
              {item.label}
            </button>
          );
        })}
      </nav>

      {/* User + Sign Out */}
      <div className="mt-auto space-y-3">
        <button
          onClick={() => handleNav('profile')}
          className="flex w-full items-center gap-3 rounded-xl glass-light p-3 transition-all hover:bg-navy-600/40"
        >
          <div className="flex h-9 w-9 items-center justify-center rounded-full bg-gradient-to-br from-indigo-500 to-violet-600 text-sm font-bold text-white">
            {(profile?.display_name ?? '?')[0]?.toUpperCase()}
          </div>
          <div className="overflow-hidden text-left">
            <p className="truncate text-sm font-medium text-slate-200">
              {profile?.display_name ?? 'User'}
            </p>
            <p className="truncate text-xs text-slate-500">View Profile</p>
          </div>
        </button>
        <button
          onClick={signOut}
          className="flex w-full items-center gap-3 rounded-xl px-4 py-2.5 text-sm text-slate-400 transition-all hover:bg-red-500/10 hover:text-red-300"
        >
          <LogOut className="h-5 w-5" />
          Sign Out
        </button>
      </div>
    </>
  );

  return (
    <div className="relative min-h-screen">
      {/* Aurora background */}
      <div className="fixed inset-0 z-0 overflow-hidden">
        <div className="aurora-blob aurora-1" />
        <div className="aurora-blob aurora-2" />
        <div className="aurora-blob aurora-3" />
      </div>

      {/* Desktop sidebar */}
      <aside className="fixed left-0 top-0 z-30 hidden h-screen w-64 flex-col border-r border-indigo-400/10 bg-navy-900/80 p-4 backdrop-blur-xl lg:flex">
        <SidebarContent />
      </aside>

      {/* Mobile header */}
      <header className="fixed left-0 right-0 top-0 z-30 flex items-center justify-between border-b border-indigo-400/10 bg-navy-900/80 px-4 py-3 backdrop-blur-xl lg:hidden">
        <div className="flex items-center gap-2">
          <div className="rounded-lg bg-gradient-to-br from-indigo-500 to-violet-600 p-2">
            <Sparkles className="h-5 w-5 text-white" />
          </div>
          <span className="font-display text-lg font-bold gradient-text">RE:ME</span>
        </div>
        <button
          onClick={() => setMobileOpen(!mobileOpen)}
          className="rounded-lg p-2 text-slate-400 hover:bg-white/5 hover:text-white"
        >
          {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </header>

      {/* Mobile sidebar */}
      {mobileOpen && (
        <>
          <div
            className="fixed inset-0 z-40 bg-black/60 backdrop-blur-sm lg:hidden"
            onClick={() => setMobileOpen(false)}
          />
          <aside className="fixed left-0 top-0 z-50 h-full w-64 flex-col border-r border-indigo-400/10 bg-navy-900 p-4 lg:hidden flex">
            <SidebarContent />
          </aside>
        </>
      )}

      {/* Main content */}
      <main className="relative z-10 lg:ml-64 min-h-screen">
        <div className="px-4 pt-16 pb-8 sm:px-6 lg:px-10 lg:pt-8">
          {children}
        </div>
      </main>
    </div>
  );
}
