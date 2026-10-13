import { Bell, Compass, MessageSquare, PlusSquare, Search } from 'lucide-react';
import { paths } from '@/app/router/paths';
import type { NavigationItemProps } from '@/components/navigation/NavigationItem';

/**
 * Primary navigation, per docs/design/design-system.md:95-109.
 *
 * Profile and Orders are listed there but omitted: no route exists for them yet
 * and the current user is unknown until the authentication flow is built.
 */
export const navItems: readonly NavigationItemProps[] = [
  { to: paths.discover, icon: Compass, label: 'Discover', end: true },
  { to: paths.search, icon: Search, label: 'Search' },
  { to: paths.create, icon: PlusSquare, label: 'Create' },
  { to: paths.notifications, icon: Bell, label: 'Notifications' },
  { to: paths.messages, icon: MessageSquare, label: 'Messages' },
];
