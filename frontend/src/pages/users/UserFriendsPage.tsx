import { useAuth } from '@/app/providers/AuthProvider';
import { paths } from '@/app/router/paths';
import { EmptyState } from '@/components/feedback';
import { ButtonLink, Card } from '@/components/ui';
import { FriendsList, useFriends, useUserProfile } from '@/features/users';
import { ArrowLeft, Users } from 'lucide-react';
import { Link, useParams } from 'react-router-dom';

/**
 * Dedicated route for a user's friends list. Friends are mutual follows, so the
 * list is read from the Users service rather than derived on the client.
 */
export const UserFriendsPage = () => {
  const { userId } = useParams<{ userId: string }>();
  const { user: authUser, status } = useAuth();

  const isOwnProfile =
    userId === undefined ||
    userId === 'me' ||
    (authUser?.id !== undefined && userId === authUser.id);

  const targetUserId = isOwnProfile ? (authUser?.id ?? 'me') : (userId ?? 'me');

  const { data: profile } = useUserProfile(targetUserId);
  const { data: friends = [], isPending, isError, error, refetch } = useFriends(targetUserId);

  const profileHref = isOwnProfile ? paths.profile : paths.user(targetUserId);

  return (
    <div className="mx-auto flex w-full max-w-[56rem] flex-col gap-4 px-2 pb-8 tablet:px-6">
      <Link
        to={profileHref}
        className="inline-flex w-fit items-center gap-1.5 text-m font-semibold text-content-tertiary transition-colors hover:text-content-primary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-border-focus"
      >
        <ArrowLeft size={16} aria-hidden="true" />
        <span>Back to profile</span>
      </Link>

      <header className="flex items-center gap-3">
        <span className="flex size-11 shrink-0 items-center justify-center rounded-circle bg-bg-selected text-content-brand">
          <Users size={22} aria-hidden="true" />
        </span>
        <div className="min-w-0">
          <h1 className="text-heading-m font-semibold text-content-primary">Friends</h1>
          <p className="truncate text-m text-content-tertiary">
            {profile?.username
              ? `People ${profile.username} follows who follow back`
              : 'People who follow each other'}
          </p>
        </div>
      </header>

      <Card>
        {status === 'unauthenticated' ? (
          <EmptyState
            icon={Users}
            title="Sign in to view friends"
            description="Friends lists are available to signed-in users."
            action={<ButtonLink to={paths.login}>Log in</ButtonLink>}
          />
        ) : (
          <FriendsList
            friends={friends}
            isLoading={status === 'loading' || isPending}
            errorMessage={isError ? error.message : null}
            onRetry={() => {
              void refetch();
            }}
          />
        )}
      </Card>
    </div>
  );
};
