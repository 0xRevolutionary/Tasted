import { paths } from '@/app/router/paths';
import type { NavigationItemProps } from '@/components/navigation/NavigationItem';
import { Bell, Compass, MessageSquare, PlusSquare, Search, User } from 'lucide-react';

/**
 * Primary navigation, per docs/design/design-system.md:95-109.
 */
export const navItems: readonly NavigationItemProps[] = [
  { to: paths.discover, icon: Compass, label: 'Discover', end: true },
  { to: paths.search, icon: Search, label: 'Search' },
  { to: paths.create, icon: PlusSquare, label: 'Create' },
  { to: paths.notifications, icon: Bell, label: 'Notifications' },
  { to: paths.messages, icon: MessageSquare, label: 'Messages' },
  { to: paths.profile, icon: User, label: 'Profile' },
];
