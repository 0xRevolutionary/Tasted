import { useParams } from 'react-router-dom';
import { paths } from '@/app/router/paths';
import { ButtonLink } from '@/components/ui/ButtonLink';
import { ConversationChat } from '@/features/messaging/components/ConversationChat';

export const ChatPage = () => {
  const { conversationId } = useParams<{ conversationId: string }>();

  if (!conversationId) {
    return <ButtonLink to={paths.messages}>Back to conversations</ButtonLink>;
  }

  return <ConversationChat key={conversationId} conversationId={conversationId} />;
};
