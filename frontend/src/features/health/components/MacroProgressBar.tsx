import { cn } from '@/lib/cn';
import { formatNumber } from '../utils';

export type MacroProgressBarProps = {
  readonly label: string;
  readonly value: number;
  readonly target: number;
  readonly unit: string;
  readonly className?: string;
};

export const MacroProgressBar = ({
  label,
  value,
  target,
  unit,
  className,
}: MacroProgressBarProps) => {
  const percent = target > 0 ? Math.min(100, Math.max(0, (value / target) * 100)) : 0;
  const over = target > 0 && value > target;

  return (
    <div className={cn('flex flex-col gap-1.5', className)}>
      <div className="flex items-baseline justify-between gap-2 text-m">
        <span className="font-semibold text-content-primary">{label}</span>
        <span className={over ? 'text-content-negative' : 'text-content-tertiary'}>
          {formatNumber(value, 1)} / {formatNumber(target, 1)} {unit}
        </span>
      </div>
      <div
        role="progressbar"
        aria-label={`${label}: ${formatNumber(value, 1)} of ${formatNumber(target, 1)} ${unit}`}
        aria-valuemin={0}
        aria-valuemax={Math.round(target)}
        aria-valuenow={Math.round(value)}
        className="h-2.5 w-full overflow-hidden rounded-pill bg-bg-hover"
      >
        <div
          className={cn('h-full rounded-pill', over ? 'bg-bg-negative' : 'bg-bg-brand')}
          style={{ width: `${percent}%` }}
        />
      </div>
    </div>
  );
};
