import { Card } from '@/components/ui';
import type { NutritionTarget, NutritionTotals } from '@/types';
import { cn } from '@/lib/cn';
import { formatNumber } from '../utils';
import { MacroProgressBar } from './MacroProgressBar';

export type DailySummaryCardProps = {
  readonly target: NutritionTarget | null;
  readonly totals: NutritionTotals;
  readonly remaining: NutritionTotals;
};

export const DailySummaryCard = ({ target, totals, remaining }: DailySummaryCardProps) => {
  if (target === null) {
    return (
      <Card className="p-4">
        <p className="text-l text-content-tertiary">
          Add a health profile to get daily calorie and macro targets.
        </p>
      </Card>
    );
  }

  const caloriePercent = Math.min(
    100,
    Math.max(0, (totals.caloriesKcal / target.caloriesKcal) * 100),
  );
  const overCalories = remaining.caloriesKcal < 0;

  return (
    <Card className="flex flex-col gap-5 p-4 tablet:p-5">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="text-m font-semibold text-content-tertiary">Daily calories</p>
          <p className="text-heading-xl font-semibold text-content-primary">
            {formatNumber(totals.caloriesKcal)}
            <span className="text-heading-s font-normal text-content-tertiary">
              {' '}
              / {formatNumber(target.caloriesKcal)} kcal
            </span>
          </p>
        </div>
        <p
          className={cn(
            'rounded-pill px-3 py-1 text-m font-semibold',
            overCalories
              ? 'bg-bg-negative-subtle text-content-negative'
              : 'bg-bg-positive-subtle text-content-positive',
          )}
        >
          {overCalories
            ? `${formatNumber(Math.abs(remaining.caloriesKcal))} kcal over`
            : `${formatNumber(remaining.caloriesKcal)} kcal left`}
        </p>
      </div>

      <div
        role="progressbar"
        aria-label={`Calories: ${formatNumber(totals.caloriesKcal)} of ${formatNumber(target.caloriesKcal)}`}
        aria-valuemin={0}
        aria-valuemax={target.caloriesKcal}
        aria-valuenow={Math.round(totals.caloriesKcal)}
        className="h-3 w-full overflow-hidden rounded-pill bg-bg-hover"
      >
        <div
          className={cn('h-full rounded-pill', overCalories ? 'bg-bg-negative' : 'bg-bg-brand')}
          style={{ width: `${caloriePercent}%` }}
        />
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        <MacroProgressBar
          label="Protein"
          value={totals.proteinG}
          target={target.proteinG}
          unit="g"
        />
        <MacroProgressBar label="Carbs" value={totals.carbsG} target={target.carbsG} unit="g" />
        <MacroProgressBar label="Fat" value={totals.fatG} target={target.fatG} unit="g" />
      </div>
    </Card>
  );
};
