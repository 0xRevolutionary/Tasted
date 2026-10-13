/**
 * PLACEHOLDER: messaging is owned by the Social service but has no documented
 * contract and no domain document yet
 * (docs/engineering/architecture/service-boundaries.md:513).
 */

export type ConversationId = string;
export type MessageId = string;

export type Message = {
  readonly id: MessageId;
};
