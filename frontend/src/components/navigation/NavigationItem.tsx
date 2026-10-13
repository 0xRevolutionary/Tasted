import { Icon, type LucideIcon } from '@/components/ui';
import { cn } from '@/lib/cn';
import { NavLink } from 'react-router-dom';

export type NavigationItemProps = {
  readonly to: string;
  readonly icon: LucideIcon;
  readonly label: string;
  readonly end?: boolean;
  readonly className?: string;
};

export const NavigationItem = ({ to, icon, label, end, className }: NavigationItemProps) => (
  <NavLink
    to={to}
    end={end}
    className={({ isActive }) =>
      cn(
        'flex min-h-11 items-center gap-3 rounded-control px-3 text-button transition-colors',
        isActive
          ? 'bg-primary-soft font-semibold text-primary'
          : 'text-text-muted hover:bg-surface-muted hover:text-text',
        className,
      )
    }
  >
    <Icon icon={icon} size="md" />
    <span>{label}</span>
  </NavLink>
);
