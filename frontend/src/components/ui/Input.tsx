import { cn, type ClassValue } from '@/lib/cn';
import { useId, type InputHTMLAttributes, type ReactNode } from 'react';

export type InputProps = Omit<InputHTMLAttributes<HTMLInputElement>, 'className' | 'size'> & {
  readonly className?: ClassValue;
  readonly label?: ReactNode;
  readonly hint?: ReactNode;
  readonly error?: ReactNode;
};

export const Input = ({ className, label, hint, error, id, ...rest }: InputProps) => {
  const generatedId = useId();
  const inputId = id ?? generatedId;
  const describedById = `${inputId}-description`;

  const description = error ?? hint;

  return (
    <div className="flex flex-col gap-1">
      {label !== undefined ? (
        <label htmlFor={inputId} className="text-caption font-medium text-content-primary">
          {label}
        </label>
      ) : null}

      <input
        {...rest}
        id={inputId}
        aria-invalid={error !== undefined || undefined}
        aria-describedby={description !== undefined ? describedById : undefined}
        className={cn(
          'min-h-11 w-full rounded-control border bg-surface-l0 px-3 text-body text-content-primary',
          'placeholder:text-content-disabled',
          'focus-visible:outline-2 focus-visible:outline-offset-0 focus-visible:outline-border-focus',
          error !== undefined
            ? 'border-border-negative'
            : 'border-border-primary hover:border-border-secondary',
          'disabled:cursor-not-allowed disabled:bg-bg-hover disabled:text-content-disabled',
          className,
        )}
      />

      {description !== undefined ? (
        <p
          id={describedById}
          className={cn(
            'text-caption',
            error !== undefined ? 'text-content-negative' : 'text-content-tertiary',
          )}
        >
          {description}
        </p>
      ) : null}
    </div>
  );
};
