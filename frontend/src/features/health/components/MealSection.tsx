import { Button } from '@/components/ui';
import type { FoodLogEntry, HealthMeal } from '@/types';
import { Pencil, Plus, Trash2 } from 'lucide-react';
import { formatNumber, mealLabels } from '../utils';

export type MealSectionProps = {
  readonly meal: HealthMeal;
  readonly entries: readonly FoodLogEntry[];
  readonly onAdd: (meal: HealthMeal) => void;
  readonly onEdit: (entry: FoodLogEntry) => void;
  readonly onDelete: (entry: FoodLogEntry) => void;
};

export const MealSection = ({ meal, entries, onAdd, onEdit, onDelete }: MealSectionProps) => {
  const calories = entries.reduce((total, entry) => total + entry.caloriesKcal, 0);

  return (
    <section className="flex flex-col gap-2 rounded-m border border-border-primary bg-white p-4 shadow-l1">
      <header className="flex items-center justify-between gap-3">
        <div className="flex items-baseline gap-2">
          <h2 className="text-heading-xs font-semibold text-content-primary">{mealLabels[meal]}</h2>
          {entries.length > 0 ? (
            <span className="text-m text-content-tertiary">{formatNumber(calories)} kcal</span>
          ) : null}
        </div>
        <Button variant="ghost" size="sm" onClick={() => onAdd(meal)}>
          <Plus size={16} aria-hidden="true" />
          Add
        </Button>
      </header>

      {entries.length === 0 ? (
        <p className="text-m text-content-tertiary">Nothing logged for this meal.</p>
      ) : (
        <ul className="flex flex-col divide-y divide-border-primary">
          {entries.map((entry) => (
            <li key={entry.id} className="flex items-start justify-between gap-3 py-2">
              <div className="min-w-0">
                <p className="truncate text-l font-semibold text-content-primary">{entry.name}</p>
                <p className="text-m text-content-tertiary">
                  {formatNumber(entry.caloriesKcal)} kcal · P {formatNumber(entry.proteinG, 1)}g · C{' '}
                  {formatNumber(entry.carbsG, 1)}g · F {formatNumber(entry.fatG, 1)}g
                </p>
                {entry.notes.trim().length > 0 ? (
                  <p className="mt-0.5 text-m text-content-tertiary">{entry.notes}</p>
                ) : null}
              </div>

              <div className="flex shrink-0 items-center">
                <button
                  type="button"
                  onClick={() => onEdit(entry)}
                  aria-label={`Edit ${entry.name}`}
                  className="flex size-9 cursor-pointer items-center justify-center rounded-circle text-content-tertiary transition-colors hover:bg-bg-hover hover:text-content-primary"
                >
                  <Pencil size={16} aria-hidden="true" />
                </button>
                <button
                  type="button"
                  onClick={() => onDelete(entry)}
                  aria-label={`Delete ${entry.name}`}
                  className="flex size-9 cursor-pointer items-center justify-center rounded-circle text-content-tertiary transition-colors hover:bg-bg-negative-subtle hover:text-content-negative"
                >
                  <Trash2 size={16} aria-hidden="true" />
                </button>
              </div>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
};
