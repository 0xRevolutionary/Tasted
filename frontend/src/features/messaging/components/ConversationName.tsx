import { useUserProfile } from '@/features/users/hooks/useUserProfile';
import { Avatar } from '@/components/ui/Avatar';

type ConversationNameProps = {
  userId: string;
};

export const ConversationName = ({ userId }: ConversationNameProps) => {
  const { data, isPending } = useUserProfile(userId);

  if (isPending) return <>Loading name…</>;

  return (
    <span className="flex min-w-0 items-center gap-3">
      <Avatar
        src={data?.avatarUrl || undefined}
        name={data?.username ?? 'User'}
      />
  
      <span className="truncate">
        {data?.username ?? 'User unavailable'}
      </span>
    </span>
  );
};