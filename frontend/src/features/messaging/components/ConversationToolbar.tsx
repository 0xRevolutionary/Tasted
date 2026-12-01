import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';

type ConversationToolbarProps = {
  search: string;
  onSearchChange: (value: string) => void;
  onNewConversation: () => void;
  recipientUsername: string;
  onRecipientUsernameChange: (value: string) => void;
  onSearch: () => void;
};

export const ConversationToolbar = ({
  search,
  onSearchChange,
  recipientUsername,
  onNewConversation,
  onRecipientUsernameChange,
  onSearch,
}: ConversationToolbarProps) => (
  <div className="flex flex-col gap-3">
    <div className="flex flex-wrap items-center justify-between gap-2">
      <h1 className="text-heading-m">Messages</h1>
      <div className="flex items-center gap-2">
        <div className="w-40">
          <Input
            placeholder="Enter username"
            autoComplete="off"
            aria-label="Recipient username"
            className="min-h-9! text-m!"
            value={recipientUsername}
            onChange={(event) => onRecipientUsernameChange(event.target.value)}
          />
        </div>
        <Button size="sm" onClick={onNewConversation}>
          {' '}
          Start{' '}
        </Button>
      </div>
    </div>

    <form
      className="flex items-end gap-2"
      onSubmit={(event) => {
        event.preventDefault();
        onSearch();
      }}
    >
      <div className="min-w-0 flex-1">
        <Input
          type="search"
          aria-label="Search conversations"
          placeholder="Search by username"
          className="min-h-9! text-m!"
          value={search}
          onChange={(event) => onSearchChange(event.target.value)}
        />
      </div>
      <Button size="sm" variant="secondary" type="submit">
        Search
      </Button>
    </form>
  </div>
);
