import { navItems } from '@/app/router/nav-items';
import { NavigationItem } from '@/components/navigation/NavigationItem';

/**
 * Desktop / tablet navigation. Hidden below the tablet breakpoint, where
 * BottomNavigation takes over (docs/design/design-system.md:67-93).
 */
export const SidebarNav = () => (
  <nav aria-label="Primary" className="flex flex-col gap-1 p-3">
    {navItems.map((item) => (
      <NavigationItem key={item.to} {...item} />
    ))}
  </nav>
);
