import { ButtonLink, Card } from '@/components/ui';
import type { WeightGoal } from '@/types';
import { paths } from '@/app/router/paths';
import { formatNumber } from '../utils';

export type GoalProgressCardProps = {
  readonly goal: WeightGoal | null;
  readonly latestWeightKg: number | null;
  readonly weeklyChangeKg?: number | null;
};

export const GoalProgressCard = ({
  goal,
  latestWeightKg,
  weeklyChangeKg,
}: GoalProgressCardProps) => {
  if (goal === null) {
    return (
      <Card className="flex flex-col gap-2 p-4">
        <h2 className="text-heading-xs font-semibold text-content-primary">Weight goal</h2>
        <p className="text-m text-content-tertiary">Set a target weight to track your progress.</p>
        <ButtonLink to={paths.healthSettings} variant="secondary" size="sm" className="self-start">
          Set a goal
        </ButtonLink>
      </Card>
    );
  }

  const progress = goal.progressPercent ?? 0;

  return (
    <Card className="flex flex-col gap-3 p-4">
      <div className="flex items-baseline justify-between gap-2">
        <h2 className="text-heading-xs font-semibold text-content-primary">Weight goal</h2>
        <span className="text-m font-semibold text-content-brand">
          {formatNumber(progress, 0)}%
        </span>
      </div>

      <div
        role="progressbar"
        aria-label={`Weight goal progress: ${formatNumber(progress, 0)} percent`}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={Math.round(progress)}
        className="h-2.5 w-full overflow-hidden rounded-pill bg-bg-hover"
      >
        <div
          className="h-full rounded-pill bg-bg-positive"
          style={{ width: `${Math.min(100, Math.max(0, progress))}%` }}
        />
      </div>

      <div className="grid grid-cols-3 gap-2 text-center">
        <div>
          <p className="text-m text-content-tertiary">Start</p>
          <p className="text-l font-semibold text-content-primary">
            {formatNumber(goal.startWeightKg, 1)} kg
          </p>
        </div>
        <div>
          <p className="text-m text-content-tertiary">Current</p>
          <p className="text-l font-semibold text-content-primary">
            {latestWeightKg !== null ? `${formatNumber(latestWeightKg, 1)} kg` : '—'}
          </p>
        </div>
        <div>
          <p className="text-m text-content-tertiary">Target</p>
          <p className="text-l font-semibold text-content-primary">
            {formatNumber(goal.targetWeightKg, 1)} kg
          </p>
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="text-m text-content-tertiary">
          {weeklyChangeKg !== null && weeklyChangeKg !== undefined
            ? `${weeklyChangeKg > 0 ? '+' : ''}${formatNumber(weeklyChangeKg, 2)} kg this week`
            : 'Add weigh-ins to see your weekly change.'}
        </p>
        <ButtonLink to={paths.healthProgress} variant="ghost" size="sm">
          View progress
        </ButtonLink>
      </div>
    </Card>
  );
};
