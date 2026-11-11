import type { Message } from '@/types/message';

export const chatSocketUrl = (conversationId: string, token: string, baseUrl: string): string => {
  const url = new URL(baseUrl);
  url.protocol = url.protocol === 'https:' ? 'wss:' : 'ws:';
  url.pathname = `/ws/chat/${encodeURIComponent(conversationId)}/`;
  url.search = new URLSearchParams({ token }).toString();
  url.hash = '';
  return url.toString();
};

export const parseChatMessage = (raw: unknown, conversationId: string): Message | null => {
  if (typeof raw !== 'string') return null;
  let event: unknown;
  try {
    event = JSON.parse(raw);
  } catch {
    return null;
  }
  if (typeof event !== 'object' || event === null) return null;
  const data = event as Record<string, unknown>;
  if (
    data.type !== 'chat_message' ||
    data.conversation_id !== conversationId ||
    typeof data.id !== 'string' ||
    !data.id ||
    typeof data.sender_id !== 'string' ||
    !data.sender_id ||
    typeof data.text !== 'string' ||
    !data.text.trim() ||
    [...data.text].length > 1000 ||
    typeof data.sent_at !== 'string' ||
    !Number.isFinite(Date.parse(data.sent_at))
  )
    return null;

  return {
    id: data.id,
    conversation: conversationId,
    sender_id: data.sender_id,
    text: data.text,
    sent_at: data.sent_at,
  };
};

export type ChatSocket = Pick<
  WebSocket,
  'readyState' | 'onopen' | 'onclose' | 'onmessage' | 'onerror' | 'close'
>;

type ChatSubscriptionOptions = {
  conversationId: string;
  baseUrl: string;
  getToken: () => string | null;
  onMessage: (message: Message) => void;
  onAvailabilityChange: (available: boolean) => void;
  onOpen: () => void;
};

// The factory also makes connection/reconnection behavior testable without a server.
export const subscribeToChat = (
  options: ChatSubscriptionOptions,
  createSocket: (url: string) => ChatSocket = (url) => new WebSocket(url),
) => {
  let disposed = false;
  let socket: ChatSocket | null = null;
  let attempts = 0;
  let retryTimer: ReturnType<typeof setTimeout> | undefined;
  let openingTimer: ReturnType<typeof setTimeout> | undefined;

  const detach = () => {
    clearTimeout(openingTimer);
    if (!socket) return;
    socket.onopen = socket.onclose = socket.onmessage = socket.onerror = null;
    socket.close();
    socket = null;
  };

  const retry = () => {
    if (disposed || retryTimer !== undefined) return;
    retryTimer = setTimeout(
      () => {
        retryTimer = undefined;
        connect();
      },
      Math.min(1_000 * 2 ** Math.min(attempts++, 5), 30_000),
    );
  };

  const connect = () => {
    if (disposed || socket?.readyState === 0 || socket?.readyState === 1) return;
    clearTimeout(retryTimer);
    retryTimer = undefined;
    detach();

    try {
      const token = options.getToken();
      if (!token) return;
      const current = createSocket(chatSocketUrl(options.conversationId, token, options.baseUrl));
      socket = current;
      openingTimer = setTimeout(() => {
        if (disposed || socket !== current || current.readyState !== 0) return;
        detach();
        options.onAvailabilityChange(false);
        retry();
      }, 15_000);

      current.onopen = () => {
        if (disposed || socket !== current) return;
        clearTimeout(openingTimer);
        attempts = 0;
        options.onAvailabilityChange(true);
        options.onOpen();
      };
      current.onmessage = (event) => {
        if (disposed || socket !== current) return;
        const message = parseChatMessage(event.data, options.conversationId);
        if (message) options.onMessage(message);
      };
      current.onclose = (event) => {
        if (disposed || socket !== current) return;
        clearTimeout(openingTimer);
        socket = null;
        options.onAvailabilityChange(false);
        if (![1008, 4401, 4403].includes(event.code)) retry();
      };
      current.onerror = () => {
        if (disposed || socket !== current) return;
        detach();
        options.onAvailabilityChange(false);
        retry();
      };
    } catch {
      options.onAvailabilityChange(false);
      retry();
    }
  };

  connect();
  return {
    reconnect: connect,
    close: () => {
      disposed = true;
      clearTimeout(retryTimer);
      detach();
    },
  };
};
