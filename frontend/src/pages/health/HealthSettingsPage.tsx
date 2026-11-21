import { paths } from '@/app/router/paths';
import { ButtonLink, Skeleton } from '@/components/ui';
import { ErrorMessage } from '@/components/feedback';
import { HealthProfileForm, useDeleteHealthData, useHealthProfile } from '@/features/health';
import { ArrowLeft, Trash2 } from 'lucide-react';
import { useState } from 'react';

export const HealthSettingsPage = () => {
  const { data, error, isPending, isError, refetch } = useHealthProfile();
  const deleteData = useDeleteHealthData();
  const [deleted, setDeleted] = useState(false);

  const handleDelete = () => {
    if (
      !window.confirm(
        'Delete all health data? This removes your profile, targets, food diary, and weigh-ins.',
      )
    ) {
      return;
    }

    deleteData.mutate(undefined, {
      onSuccess: () => setDeleted(true),
    });
  };

  if (isPending) {
    return (
      <div className="mx-auto flex w-full max-w-[56rem] flex-col gap-4" aria-busy="true">
        <Skeleton className="h-10 w-48" rounded="pill" />
        <Skeleton className="h-64 w-full" />
        <Skeleton className="h-24 w-full" />
      </div>
    );
  }

  if (isError && data === undefined) {
    return (
      <div className="mx-auto w-full max-w-[56rem]">
        <ErrorMessage
          message={error?.message ?? "We couldn't load your health profile."}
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
      <div className="flex items-center justify-between gap-3">
        <ButtonLink to={paths.health} variant="ghost" size="sm">
          <ArrowLeft size={16} aria-hidden="true" />
          Back to health
        </ButtonLink>
      </div>

      {deleted ? (
        <p
          role="status"
          className="rounded-m bg-bg-positive-subtle p-3 text-m text-content-positive"
        >
          Your health data was deleted.
        </p>
      ) : null}

      <HealthProfileForm
        key={data.profile ? 'profile' : 'empty'}
        state={data}
        onSaved={() => setDeleted(false)}
      />

      <section className="flex flex-col gap-2 rounded-m border border-border-negative bg-bg-negative-subtle/40 p-4">
        <h2 className="text-heading-xs font-semibold text-content-primary">Delete health data</h2>
        <p className="text-m text-content-tertiary">
          This permanently removes your health profile, targets, food diary, and weigh-ins. Your
          Tasted account stays intact.
        </p>
        {deleteData.error !== null ? (
          <p role="alert" className="text-m text-content-negative">
            {deleteData.error.message}
          </p>
        ) : null}
        <button
          type="button"
          onClick={handleDelete}
          disabled={deleteData.isPending}
          className="inline-flex min-h-9 cursor-pointer items-center gap-2 self-start rounded-s bg-bg-negative px-3 text-m font-semibold text-content-primary-inverse transition-opacity hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-50"
        >
          <Trash2 size={16} aria-hidden="true" />
          {deleteData.isPending ? 'Deleting…' : 'Delete health data'}
        </button>
      </section>
    </div>
  );
};
