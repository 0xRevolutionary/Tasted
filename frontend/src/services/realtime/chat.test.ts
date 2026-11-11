import assert from 'node:assert/strict';
import { test } from 'node:test';
import { chatSocketUrl, parseChatMessage, subscribeToChat, type ChatSocket } from './chat.ts';

const conversationId = '97af154a-5668-41c0-b451-a8f4ad4e681c';
const event = {
  type: 'chat_message',
  id: 'message-a',
  conversation_id: conversationId,
  sender_id: 'user-a',
  text: 'Hello <script>plain text</script>',
  sent_at: '2026-11-08T12:00:00Z',
};

class FakeSocket implements ChatSocket {
  readyState = 0;
  onopen: ChatSocket['onopen'] = null;
  onclose: ChatSocket['onclose'] = null;
  onmessage: ChatSocket['onmessage'] = null;
  onerror: ChatSocket['onerror'] = null;
  closed = false;
  open() {
    this.readyState = 1;
    this.onopen?.call(this as unknown as WebSocket, new Event('open'));
  }
  receive(data: string) {
    this.onmessage?.call(this as unknown as WebSocket, new MessageEvent('message', { data }));
  }
  drop(code = 1006) {
    this.readyState = 3;
    this.onclose?.call(this as unknown as WebSocket, { code } as CloseEvent);
  }
  close() {
    this.closed = true;
    this.readyState = 3;
  }
}

test('socket URLs use secure transport, the correct route, and encoded tokens', () => {
  const url = new URL(chatSocketUrl(conversationId, 'token+a/b?c=d', 'https://localhost:8443/api'));
  assert.equal(url.protocol, 'wss:');
  assert.equal(url.pathname, `/ws/chat/${conversationId}/`);
  assert.equal(url.searchParams.get('token'), 'token+a/b?c=d');
  assert.equal(
    new URL(chatSocketUrl(conversationId, 'token', 'http://localhost:5173')).protocol,
    'ws:',
  );
});

test('valid live events are normalized to the REST message shape', () => {
  const parsed = parseChatMessage(JSON.stringify(event), conversationId);
  assert.equal(parsed?.conversation, conversationId);
  assert.equal(parsed?.text, event.text);
  assert.equal(parsed?.sender_id, 'user-a');
});

test('malformed, unrelated, and invalid live events are ignored', () => {
  for (const raw of [
    'invalid json',
    'null',
    '[]',
    '{}',
    JSON.stringify({ ...event, conversation_id: 'another-conversation' }),
    JSON.stringify({ ...event, type: 'error' }),
    JSON.stringify({ ...event, sender_id: 42 }),
    JSON.stringify({ ...event, text: ' ' }),
    JSON.stringify({ ...event, text: 'x'.repeat(1001) }),
    JSON.stringify({ ...event, sent_at: 'invalid date' }),
  ])
    assert.equal(parseChatMessage(raw, conversationId), null);
});

test('reconnect authenticates with the latest token and cleanup stops reconnection', (t) => {
  t.mock.timers.enable({ apis: ['setTimeout'] });
  const sockets: FakeSocket[] = [];
  const urls: string[] = [];
  const messages: string[] = [];
  let token = 'first-token';
  let opens = 0;
  const subscription = subscribeToChat(
    {
      conversationId,
      baseUrl: 'https://localhost:8443',
      getToken: () => token,
      onMessage: (message) => messages.push(message.id),
      onAvailabilityChange: () => {},
      onOpen: () => {
        opens++;
      },
    },
    (url) => {
      urls.push(url);
      const socket = new FakeSocket();
      sockets.push(socket);
      return socket;
    },
  );
  sockets[0]!.open();
  subscription.reconnect();
  assert.equal(sockets.length, 1);
  sockets[0]!.receive(JSON.stringify(event));
  assert.deepEqual(messages, ['message-a']);
  token = 'fresh-token';
  sockets[0]!.drop();
  t.mock.timers.tick(1000);
  assert.equal(sockets.length, 2);
  assert.equal(new URL(urls[1]!).searchParams.get('token'), 'fresh-token');
  sockets[1]!.open();
  assert.equal(opens, 2);
  subscription.close();
  assert.equal(sockets[1]!.closed, true);
  t.mock.timers.tick(60_000);
  subscription.reconnect();
  assert.equal(sockets.length, 2);
});

test('forbidden connections do not retry indefinitely', (t) => {
  t.mock.timers.enable({ apis: ['setTimeout'] });
  let created = 0;
  const socket = new FakeSocket();
  const subscription = subscribeToChat(
    {
      conversationId,
      baseUrl: 'https://localhost:8443',
      getToken: () => 'token',
      onMessage: () => {},
      onAvailabilityChange: () => {},
      onOpen: () => {},
    },
    () => {
      created++;
      return socket;
    },
  );
  socket.drop(4403);
  t.mock.timers.tick(60_000);
  assert.equal(created, 1);
  subscription.close();
});

test('a stuck handshake is closed and retried', (t) => {
  t.mock.timers.enable({ apis: ['setTimeout'] });
  const sockets: FakeSocket[] = [];
  const subscription = subscribeToChat(
    {
      conversationId,
      baseUrl: 'https://localhost:8443',
      getToken: () => 'token',
      onMessage: () => {},
      onAvailabilityChange: () => {},
      onOpen: () => {},
    },
    () => {
      const socket = new FakeSocket();
      sockets.push(socket);
      return socket;
    },
  );
  t.mock.timers.tick(15_000);
  assert.equal(sockets[0]!.closed, true);
  t.mock.timers.tick(1_000);
  assert.equal(sockets.length, 2);
  subscription.close();
});
