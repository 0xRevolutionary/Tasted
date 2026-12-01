import { Conversation, ConversationList } from '@chatscope/chat-ui-kit-react';
import '@chatscope/chat-ui-kit-styles/dist/default/styles.min.css';
import { useConversations } from '@/features/messaging/hooks/useConversations';
import { useAuth } from '@/app/providers/AuthProvider';
import { ConversationName } from '@/features/messaging/components/ConversationName';
import { useState } from 'react';
import { ConversationToolbar } from '@/features/messaging/components/ConversationToolbar';
import { useCreateConversation } from '@/features/messaging/hooks/useCreateConversation';
import { Button } from '@/components/ui/Button';
import { useNavigate } from 'react-router-dom';
import { paths } from '@/app/router/paths';

export const MessagesPage = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [search, setSearch] = useState('');
  const [recipientUsername, setRecipientUsername] = useState('');
  const createConversation = useCreateConversation();
  const [appliedSearch, setAppliedSearch] = useState('');

  const inbox = useConversations(appliedSearch);
  const searching = Boolean(appliedSearch);
  const searchPending = searching && (inbox.loadingMore || inbox.loadingNames);

  const handleStartConversation = () => {
    const username = recipientUsername.trim();

    if (!username || createConversation.isPending) return;
    createConversation.mutate(username, {
      onSuccess: (conversation) => {
        setRecipientUsername('');
        navigate(paths.chat(conversation.id));
      },
    });
  };

  return (
    <div className="flex flex-col gap-4">
      <ConversationToolbar
        search={search}
        onSearchChange={(value) => {
          setSearch(value);
          if (!value.trim()) setAppliedSearch('');
        }}
        recipientUsername={recipientUsername}
        onRecipientUsernameChange={setRecipientUsername}
        onNewConversation={handleStartConversation}
        onSearch={() => setAppliedSearch(search.trim().toLowerCase())}
      />
      {createConversation.isPending ? <p role="status">Starting conversation…</p> : null}
      {createConversation.isError ? <p role="alert"> {createConversation.error.message}</p> : null}

      {inbox.conversations.length > 0 && (
        <ConversationList scrollable={false}>
          {inbox.conversations.map((conversation) => {
            const otherUserId =
              conversation.user1_id === user?.id ? conversation.user2_id : conversation.user1_id;
            const latestMessage = conversation.latest_message;
            const sentAt = latestMessage ? new Date(latestMessage.sent_at) : null;
            const today = new Date();
            const timestamp = sentAt
              ? sentAt.toDateString() === today.toDateString()
                ? sentAt.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
                : sentAt.toLocaleDateString([], {
                    month: 'short',
                    day: 'numeric',
                    ...(sentAt.getFullYear() !== today.getFullYear() ? { year: 'numeric' } : {}),
                  })
              : undefined;
            return (
              <Conversation
                key={conversation.id}
                name={
                  <ConversationName
                    userId={otherUserId}
                    preview={latestMessage?.text ?? 'No messages yet.'}
                  />
                }
                lastActivityTime={timestamp}
                title={sentAt?.toLocaleString()}
                role="link"
                tabIndex={0}
                onClick={() => navigate(paths.chat(conversation.id))}
                onKeyDown={(event) => {
                  if (event.key === 'Enter') {
                    event.preventDefault();
                    navigate(paths.chat(conversation.id));
                  }
                }}
              />
            );
          })}
        </ConversationList>
      )}
      {inbox.hasError ? (
        <div role="alert">
          <p>{searching ? 'Could not finish searching conversations.' : 'Could not load conversations.'}</p>
          <Button size="sm" variant="secondary" onClick={inbox.retry}>
            Retry
          </Button>
        </div>
      ) : inbox.isPending ? (
        <p role="status">Loading conversations…</p>
      ) : inbox.emptyInbox ? (
        <p>No conversations yet.</p>
      ) : searchPending ? (
        <p role="status">Searching conversations…</p>
      ) : searching && inbox.conversations.length === 0 ? (
        <p role="status">No matching conversations.</p>
      ) : null}
      {!searching && inbox.hasMore && !inbox.hasError && (
        <Button
          className="self-center"
          size="sm"
          variant="secondary"
          loading={inbox.loadingMore}
          onClick={inbox.loadMore}
        >
          Load more
        </Button>
      )}
    </div>
  );
};
