import { paths } from '@/app/router/paths';
import { ButtonLink, Skeleton } from '@/components/ui';
import { EmptyState, ErrorMessage } from '@/components/feedback';
import {
  AddFoodDialog,
  DailySummaryCard,
  GoalProgressCard,
  MealSection,
  RecentFoodChips,
  mealOrder,
  todayIso,
  useDashboard,
  useDeleteFoodEntry,
} from '@/features/health';
import type { FoodLogEntry, FoodLogInput, HealthMeal, RecentFood } from '@/types';
import { HeartPulse } from 'lucide-react';
import { useState } from 'react';

type DialogState =
  | {
      readonly mode: 'add';
      readonly meal: HealthMeal;
      readonly initialValues?: Partial<FoodLogInput>;
    }
  | {
      readonly mode: 'edit';
      readonly entry: FoodLogEntry;
    };

export const HealthDashboardPage = () => {
  const [date, setDate] = useState(todayIso());
  const [dialog, setDialog] = useState<DialogState | null>(null);
  const deleteEntry = useDeleteFoodEntry();
  const { data, error, isPending, isError, refetch } = useDashboard(date);

  const openAdd = (meal: HealthMeal, initialValues?: Partial<FoodLogInput>) => {
    setDialog({ mode: 'add', meal, initialValues });
  };

  const handleRecentFood = (food: RecentFood) => {
    openAdd(food.meal, {
      meal: food.meal,
      name: food.name,
      caloriesKcal: food.caloriesKcal,
      proteinG: food.proteinG,
      carbsG: food.carbsG,
      fatG: food.fatG,
    });
  };

  const handleDelete = (entry: FoodLogEntry) => {
    if (window.confirm(`Delete "${entry.name}"?`)) {
      deleteEntry.mutate(entry.id);
    }
  };

  if (isPending) {
    return (
      <div className="mx-auto flex w-full max-w-[56rem] flex-col gap-4" aria-busy="true">
        <Skeleton className="h-10 w-48" rounded="pill" />
        <Skeleton className="h-40 w-full" />
        <Skeleton className="h-32 w-full" />
        <Skeleton className="h-24 w-full" />
      </div>
    );
  }

  if (isError && data === undefined) {
    return (
      <div className="mx-auto w-full max-w-[56rem]">
        <ErrorMessage
          message={error?.message ?? "We couldn't load your health dashboard."}
          onRetry={() => {
            void refetch();
          }}
        />
      </div>
    );
  }

  if (data === undefined) {
    return null;
  }

  if (data.profile === null) {
    return (
      <div className="mx-auto w-full max-w-[56rem]">
        <EmptyState
          icon={HeartPulse}
          title="Set up your health profile"
          description="Add a few details to get a daily calorie and macro target, then start logging your food."
          action={<ButtonLink to={paths.healthSettings}>Set up health profile</ButtonLink>}
        />
      </div>
    );
  }

  return (
    <div className="mx-auto flex w-full max-w-[56rem] flex-col gap-5 pb-8">
      <header className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-heading-m font-semibold text-content-primary">Health</h1>
          <p className="text-m text-content-tertiary">Your daily nutrition at a glance.</p>
        </div>

        <div className="flex flex-wrap items-end gap-2">
          <label className="flex flex-col gap-1 text-m font-semibold text-content-primary">
            Date
            <input
              type="date"
              value={date}
              max={todayIso()}
              onChange={(event) => setDate(event.target.value || todayIso())}
              className="min-h-10 rounded-s border border-border-primary bg-white px-2 text-m text-content-primary focus-visible:outline-2 focus-visible:outline-offset-0 focus-visible:outline-border-focus"
            />
          </label>
          <ButtonLink to={paths.healthSettings} variant="secondary" size="sm">
            Settings
          </ButtonLink>
        </div>
      </header>

      <DailySummaryCard target={data.target} totals={data.totals} remaining={data.remaining} />

      <GoalProgressCard goal={data.goal} latestWeightKg={data.weightSummary.latestWeightKg} />

      <RecentFoodChips foods={data.recentFoods} onSelect={handleRecentFood} />

      <div className="flex flex-col gap-3">
        {mealOrder.map((meal) => (
          <MealSection
            key={meal}
            meal={meal}
            entries={data.entries.filter((entry) => entry.meal === meal)}
            onAdd={openAdd}
            onEdit={(entry) => setDialog({ mode: 'edit', entry })}
            onDelete={handleDelete}
          />
        ))}
      </div>

      {deleteEntry.error !== null ? (
        <p role="alert" className="text-m text-content-negative">
          {deleteEntry.error.message}
        </p>
      ) : null}

      <p className="text-m text-content-tertiary">
        Nutrition values are entered manually and are for general wellness guidance, not medical
        advice.
      </p>

      {dialog?.mode === 'add' ? (
        <AddFoodDialog
          date={date}
          initialMeal={dialog.meal}
          {...(dialog.initialValues ? { initialValues: dialog.initialValues } : {})}
          onClose={() => setDialog(null)}
        />
      ) : null}

      {dialog?.mode === 'edit' ? (
        <AddFoodDialog
          date={date}
          initialMeal={dialog.entry.meal}
          entry={dialog.entry}
          onClose={() => setDialog(null)}
        />
      ) : null}
    </div>
  );
};
