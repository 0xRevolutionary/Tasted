import { paths } from '@/app/router/paths';
import { ErrorMessage } from '@/components/feedback';
import { ButtonLink, Skeleton } from '@/components/ui';
import { HealthProfileForm, useDeleteHealthData, useHealthProfile } from '@/features/health';
import * as authToken from '@/lib/auth-token';
import { ArrowLeft, Check, Copy, Key, Trash2, BookOpen } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useState } from 'react';

function resolveAuthToken(): string | null {
  const mod = authToken as Record<string, unknown>;
  for (const fnName of ['getAccessToken', 'getAuthToken', 'getToken', 'readAuthToken']) {
    const fn = mod[fnName];
    if (typeof fn === 'function') {
      const value = fn();
      if (typeof value === 'string' && value) return value;
    }
  }

  for (const key of ['access_token', 'accessToken', 'token', 'auth_token']) {
    const value = localStorage.getItem(key) ?? sessionStorage.getItem(key);
    if (value) return value;
  }

  return null;
}

export const HealthSettingsPage = () => {
  const { data, error, isPending, isError, refetch } = useHealthProfile();
  const deleteData = useDeleteHealthData();
  const [deleted, setDeleted] = useState(false);

  const [apiKey, setApiKey] = useState('');
  const [generatingKey, setGeneratingKey] = useState(false);
  const [copied, setCopied] = useState(false);
  const [keyError, setKeyError] = useState<string | null>(null);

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

  const handleGenerateApiKey = async () => {
    setGeneratingKey(true);
    setKeyError(null);
    setCopied(false);

    try {
      const token = resolveAuthToken();
      const response = await fetch('/api/user/generateApiKey', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
      });

      if (!response.ok) {
        throw new Error('Could not generate API key. Please try again.');
      }

      const payload = (await response.json()) as { apiKey?: string; apikey?: string; api_key?: string };
      setApiKey(payload.apiKey ?? payload.apikey ?? payload.api_key ?? '');
    } catch (err) {
      setKeyError(
        err instanceof Error ? err.message : 'Could not generate API key. Please try again.',
      );
    } finally {
      setGeneratingKey(false);
    }
  };

  const handleCopyKey = async () => {
    if (!apiKey) return;
    await navigator.clipboard.writeText(apiKey);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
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

      <section className="flex flex-col gap-3 rounded-m border border-[#e5e7eb] bg-[#ffffff] p-4">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-heading-xs font-semibold text-content-primary">
              Personal API key
            </h2>
            <p className="text-m text-content-tertiary">
              Anyone with this key can read your health records, update your health profile and
              goals, recalculate your nutrition targets, or delete all your health data.
            </p>
          </div>
          <Link
            to={paths.apiDocs}
            className="inline-flex items-center gap-1.5 text-sm font-medium text-[#1d4ed8] hover:underline transition-opacity"
          >
            <BookOpen size={16} aria-hidden="true" />
            View API documentation
          </Link>
        </div>

        {apiKey ? (
          <div className="flex items-center gap-2">
            <input
              type="text"
              readOnly
              value={apiKey}
              aria-label="Personal API key"
              className="min-h-9 w-full rounded-s border border-[#d1d5db] bg-[#f9fafb] px-3 font-mono text-m text-content-primary"
            />
            <button
              type="button"
              onClick={handleCopyKey}
              className="inline-flex min-h-9 shrink-0 cursor-pointer items-center gap-1.5 rounded-s border border-[#d1d5db] bg-[#8bbbc9] px-3 text-m font-semibold text-content-primary transition-opacity hover:opacity-80"
            >
              {copied ? (
                <Check size={16} aria-hidden="true" />
              ) : (
                <Copy size={16} aria-hidden="true" />
              )}
              {copied ? 'Copied' : 'Copy'}
            </button>
          </div>
        ) : null}

        {keyError !== null ? (
          <p role="alert" className="text-m text-content-negative">
            {keyError}
          </p>
        ) : null}

        <button
          type="button"
          onClick={handleGenerateApiKey}
          disabled={generatingKey}
          className="inline-flex min-h-9 cursor-pointer items-center gap-2 self-start rounded-s bg-[#8bbbc9] px-3 text-m font-semibold text-[#ffffff] transition-opacity hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-50"
        >
          <Key size={16} aria-hidden="true" />
          {generatingKey ? 'Generating…' : apiKey ? 'Regenerate API key' : 'Generate API key'}
        </button>
      </section>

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
