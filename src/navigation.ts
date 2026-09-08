import {
  LayoutDashboard,
  PlusCircle,
  Vault,
  Clock,
  Sparkles,
  User,
} from 'lucide-react';

export type Page =
  | 'dashboard'
  | 'create'
  | 'vault'
  | 'capsule'
  | 'reflections'
  | 'timeline'
  | 'profile';

export interface NavItem {
  id: Page;
  label: string;
  icon: typeof LayoutDashboard;
}

export const NAV_ITEMS: NavItem[] = [
  { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { id: 'create', label: 'Create Capsule', icon: PlusCircle },
  { id: 'vault', label: 'My Vault', icon: Vault },
  { id: 'timeline', label: 'Timeline', icon: Clock },
  { id: 'reflections', label: 'Reflections', icon: Sparkles },
  { id: 'profile', label: 'Profile', icon: User },
];
