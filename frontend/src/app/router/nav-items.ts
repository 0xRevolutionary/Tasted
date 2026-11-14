import { paths } from '@/app/router/paths';
import type { NavigationItemProps } from '@/components/navigation/NavigationItem';
import { MessageSquare, Home, PlusSquare, Search, User, UtensilsCrossed } from 'lucide-react';

/**
 * Primary navigation, per docs/design/design-system.md:95-109.
 */
export const navItems: readonly NavigationItemProps[] = [
  { to: paths.homeAuthed, icon: Home, label: 'Home', end: true },
  { to: paths.search, icon: Search, label: 'Search' },
  { to: paths.create, icon: PlusSquare, label: 'Create' },
  { to: paths.restaurants, icon: UtensilsCrossed, label: 'Restaurants' },
  { to: paths.messages, icon: MessageSquare, label: 'Messages' },
  { to: paths.profile, icon: User, label: 'Profile' },
];
