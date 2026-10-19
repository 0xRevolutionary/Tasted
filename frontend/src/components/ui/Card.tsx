import { cn, type ClassValue } from '@/lib/cn';
import type { HTMLAttributes, ReactNode } from 'react';

export type CardProps = HTMLAttributes<HTMLDivElement> & {
  readonly className?: ClassValue;
};

export const Card = ({ className, ...rest }: CardProps) => (
  <div
    {...rest}
    className={cn('rounded-card border border-border-primary bg-surface-l0 shadow-sm', className)}
  />
);

export type CardSectionProps = HTMLAttributes<HTMLDivElement> & {
  readonly className?: ClassValue;
};

export const CardHeader = ({ className, ...rest }: CardSectionProps) => (
  <div {...rest} className={cn('flex flex-col gap-1 p-4', className)} />
);

export const CardTitle = ({ className, ...rest }: CardSectionProps) => (
  <h3 {...rest} className={cn('text-h3 text-content-primary', className)} />
);

export const CardDescription = ({ className, ...rest }: CardSectionProps) => (
  <p {...rest} className={cn('text-caption text-content-tertiary', className)} />
);

export const CardBody = ({ className, ...rest }: CardSectionProps) => (
  <div {...rest} className={cn('p-4 pt-0', className)} />
);

export const CardFooter = ({ className, ...rest }: CardSectionProps) => (
  <div {...rest} className={cn('flex items-center gap-2 p-4 pt-0', className)} />
);

export type CardEmptyProps = {
  readonly children: ReactNode;
  readonly className?: ClassValue;
};

/** Placeholder body used while a collection has nothing to show. */
export const CardEmpty = ({ children, className }: CardEmptyProps) => (
  <div className={cn('p-8 text-center text-content-tertiary', className)}>{children}</div>
);
