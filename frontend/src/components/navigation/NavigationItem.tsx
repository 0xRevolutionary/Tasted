import { Icon, type LucideIcon } from '@/components/ui';
import { cn } from '@/lib/cn';
import { NavLink } from 'react-router-dom';

export type NavigationItemProps = {
  readonly to: string;
  readonly icon: LucideIcon;
  readonly label: string;
  readonly end?: boolean;
  /** Keep the item in the desktop sidebar without crowding mobile navigation. */
  readonly desktopOnly?: boolean;
  readonly className?: string;
};

export const NavigationItem = ({ to, icon, label, end, className }: NavigationItemProps) => (
  <NavLink
    to={to}
    end={end}
    className={({ isActive }) =>
      cn(
        'flex min-h-11 items-center gap-3 rounded-s px-3 text-l transition-colors',
        isActive
          ? 'bg-bg-selected font-semibold text-content-brand'
          : 'text-content-tertiary hover:bg-bg-hover hover:text-content-primary',
        className,
      )
    }
  >
    <Icon icon={icon} size="md" />
    <span>{label}</span>
  </NavLink>
);
