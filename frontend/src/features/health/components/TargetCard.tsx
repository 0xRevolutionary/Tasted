import { Card } from '@/components/ui';
import type { NutritionTarget } from '@/types';
import { formatFriendlyDate, formatNumber } from '../utils';

export type TargetCardProps = {
  readonly target: NutritionTarget | null;
};

export const TargetCard = ({ target }: TargetCardProps) => {
  if (target === null) {
    return (
      <Card className="p-4">
        <h2 className="text-heading-xs font-semibold text-content-primary">Daily targets</h2>
        <p className="mt-1 text-m text-content-tertiary">
          Save your profile to calculate calorie and macro targets.
        </p>
      </Card>
    );
  }

  return (
    <Card className="flex flex-col gap-3 p-4">
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <h2 className="text-heading-xs font-semibold text-content-primary">Daily targets</h2>
        <span className="text-m text-content-tertiary">
          Effective {formatFriendlyDate(target.effectiveFrom)}
        </span>
      </div>

      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        <div>
          <p className="text-m text-content-tertiary">Calories</p>
          <p className="text-heading-s font-semibold text-content-primary">
            {formatNumber(target.caloriesKcal)} kcal
          </p>
        </div>
        <div>
          <p className="text-m text-content-tertiary">Protein</p>
          <p className="text-heading-s font-semibold text-content-primary">
            {formatNumber(target.proteinG, 1)} g
          </p>
        </div>
        <div>
          <p className="text-m text-content-tertiary">Carbs</p>
          <p className="text-heading-s font-semibold text-content-primary">
            {formatNumber(target.carbsG, 1)} g
          </p>
        </div>
        <div>
          <p className="text-m text-content-tertiary">Fat</p>
          <p className="text-heading-s font-semibold text-content-primary">
            {formatNumber(target.fatG, 1)} g
          </p>
        </div>
      </div>
    </Card>
  );
};
