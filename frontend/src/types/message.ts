/**
 * PLACEHOLDER: messaging is owned by the Social service but has no documented
 * contract and no domain document yet
 * (docs/engineering/architecture/service-boundaries.md:513).
 */

export type ConversationId = string;
export type MessageId = string;

export type Message = {
  readonly id: MessageId;
  readonly conversation: ConversationId;
  readonly sender_id: string;
  readonly text: string;
  readonly sent_at: string;
};

export type Conversation = {
  readonly id: ConversationId;
  readonly user1_id: string;
  readonly user2_id: string;
  readonly created_at: string;
  readonly updated_at: string;
  readonly latest_message: {
    readonly text: string;
    readonly sent_at: string;
  } | null;
};
