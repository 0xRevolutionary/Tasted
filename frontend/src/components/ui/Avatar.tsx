import { cn, type ClassValue } from '@/lib/cn';
import { useState } from 'react';

export type AvatarSize = 'xs' | 'sm' | 'md' | 'lg' | 'xl';

export type AvatarProps = {
  readonly src?: string;
  /** Falls back to initials derived from this name when there is no image. */
  readonly name?: string;
  readonly alt?: string;
  readonly size?: AvatarSize;
  readonly className?: ClassValue;
};

const sizeMap: Record<AvatarSize, string> = {
  xs: 'size-6 text-[0.625rem]',
  sm: 'size-8 text-xs',
  md: 'size-10 text-caption',
  lg: 'size-14 text-body',
  xl: 'size-20 text-h3',
};

const initialsOf = (name: string): string =>
  name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part.charAt(0).toUpperCase())
    .join('');

export const Avatar = ({ src, name, alt, size = 'md', className }: AvatarProps) => {
  const [hasFailed, setHasFailed] = useState(false);
  const showImage = src !== undefined && !hasFailed;

  return (
    <span
      className={cn(
        'inline-flex shrink-0 items-center justify-center overflow-hidden rounded-circle',
        'bg-bg-selected font-medium text-content-brand',
        sizeMap[size],
        className,
      )}
    >
      {showImage ? (
        <img
          src={src}
          alt={alt ?? name ?? ''}
          loading="lazy"
          decoding="async"
          className="size-full object-cover"
          onError={() => {
            setHasFailed(true);
          }}
        />
      ) : (
        <span aria-hidden={alt === undefined && name === undefined}>
          {name !== undefined ? initialsOf(name) : null}
        </span>
      )}
    </span>
  );
};
