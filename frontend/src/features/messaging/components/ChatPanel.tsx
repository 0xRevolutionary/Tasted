import {
  MainContainer,
  ChatContainer,
  MessageList,
  Message as ChatMessage,
} from '@chatscope/chat-ui-kit-react';
import '@chatscope/chat-ui-kit-styles/dist/default/styles.min.css';
import { useState } from 'react';
import { Send } from 'lucide-react';
import { useAuth } from '@/app/providers/AuthProvider';
import { ErrorMessage } from '@/components/feedback/ErrorMessage';
import { Button } from '@/components/ui/Button';
import { useMessages } from '@/features/messaging/hooks/useMessages';
import { useChatSocket } from '@/features/messaging/hooks/useChatSocket';
import { useSendMessage } from '@/features/messaging/hooks/useSendMessage';
import { collectMessages } from '@/features/messaging/utils/message-cache';
import type { ConversationId } from '@/types/message';

type ChatPanelProps = {
  conversationId: ConversationId;
};

export const ChatPanel = ({ conversationId }: ChatPanelProps) => {
  const { user } = useAuth();
  const [draft, setDraft] = useState('');
  const isLive = useChatSocket(conversationId);
  const sendMessage = useSendMessage(conversationId);
  const {
    data,
    isPending,
    isError,
    refetch,
    hasNextPage,
    fetchNextPage,
    isFetchingNextPage,
    isFetchNextPageError,
  } = useMessages(conversationId, isLive);
  const messages = collectMessages(data);

  const handleSend = () => {
    const text = draft.trim();
    if (!text || [...text].length > 1000 || sendMessage.isPending || !user) return;
    const submittedDraft = draft;
    sendMessage.mutate(text, {
      onSuccess: () => {
        // Preserve anything typed while the previous message was being sent.
        setDraft((current) => (current === submittedDraft ? '' : current));
      },
    });
  };

  return (
    <div className="relative flex h-[min(65dvh,40rem)] min-h-64 flex-col">
      <div className="relative flex min-h-0 flex-1 flex-col">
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
                <MessageList autoScrollToBottom>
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

      <form
        aria-label="Send a message"
        className="flex shrink-0 flex-col gap-2 border-t border-border-primary p-3"
        onSubmit={(event) => {
          event.preventDefault();
          handleSend();
        }}
      >
        <label htmlFor={`message-${conversationId}`} className="sr-only">
          Message
        </label>
        <div className="flex items-end gap-2">
          <textarea
            id={`message-${conversationId}`}
            value={draft}
            rows={2}
            maxLength={1000}
            placeholder="Write a message…"
            aria-describedby={`message-help-${conversationId}`}
            className="min-h-11 min-w-0 flex-1 resize-none rounded-s border border-border-primary bg-white px-3 py-2 text-l text-content-primary placeholder:text-content-tertiary focus-visible:outline-border-focus"
            onChange={(event) => {
              setDraft(event.target.value);
              if (sendMessage.isError) sendMessage.reset();
            }}
            onKeyDown={(event) => {
              if (event.key === 'Enter' && !event.shiftKey && !event.nativeEvent.isComposing) {
                event.preventDefault();
                event.currentTarget.form?.requestSubmit();
              }
            }}
          />
          <Button type="submit" loading={sendMessage.isPending} disabled={!draft.trim() || !user}>
            <Send size={18} aria-hidden="true" />
            Send
          </Button>
        </div>
        <p
          id={`message-help-${conversationId}`}
          className="flex justify-between gap-2 text-m text-content-tertiary"
        >
          <span>Enter to send · Shift + Enter for a new line</span>
          <span className="shrink-0 tabular-nums">{draft.length}/1000</span>
        </p>
        {sendMessage.isError ? (
          <p role="alert" className="text-m text-content-negative">
            Could not confirm delivery. Your draft is kept; check the chat before retrying.
          </p>
        ) : null}
      </form>
    </div>
  );
};
