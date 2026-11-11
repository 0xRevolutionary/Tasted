import { Conversation, ConversationList } from '@chatscope/chat-ui-kit-react';
import '@chatscope/chat-ui-kit-styles/dist/default/styles.min.css';
import { useConversations } from '@/features/messaging/hooks/useConversations';
import { useAuth } from '@/app/providers/AuthProvider';
import { ConversationName } from '@/features/messaging/components/ConversationName';
import { useState } from 'react';
import { ConversationToolbar } from '@/features/messaging/components/ConversationToolbar';
import { useCreateConversation } from '@/features/messaging/hooks/useCreateConversation';
import { useConversationProfiles } from '@/features/messaging/hooks/useConversationProfiles';
import { useNavigate } from 'react-router-dom';
import { paths } from '@/app/router/paths';

export const MessagesPage = () => {
  const { data, isPending, isError } = useConversations();
  const { user } = useAuth();
  const navigate = useNavigate();
  const [search, setSearch] = useState('');
  const [recipientUsername, setRecipientUsername] = useState('');
  const createConversation = useCreateConversation();
  const [appliedSearch, setAppliedSearch] = useState('');

  const profiles = useConversationProfiles(data?.results ?? []);
  const visibleConversations = (data?.results ?? []).filter((_, index) => {
    if (!appliedSearch) return true;
    const username = profiles[index]?.data?.username ?? '';
    return username.toLowerCase().includes(appliedSearch);
  });

  const namesLoading = appliedSearch !== '' && profiles.some((profile) => profile.isPending);
  const namesFailed = appliedSearch !== '' && profiles.some((profile) => profile.isError);
  const handleStartConversation = () => {
    const recipientId = recipientUsername.trim();

    if (!recipientId || createConversation.isPending) return;
    createConversation.mutate(recipientId, {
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
        onSearchChange={setSearch}
        recipientUsername={recipientUsername}
        onRecipientUsernameChange={setRecipientUsername}
        onNewConversation={handleStartConversation}
        onSearch={() => setAppliedSearch(search.trim().toLowerCase())}
      />
      {createConversation.isPending ? <p role="status">Starting conversation…</p> : null}
      {createConversation.isError ? <p role="alert"> {createConversation.error.message}</p> : null}

      {isPending ? (
        <p>Loading conversations…</p>
      ) : isError ? (
        <p>Could not load conversations.</p>
      ) : data.results.length === 0 ? (
        <p>No conversations yet.</p>
      ) : namesLoading ? (
        <p>Loading usernames…</p>
      ) : namesFailed ? (
        <p role="alert">Could not load all usernames. Clear search to view conversations.</p>
      ) : visibleConversations.length === 0 ? (
        <p role="status">No matching conversations.</p>
      ) : (
        <ConversationList scrollable={false}>
          {visibleConversations.map((conversation) => {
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
    </div>
  );
};
