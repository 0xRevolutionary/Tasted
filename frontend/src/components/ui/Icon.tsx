import type { LucideIcon, LucideProps } from 'lucide-react';

export type IconSize = 'sm' | 'md' | 'lg';

export type IconComponentProps = LucideProps & {
  readonly icon: LucideIcon;
  /**
   * Accessible name. When omitted, the icon is treated as decorative and hidden
   * from assistive technology, which is the default for icons sitting next to a
   * text label.
   */
  readonly label?: string;
  readonly size?: IconSize;
};

const sizes: Record<IconSize, number> = {
  sm: 16,
  md: 20,
  lg: 24,
};

/**
 * Thin wrapper around lucide-react.
 *
 * docs/design/design-system.md:289 mandates a single icon library, so the set
 * stays swappable at this seam; the consumer imports the icon from lucide-react.
 */
export const Icon = ({ icon: IconComponent, label, size = 'md', ...rest }: IconComponentProps) => (
  <IconComponent
    {...rest}
    aria-hidden={label === undefined}
    aria-label={label}
    role={label === undefined ? undefined : 'img'}
    size={sizes[size]}
  >
    {label !== undefined ? <title>{label}</title> : null}
  </IconComponent>
);

export type { LucideIcon } from 'lucide-react';
export {
  Search,
  Bell,
  PlusSquare,
  User,
  MessageSquare,
  Home,
  Settings,
  Menu,
  LogIn,
} from 'lucide-react';
