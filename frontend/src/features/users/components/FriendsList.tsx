import { EmptyState, ErrorMessage } from '@/components/feedback';
import { Avatar, Skeleton } from '@/components/ui';
import { paths } from '@/app/router/paths';
import type { Friend } from '@/types';
import { ChevronRight, Users } from 'lucide-react';
import { Link } from 'react-router-dom';
import { PresenceBadge } from './PresenceBadge';

export type FriendsListProps = {
  readonly friends: readonly Friend[];
  readonly isLoading?: boolean;
  readonly errorMessage?: string | null;
  readonly onRetry?: () => void;
};

const roleLabel = (friend: Friend): string => {
  if (friend.bio.trim().length > 0) {
    return friend.bio;
  }
  return friend.role === 'food_business' ? 'Food business' : 'Food lover';
};

/**
 * Renders a user's friends with explicit loading, empty, and error states.
 * Friend rows link to the corresponding public profile.
 */
export const FriendsList = ({
  friends,
  isLoading = false,
  errorMessage = null,
  onRetry,
}: FriendsListProps) => {
  if (isLoading) {
    return (
      <div className="flex flex-col gap-2" aria-busy="true" aria-label="Loading friends">
        {Array.from({ length: 5 }).map((_, index) => (
          <div key={index} className="flex items-center gap-3 p-3">
            <Skeleton className="size-10 shrink-0" rounded="circle" />
            <div className="flex min-w-0 flex-1 flex-col gap-2">
              <Skeleton className="h-4 w-36" />
              <Skeleton className="h-3 w-52" />
            </div>
          </div>
        ))}
      </div>
    );
  }

  if (errorMessage !== null) {
    return <ErrorMessage title="Could not load friends" message={errorMessage} onRetry={onRetry} />;
  }

  if (friends.length === 0) {
    return (
      <EmptyState
        icon={Users}
        title="No friends yet"
        description="Friends are people you follow who follow you back. Once you both follow each other, they will appear here."
      />
    );
  }

  return (
    <ul className="divide-y divide-[#dbdbdb]">
      {friends.map((friend) => (
        <li key={friend.id}>
          <Link
            to={paths.user(friend.id)}
            className="flex items-center gap-3 p-3 transition-colors hover:bg-bg-hover focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-border-focus"
          >
            <Avatar
              src={friend.avatarUrl.length > 0 ? friend.avatarUrl : undefined}
              name={friend.username}
              size="md"
            />

            <span className="min-w-0 flex-1">
              <span className="block truncate text-m font-semibold text-content-primary">
                {friend.username}
              </span>
              <span className="block truncate text-m text-content-tertiary">
                {roleLabel(friend)}
              </span>
              <PresenceBadge username={friend.username} />
            </span>

            <ChevronRight size={18} className="shrink-0 text-content-tertiary" aria-hidden="true" />
          </Link>
        </li>
      ))}
    </ul>
  );
};
