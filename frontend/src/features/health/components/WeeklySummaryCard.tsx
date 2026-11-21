import { Card } from '@/components/ui';
import type { WeeklyAverages } from '@/types';
import { formatNumber } from '../utils';

export type WeeklySummaryCardProps = {
  readonly averages: WeeklyAverages;
};

export const WeeklySummaryCard = ({ averages }: WeeklySummaryCardProps) => (
  <Card className="flex flex-col gap-3 p-4">
    <h2 className="text-heading-xs font-semibold text-content-primary">Last 7 days</h2>

    {averages.daysLogged === 0 ? (
      <p className="text-m text-content-tertiary">Log food for a few days to see averages here.</p>
    ) : (
      <div className="grid grid-cols-3 gap-2 text-center">
        <div>
          <p className="text-m text-content-tertiary">Days logged</p>
          <p className="text-heading-s font-semibold text-content-primary">{averages.daysLogged}</p>
        </div>
        <div>
          <p className="text-m text-content-tertiary">Avg calories</p>
          <p className="text-heading-s font-semibold text-content-primary">
            {formatNumber(averages.averageCaloriesKcal)}
          </p>
        </div>
        <div>
          <p className="text-m text-content-tertiary">Avg protein</p>
          <p className="text-heading-s font-semibold text-content-primary">
            {formatNumber(averages.averageProteinG, 1)} g
          </p>
        </div>
      </div>
    )}
  </Card>
);
