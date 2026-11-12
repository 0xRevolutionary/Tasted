import { paths } from '@/app/router/paths';
import { Avatar, Card } from '@/components/ui';
import { formatFollowerCount, formatUserRole } from '@/features/search/utils/format';
import type { SearchUser } from '@/types';
import { ChevronRight } from 'lucide-react';
import { Link } from 'react-router-dom';

export type UserSearchCardProps = {
  readonly user: SearchUser;
};

/** A user result that links to the matching public profile. */
export const UserSearchCard = ({ user }: UserSearchCardProps) => (
  <Link
    to={paths.user(user.id)}
    className="block rounded-m focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-border-focus"
  >
    <Card className="transition-colors hover:bg-bg-hover">
      <div className="flex items-center gap-3 p-4">
        <Avatar
          src={user.avatar_url.length > 0 ? user.avatar_url : undefined}
          name={user.username}
          size="md"
        />

        <div className="flex min-w-0 flex-1 flex-col gap-1">
          <div className="flex min-w-0 items-baseline gap-2">
            <span className="truncate text-l font-semibold text-content-primary">
              {user.username}
            </span>
            <span className="shrink-0 text-s text-content-tertiary">
              {formatUserRole(user.role)}
            </span>
          </div>

          {user.bio.length > 0 ? (
            <p className="line-clamp-2 text-m text-content-tertiary">{user.bio}</p>
          ) : null}

          <div className="flex flex-wrap items-center gap-2">
            <span className="text-s text-content-tertiary">
              {formatFollowerCount(user.follower_count)}
            </span>

            {user.cuisine_preferences.slice(0, 3).map((cuisine) => (
              <span
                key={cuisine}
                className="rounded-pill bg-bg-selected px-2 py-0.5 text-xs text-content-brand"
              >
                {cuisine}
              </span>
            ))}
          </div>
        </div>

        <ChevronRight size={18} className="shrink-0 text-content-tertiary" aria-hidden="true" />
      </div>
    </Card>
  </Link>
);
