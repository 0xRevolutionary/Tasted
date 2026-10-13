import { cn, type ClassValue } from '@/lib/cn';
import { Button, type LucideIcon } from '@/components/ui';
import type { ReactNode } from 'react';

export type ErrorMessageProps = {
  readonly title?: string;
  readonly message: ReactNode;
  readonly onRetry?: (() => void) | undefined;
  readonly retryLabel?: string;
  readonly icon?: LucideIcon;
  readonly className?: ClassValue;
};

export const ErrorMessage = ({
  title = 'Something went wrong',
  message,
  onRetry,
  retryLabel = 'Try again',
  className,
}: ErrorMessageProps) => (
  <div
    role="alert"
    className={cn(
      'flex flex-col items-start gap-3 rounded-card border border-danger-100 bg-danger-100/40 p-4',
      className,
    )}
  >
    <div className="flex flex-col gap-1">
      <h3 className="text-h3 text-text">{title}</h3>
      <p className="text-body text-text-muted">{message}</p>
    </div>

    {onRetry !== undefined ? (
      <Button variant="secondary" size="sm" onClick={onRetry}>
        {retryLabel}
      </Button>
    ) : null}
  </div>
);
