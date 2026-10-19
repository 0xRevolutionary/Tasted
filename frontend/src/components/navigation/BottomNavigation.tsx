import { navItems } from '@/app/router/nav-items';
import { Icon } from '@/components/ui';
import { NavLink } from 'react-router-dom';

/**
 * Mobile navigation. Fixed to the bottom of the viewport with 44px minimum touch
 * targets (docs/design/design-system.md:69-75, 367-371).
 */
export const BottomNavigation = () => (
  <nav
    aria-label="Primary"
    className="fixed inset-x-0 bottom-0 z-40 border-t border-border-primary bg-surface-l0 tablet:hidden"
  >
    <ul className="grid grid-cols-5">
      {navItems.map(({ to, icon, label, end }) => (
        <li key={to}>
          <NavLink
            to={to}
            end={end}
            className={({ isActive }) =>
              [
                'flex min-h-14 flex-col items-center justify-center gap-1 px-1 text-[0.6875rem]',
                isActive ? 'text-content-brand' : 'text-content-tertiary',
              ].join(' ')
            }
          >
            <Icon icon={icon} size="md" />
            <span className="truncate">{label}</span>
          </NavLink>
        </li>
      ))}
    </ul>
  </nav>
);
