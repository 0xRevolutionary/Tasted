import { paths } from '@/app/router/paths';
import { Button, ButtonLink, Skeleton } from '@/components/ui';
import { ErrorMessage } from '@/components/feedback';
import {
  GoalProgressCard,
  WeeklySummaryCard,
  WeighInDialog,
  WeightEntryList,
  useDeleteWeight,
  useProgress,
  useRecalculateTargets,
} from '@/features/health';
import type { WeightEntry } from '@/types';
import { ArrowLeft, Plus } from 'lucide-react';
import { useState } from 'react';

const RANGES = [
  { value: '30d', label: '30 days' },
  { value: '90d', label: '90 days' },
  { value: 'all', label: 'All time' },
] as const;

export const HealthProgressPage = () => {
  const [range, setRange] = useState<string>('30d');
  const [weighInOpen, setWeighInOpen] = useState(false);
  const deleteWeight = useDeleteWeight();
  const recalculateTargets = useRecalculateTargets();
  const { data, error, isPending, isError, refetch } = useProgress(range);

  const handleDelete = (entry: WeightEntry) => {
    if (
      window.confirm(`Delete the weigh-in from ${new Date(entry.measuredAt).toLocaleDateString()}?`)
    ) {
      deleteWeight.mutate(entry.id);
    }
  };

  if (isPending) {
    return (
      <div className="mx-auto flex w-full max-w-[56rem] flex-col gap-4" aria-busy="true">
        <Skeleton className="h-10 w-48" rounded="pill" />
        <Skeleton className="h-40 w-full" />
        <Skeleton className="h-24 w-full" />
        <Skeleton className="h-56 w-full" />
      </div>
    );
  }

  if (isError && data === undefined) {
    return (
      <div className="mx-auto w-full max-w-[56rem]">
        <ErrorMessage
          message={error?.message ?? "We couldn't load your progress."}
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

  return (
    <div className="mx-auto flex w-full max-w-[56rem] flex-col gap-5 pb-8">
      <div>
        <ButtonLink to={paths.health} variant="ghost" size="sm">
          <ArrowLeft size={16} aria-hidden="true" />
          Back to health
        </ButtonLink>
      </div>

      <header className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-heading-m font-semibold text-content-primary">Progress</h1>
          <p className="text-m text-content-tertiary">
            Track weigh-ins and see simple weekly averages.
          </p>
        </div>
        <Button size="sm" onClick={() => setWeighInOpen(true)}>
          <Plus size={16} aria-hidden="true" />
          Add weigh-in
        </Button>
      </header>

      <div className="flex flex-wrap gap-2">
        {RANGES.map((option) => (
          <Button
            key={option.value}
            size="sm"
            variant={range === option.value ? 'primary' : 'secondary'}
            aria-pressed={range === option.value}
            onClick={() => setRange(option.value)}
          >
            {option.label}
          </Button>
        ))}
      </div>

      <GoalProgressCard
        goal={data.goal}
        latestWeightKg={data.latestWeightKg}
        weeklyChangeKg={data.weeklyChangeKg}
      />

      <WeeklySummaryCard averages={data.weeklyAverages} />

      <section className="flex flex-col gap-2 rounded-m border border-border-primary bg-white p-4 shadow-l1">
        <h2 className="text-heading-xs font-semibold text-content-primary">Daily targets</h2>
        <p className="text-m text-content-tertiary">
          Recalculate your calorie and macro targets using your latest weigh-in.
        </p>
        {recalculateTargets.error !== null ? (
          <p role="alert" className="text-m text-content-negative">
            {recalculateTargets.error.message}
          </p>
        ) : null}
        {recalculateTargets.isSuccess ? (
          <p role="status" className="text-m text-content-positive">
            Targets updated from your latest weight.
          </p>
        ) : null}
        <Button
          variant="secondary"
          size="sm"
          className="self-start"
          loading={recalculateTargets.isPending}
          onClick={() => recalculateTargets.mutate()}
        >
          Recalculate targets
        </Button>
      </section>

      <section className="flex flex-col gap-2">
        <h2 className="text-heading-xs font-semibold text-content-primary">Weigh-ins</h2>
        <WeightEntryList entries={data.weights} onDelete={handleDelete} />
      </section>

      {deleteWeight.error !== null ? (
        <p role="alert" className="text-m text-content-negative">
          {deleteWeight.error.message}
        </p>
      ) : null}

      {weighInOpen ? <WeighInDialog onClose={() => setWeighInOpen(false)} /> : null}
    </div>
  );
};
