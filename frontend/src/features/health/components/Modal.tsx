import { X } from 'lucide-react';
import { useEffect, useId, type ReactNode } from 'react';

import { cn, type ClassValue } from '@/lib/cn';

export type ModalProps = {
  readonly title: string;
  readonly children: ReactNode;
  readonly onClose: () => void;
  readonly className?: ClassValue;
};

export const Modal = ({ title, children, onClose, className }: ModalProps) => {
  const titleId = useId();

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [onClose]);

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-black/40 p-3 sm:items-center"
      onClick={onClose}
      role="presentation"
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        className={cn(
          'max-h-[90dvh] w-full max-w-lg overflow-y-auto rounded-m bg-white shadow-l2',
          className,
        )}
        onClick={(event) => event.stopPropagation()}
      >
        <div className="flex items-center justify-between gap-3 border-b border-border-primary px-4 py-3">
          <h2 id={titleId} className="text-heading-s font-semibold text-content-primary">
            {title}
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close dialog"
            className="flex size-10 shrink-0 cursor-pointer items-center justify-center rounded-circle text-content-tertiary transition-colors hover:bg-bg-hover hover:text-content-primary"
          >
            <X size={20} aria-hidden="true" />
          </button>
        </div>

        <div className="p-4">{children}</div>
      </div>
    </div>
  );
};
