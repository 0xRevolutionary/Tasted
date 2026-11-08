import { useUserProfile } from '@/features/users/hooks/useUserProfile';
import { Avatar } from '@/components/ui/Avatar';

type ConversationNameProps = {
  userId: string;
  preview?: string;
};

export const ConversationName = ({ userId, preview }: ConversationNameProps) => {
  const { data, isPending } = useUserProfile(userId);

  if (isPending) return <>Loading name…</>;

  return (
    <span className="flex min-w-0 items-center gap-3">
      <Avatar src={data?.avatarUrl || undefined} name={data?.username ?? 'User'} />

      <span className="min-w-0 flex-1">
        <span className="block truncate">{data?.username ?? 'User unavailable'}</span>
        {preview !== undefined ? (
          <span className="block truncate text-m font-normal text-content-tertiary">{preview}</span>
        ) : null}
      </span>
    </span>
  );
};
