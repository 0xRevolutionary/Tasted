import { cn, type ClassValue } from '@/lib/cn';
import { type ReactNode } from 'react';

export type SkeletonProps = {
  readonly className?: ClassValue;
  readonly rounded?: 'sm' | 'md' | 'pill' | 'circle';
};

const roundedMap: Record<NonNullable<SkeletonProps['rounded']>, string> = {
  sm: 'rounded-sm',
  md: 'rounded-control',
  pill: 'rounded-pill',
  circle: 'rounded-circle',
};

export const Skeleton = ({ className, rounded = 'md' }: SkeletonProps) => (
  <div
    aria-hidden="true"
    role="presentation"
    className={cn('animate-pulse bg-neutral-200', roundedMap[rounded], className)}
  />
);

export type SkeletonTextProps = {
  readonly lines?: number;
  readonly className?: ClassValue;
  readonly gap?: string;
};

export const SkeletonText = ({ lines = 2, className, gap = 'space-y-2' }: SkeletonTextProps) => (
  <div className={cn(gap, className)} aria-hidden="true">
    {Array.from({ length: lines }).map((_, index) => (
      <Skeleton key={index} className={cn('h-3', index === lines - 1 && 'w-5/6')} rounded="pill" />
    ))}
  </div>
);

export type SkeletonBlockProps = {
  readonly children?: ReactNode;
  readonly className?: ClassValue;
};

export const SkeletonBlock = ({ children, className }: SkeletonBlockProps) => (
  <div className={cn('flex flex-col gap-3 p-4', className)}>{children}</div>
);
