import {
  MainContainer,
  ChatContainer,
  MessageList,
  Message as ChatMessage,
} from '@chatscope/chat-ui-kit-react';
import '@chatscope/chat-ui-kit-styles/dist/default/styles.min.css';
import { useAuth } from '@/app/providers/AuthProvider';
import { ErrorMessage } from '@/components/feedback/ErrorMessage';
import { Button } from '@/components/ui/Button';
import { useMessages } from '@/features/messaging/hooks/useMessages';
import type { ConversationId } from '@/types/message';

type ChatPanelProps = {
  conversationId: ConversationId;
};

export const ChatPanel = ({ conversationId }: ChatPanelProps) => {
  const { user } = useAuth();
  const {
    data,
    isPending,
    isError,
    refetch,
    hasNextPage,
    fetchNextPage,
    isFetchingNextPage,
    isFetchNextPageError,
  } = useMessages(conversationId);
  const messages = (data?.pages.flatMap((page) => page.results) ?? []).reverse();

  return (
    <div className="relative flex h-[min(65dvh,40rem)] min-h-64 flex-col">
      {isPending ? (
        <p role="status" className="m-auto p-6 text-content-tertiary">
          Loading messages…
        </p>
      ) : isError && !data ? (
        <div className="p-4">
          <ErrorMessage
            title="Could not load messages"
            message="Try loading this conversation's messages again."
            onRetry={() => {
              void refetch();
            }}
          />
        </div>
      ) : messages.length === 0 ? (
        <p role="status" className="m-auto p-6 text-content-tertiary">
          No messages yet.
        </p>
      ) : (
        <>
          {hasNextPage ? (
            <div className="flex flex-col items-center gap-2 border-b border-border-primary p-2">
              <Button
                variant="ghost"
                size="sm"
                loading={isFetchingNextPage}
                onClick={() => {
                  void fetchNextPage();
                }}
              >
                {isFetchNextPageError ? 'Retry loading older messages' : 'Load older messages'}
              </Button>
              {isFetchNextPageError ? (
                <p role="alert" className="text-m text-content-negative">
                  Could not load older messages.
                </p>
              ) : null}
            </div>
          ) : null}
          <MainContainer className="min-h-0 flex-1 border-0!">
            <ChatContainer>
              <MessageList autoScrollToBottom={false}>
                {messages.map((message) => (
                  <ChatMessage
                    key={message.id}
                    model={{
                      message: message.text,
                      type: 'text',
                      direction: message.sender_id === user?.id ? 'outgoing' : 'incoming',
                      position: 'single',
                    }}
                  >
                    <ChatMessage.Footer
                      sentTime={new Date(message.sent_at).toLocaleTimeString([], {
                        hour: '2-digit',
                        minute: '2-digit',
                      })}
                    />
                  </ChatMessage>
                ))}
              </MessageList>
            </ChatContainer>
          </MainContainer>
        </>
      )}
    </div>
  );
};
