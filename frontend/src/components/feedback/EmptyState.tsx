import { cn, type ClassValue } from '@/lib/cn';
import { Icon, type LucideIcon } from '@/components/ui';
import type { ReactNode } from 'react';

export type EmptyStateProps = {
  readonly title: string;
  readonly description?: ReactNode;
  readonly icon?: LucideIcon;
  readonly action?: ReactNode;
  readonly className?: ClassValue;
};

export const EmptyState = ({ title, description, icon, action, className }: EmptyStateProps) => (
  <div className={cn('flex flex-col items-center gap-3 p-8 text-center', className)}>
    {icon !== undefined ? (
      <span className="flex size-12 items-center justify-center rounded-circle bg-bg-hover text-content-tertiary">
        <Icon icon={icon} size="lg" />
      </span>
    ) : null}

    <div className="flex flex-col gap-1">
      <h3 className="text-heading-s text-content-primary">{title}</h3>
      {description !== undefined ? (
        <p className="max-w-prose text-l text-content-tertiary">{description}</p>
      ) : null}
    </div>

    {action}
  </div>
);
