import assert from 'node:assert/strict';
import { test } from 'node:test';
import { QueryClient, QueryObserver } from '@tanstack/react-query';
import type { Message } from '@/types/message';
import {
  cacheReceivedMessage,
  collectMessages,
  mergeMessage,
  messageKeys,
  type MessageHistory,
} from './message-cache.ts';

const message = (id: string, minute: number): Message => ({
  id,
  conversation: 'conversation-a',
  sender_id: 'user-a',
  text: `Message ${id}`,
  sent_at: `2026-11-08T12:${String(minute).padStart(2, '0')}:00Z`,
});

const history = (...messages: Message[]): MessageHistory => ({
  pageParams: [1],
  pages: [{ count: messages.length, next: null, previous: null, results: messages }],
});

test('REST and WebSocket copies of the same message appear once', () => {
  const original = history(message('old', 0));
  const incoming = message('new', 1);
  const updated = mergeMessage(original, incoming)!;
  assert.equal(updated.pages[0]?.count, 2);
  assert.deepEqual(
    collectMessages(updated).map((item) => item.id),
    ['old', 'new'],
  );
  assert.equal(mergeMessage(updated, incoming), updated);
  assert.equal(original.pages[0]?.count, 1);
});

test('overlapping history pages are deduplicated and sorted chronologically', () => {
  const newest = message('newest', 3);
  const middle = message('middle', 2);
  const oldest = message('oldest', 1);
  const pages: MessageHistory = {
    pageParams: [1, 2],
    pages: [
      { count: 3, next: 'page-2', previous: null, results: [newest, middle] },
      { count: 3, next: null, previous: 'page-1', results: [middle, oldest] },
    ],
  };
  assert.deepEqual(
    collectMessages(pages).map((item) => item.id),
    ['oldest', 'middle', 'newest'],
  );
});

test('an event arriving before history does not invent incomplete pagination', () => {
  assert.equal(mergeMessage(undefined, message('new', 1)), undefined);
  assert.deepEqual(collectMessages(undefined), []);
});

test('cache updates remain scoped to the current user and conversation', async () => {
  const client = new QueryClient();
  const currentKey = messageKeys.history('user-a', 'conversation-a');
  const otherKey = messageKeys.history('user-b', 'conversation-a');
  client.setQueryData(currentKey, history());
  client.setQueryData(otherKey, history());
  const incoming = message('new', 1);
  await cacheReceivedMessage(client, currentKey, incoming);
  await cacheReceivedMessage(client, currentKey, incoming);
  assert.equal(collectMessages(client.getQueryData(currentKey)).length, 1);
  assert.equal(collectMessages(client.getQueryData(otherKey)).length, 0);
  client.clear();
});

test('an older in-flight HTTP response cannot erase a live message', async () => {
  const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  const queryKey = messageKeys.history('user-a', 'conversation-a');
  const oldHistory = history(message('old', 0));
  const incoming = message('new', 1);
  const freshHistory = history(incoming, message('old', 0));
  let resolveOld!: (data: MessageHistory) => void;
  const pending = new Promise<MessageHistory>((resolve) => {
    resolveOld = resolve;
  });
  let calls = 0;
  client.setQueryData(queryKey, oldHistory);
  const observer = new QueryObserver(client, {
    queryKey,
    queryFn: () => (calls++ === 0 ? pending : Promise.resolve(freshHistory)),
  });
  const unsubscribe = observer.subscribe(() => {});
  await cacheReceivedMessage(client, queryKey, incoming);
  resolveOld(oldHistory);
  await new Promise((resolve) => setImmediate(resolve));
  assert.deepEqual(
    collectMessages(client.getQueryData(queryKey)).map((item) => item.id),
    ['old', 'new'],
  );
  unsubscribe();
  client.clear();
});
