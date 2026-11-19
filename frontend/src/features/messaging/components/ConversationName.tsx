import { useUserProfile } from '@/features/users/hooks/useUserProfile';
import { useUserPresence } from '@/features/users/hooks/useUserPresence';
import { Avatar } from '@/components/ui/Avatar';

type ConversationNameProps = {
  userId: string;
  preview?: string;
  showPresence?: boolean;
};

export const ConversationName = ({ userId, preview, showPresence = false }: ConversationNameProps) => {
  const { data, isPending } = useUserProfile(userId);
  const presence = useUserPresence(showPresence ? data?.username : undefined,);

  const status = showPresence && !presence.isError && !presence.isPaused ? presence.data?.status : undefined;

  if (isPending) return <>Loading name…</>;

  return (
    <span className="flex min-w-0 items-center gap-3">
      <Avatar src={data?.avatarUrl || undefined} name={data?.username ?? 'User'} />

      <span className="min-w-0 flex-1">
        <span className="block truncate">{data?.username ?? 'User unavailable'}</span>
        {status ? (
          <span className="flex items-center gap-1.5 text-m font-normal text-content-tertiary">
            <span aria-hidden="true" className={`h-2 w-2 shrink-0 rounded-full ${ status === 'online' ? 'bg-bg-positive': 'bg-content-tertiary'}`}/>
            {status === 'online' ? 'Online' : 'Offline'}
          </span>
        ) : null}
        {preview !== undefined ? (
          <span className="block truncate text-m font-normal text-content-tertiary">{preview}</span>
        ) : null}
      </span>
    </span>
  );
};
