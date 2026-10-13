import { cn, type ClassValue } from '@/lib/cn';
import type { ButtonHTMLAttributes, ReactNode } from 'react';

export type ButtonVariant = 'primary' | 'secondary' | 'ghost' | 'danger';
export type ButtonSize = 'sm' | 'md' | 'lg';

export type ButtonStyleOptions = {
  readonly variant?: ButtonVariant;
  readonly size?: ButtonSize;
  readonly fullWidth?: boolean;
  readonly className?: ClassValue;
};

const base =
  'inline-flex items-center justify-center gap-2 rounded-control font-medium ' +
  'transition-colors duration-150 whitespace-nowrap ' +
  'disabled:pointer-events-none disabled:opacity-50';

const variants: Record<ButtonVariant, string> = {
  primary: 'bg-primary text-primary-contrast hover:bg-primary-hover',
  secondary: 'bg-surface text-text border border-border hover:bg-surface-muted',
  ghost: 'bg-transparent text-text hover:bg-surface-muted',
  danger: 'bg-danger text-text-inverted hover:opacity-90',
};

const sizes: Record<ButtonSize, string> = {
  sm: 'min-h-9 px-3 text-caption',
  md: 'min-h-11 px-4 text-button',
  lg: 'min-h-12 px-6 text-button',
};

/**
 * Shared button styling so every action looks the same
 * (docs/design/design-system.md:263-264). Exported separately so links can
 * present as buttons without nesting interactive elements.
 */
export const buttonStyles = ({
  variant = 'primary',
  size = 'md',
  fullWidth = false,
  className,
}: ButtonStyleOptions = {}): string =>
  cn(base, variants[variant], sizes[size], fullWidth && 'w-full', className);

export type ButtonProps = Omit<ButtonHTMLAttributes<HTMLButtonElement>, 'className'> &
  ButtonStyleOptions & {
    readonly loading?: boolean;
    readonly children?: ReactNode;
  };

export const Button = ({
  variant,
  size,
  fullWidth,
  className,
  loading = false,
  disabled,
  children,
  type = 'button',
  ...rest
}: ButtonProps) => (
  <button
    {...rest}
    type={type}
    className={buttonStyles({ variant, size, fullWidth, className })}
    disabled={disabled === true || loading}
    aria-busy={loading || undefined}
  >
    {loading ? (
      <span
        aria-hidden="true"
        className="size-4 animate-spin rounded-circle border-2 border-current border-t-transparent"
      />
    ) : null}
    {children}
  </button>
);
