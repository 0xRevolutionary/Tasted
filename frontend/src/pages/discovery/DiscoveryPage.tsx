import { EmptyState, ErrorMessage } from '@/components/feedback';
import {
  Card,
  CardBody,
  CardDescription,
  CardHeader,
  CardTitle,
  SkeletonText,
} from '@/components/ui';
import { useDiscoveryFeed } from '@/features/discovery/hooks/useDiscoveryFeed';

const isEmptyFeed = (data: unknown): boolean =>
  data === null ||
  data === undefined ||
  (Array.isArray(data) && data.length === 0) ||
  (typeof data === 'object' && data !== null && Object.keys(data).length === 0);

/**
 * Discovery placeholder. This page exercises the full server-state chain
 * (loading / error / empty / success) so the foundation is verifiable before the
 * real design is built.
 */
export const DiscoveryPage = () => {
  const { data, error, isPending, isError, refetch } = useDiscoveryFeed();

  return (
    <div className="flex flex-col gap-4">
      <header className="flex flex-col gap-1">
        <h1 className="text-h2">Discover</h1>
        <p className="text-body text-content-tertiary">
          Placeholder screen. Layout, routing and the data layer are wired; the design is not.
        </p>
      </header>

      <Card>
        <CardHeader>
          <CardTitle>Discovery feed</CardTitle>
          <CardDescription>
            Requesting <code className="font-mono text-caption">GET /api/discovery/feed</code> to
            verify the query, API and error paths.
          </CardDescription>
        </CardHeader>

        <CardBody>
          {isPending ? (
            <div className="flex flex-col gap-3" aria-busy="true">
              <SkeletonText lines={3} />
            </div>
          ) : null}

          {isError && error !== null ? (
            <ErrorMessage
              message={
                <>
                  {error.message}
                  {error.isNetworkError ? ' Check VITE_API_BASE_URL in .env.' : null}
                </>
              }
              onRetry={() => {
                void refetch();
              }}
            />
          ) : null}

          {isEmptyFeed(data) && !isError ? <EmptyState title="Nothing to show yet" /> : null}

          {data !== undefined && !isEmptyFeed(data) ? (
            <pre className="max-h-96 overflow-auto rounded-control bg-bg-hover p-3 font-mono text-caption text-content-primary">
              {JSON.stringify(data, null, 2)}
            </pre>
          ) : null}
        </CardBody>
      </Card>
    </div>
  );
};
