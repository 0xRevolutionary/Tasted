import { Card } from '@/components/ui';
import type { WeightEntry } from '@/types';
import { Scale, Trash2 } from 'lucide-react';
import { formatNumber, formatShortDate } from '../utils';

export type WeightEntryListProps = {
  readonly entries: readonly WeightEntry[];
  readonly onDelete: (entry: WeightEntry) => void;
};

export const WeightEntryList = ({ entries, onDelete }: WeightEntryListProps) => {
  if (entries.length === 0) {
    return (
      <Card className="flex flex-col items-center gap-2 p-8 text-center">
        <Scale size={24} aria-hidden="true" className="text-content-tertiary" />
        <p className="text-l font-semibold text-content-primary">No weigh-ins yet</p>
        <p className="text-m text-content-tertiary">
          Add your first weigh-in to start tracking your progress.
        </p>
      </Card>
    );
  }

  return (
    <Card className="divide-y divide-border-primary">
      {entries.map((entry) => (
        <div key={entry.id} className="flex items-center justify-between gap-3 p-4">
          <div className="min-w-0">
            <p className="text-l font-semibold text-content-primary">
              {formatNumber(entry.weightKg, 1)} kg
            </p>
            <p className="text-m text-content-tertiary">{formatShortDate(entry.measuredAt)}</p>
            {entry.note.trim().length > 0 ? (
              <p className="mt-0.5 text-m text-content-tertiary">{entry.note}</p>
            ) : null}
          </div>
          <button
            type="button"
            onClick={() => onDelete(entry)}
            aria-label={`Delete weigh-in from ${formatShortDate(entry.measuredAt)}`}
            className="flex size-10 shrink-0 cursor-pointer items-center justify-center rounded-circle text-content-tertiary transition-colors hover:bg-bg-negative-subtle hover:text-content-negative"
          >
            <Trash2 size={18} aria-hidden="true" />
          </button>
        </div>
      ))}
    </Card>
  );
};
