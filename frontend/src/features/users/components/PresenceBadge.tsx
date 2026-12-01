import { useUserPresence } from '../hooks/useUserPresence';

type PresenceBadgeProps = {
  readonly username?: string;
};

/** Displays a user's heartbeat-derived online status when it is available. */
export const PresenceBadge = ({ username }: PresenceBadgeProps) => {
  const presence = useUserPresence(username);
  const status = presence.data?.status;

  if (status === undefined) {
    return null;
  }

  const online = status === 'online';

  return (
    <span className="inline-flex items-center gap-1.5 text-s text-content-tertiary">
      <span
        aria-hidden="true"
        className={`h-2 w-2 shrink-0 rounded-full ${online ? 'bg-bg-positive' : 'bg-content-tertiary'}`}
      />
      {online ? 'Online' : 'Offline'}
    </span>
  );
};
