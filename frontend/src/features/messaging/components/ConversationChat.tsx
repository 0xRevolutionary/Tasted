import { ArrowLeft } from 'lucide-react';
import { useAuth } from '@/app/providers/AuthProvider';
import { paths } from '@/app/router/paths';
import { ErrorMessage } from '@/components/feedback/ErrorMessage';
import { ButtonLink } from '@/components/ui/ButtonLink';
import { useConversation } from '@/features/messaging/hooks/useConversation';
import type { ConversationId } from '@/types/message';
import { ChatPanel } from './ChatPanel';
import { ConversationName } from './ConversationName';

type ConversationChatProps = {
  readonly conversationId: ConversationId;
};

export const ConversationChat = ({ conversationId }: ConversationChatProps) => {
  const { user } = useAuth();
  const { data, isPending, isError, refetch } = useConversation(conversationId);
  const recipientId = data ? (data.user1_id === user?.id ? data.user2_id : data.user1_id) : null;

  return (
    <section
      aria-label="Conversation"
      className="flex min-w-0 flex-col overflow-hidden rounded-m border border-border-primary bg-white"
    >
      <header className="flex items-center gap-3 border-b border-border-primary p-3 tablet:p-4">
        <ButtonLink
          to={paths.messages}
          variant="ghost"
          size="sm"
          aria-label="Back to conversations"
        >
          <ArrowLeft size={18} aria-hidden="true" />
        </ButtonLink>
        <h1 className="min-w-0 flex-1 text-heading-s">
          {recipientId ? <ConversationName userId={recipientId} showPresence /> : 'Conversation'}
        </h1>
      </header>

      {isPending ? (
        <p role="status" className="p-6 text-content-tertiary">
          {' '}
          Loading conversation…{' '}
        </p>
      ) : isError ? (
        <div className="p-4">
          <ErrorMessage
            title="Could not open conversation"
            message="The conversation may be unavailable. Try again or return to your conversations."
            onRetry={() => {
              void refetch();
            }}
          />
        </div>
      ) : (
        <ChatPanel conversationId={conversationId} />
      )}
    </section>
  );
};
