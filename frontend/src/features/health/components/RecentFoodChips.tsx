import type { RecentFood } from '@/types';
import { formatNumber } from '../utils';

export type RecentFoodChipsProps = {
  readonly foods: readonly RecentFood[];
  readonly onSelect: (food: RecentFood) => void;
};

export const RecentFoodChips = ({ foods, onSelect }: RecentFoodChipsProps) => {
  if (foods.length === 0) {
    return null;
  }

  return (
    <section className="flex flex-col gap-2">
      <h2 className="text-m font-semibold text-content-primary">Recent foods</h2>
      <div className="flex flex-wrap gap-2">
        {foods.map((food, index) => (
          <button
            key={`${food.name}-${food.meal}-${index}`}
            type="button"
            onClick={() => onSelect(food)}
            className="cursor-pointer rounded-pill border border-border-primary bg-white px-3 py-1.5 text-m text-content-primary transition-colors hover:bg-bg-hover"
          >
            {food.name}
            <span className="text-content-tertiary"> · {formatNumber(food.caloriesKcal)} kcal</span>
          </button>
        ))}
      </div>
    </section>
  );
};
