import { Button, Input } from '@/components/ui';
import { useState, type FormEvent } from 'react';
import { useAddWeight } from '../hooks';
import { Modal } from './Modal';

export type WeighInDialogProps = {
  readonly onClose: () => void;
};

export const WeighInDialog = ({ onClose }: WeighInDialogProps) => {
  const addWeight = useAddWeight();
  const [weight, setWeight] = useState('');
  const [note, setNote] = useState('');
  const [formError, setFormError] = useState<string | null>(null);

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    addWeight.reset();
    setFormError(null);

    const value = Number(weight);
    if (!Number.isFinite(value) || value < 20 || value > 500) {
      setFormError('Enter a weight between 20 and 500 kg.');
      return;
    }

    addWeight.mutate(
      { weightKg: value, note: note.trim() },
      {
        onSuccess: onClose,
        onError: (error) => setFormError(error.message),
      },
    );
  };

  const errorMessage = formError ?? addWeight.error?.message ?? null;

  return (
    <Modal title="Add weigh-in" onClose={onClose}>
      <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-4">
        <Input
          label="Weight (kg)"
          type="number"
          min={20}
          max={500}
          step={0.1}
          value={weight}
          onChange={(event) => setWeight(event.target.value)}
          autoFocus
          required
        />

        <div className="flex flex-col gap-1">
          <label htmlFor="health-weight-note" className="text-m font-semibold text-content-primary">
            Note
          </label>
          <textarea
            id="health-weight-note"
            value={note}
            onChange={(event) => setNote(event.target.value)}
            rows={2}
            className="min-h-20 w-full resize-y rounded-s border border-border-primary bg-white px-3 py-2 text-l text-content-primary focus-visible:outline-2 focus-visible:outline-offset-0 focus-visible:outline-border-focus"
            placeholder="Optional"
          />
        </div>

        {errorMessage !== null ? (
          <p role="alert" className="text-m text-content-negative">
            {errorMessage}
          </p>
        ) : null}

        <div className="flex justify-end gap-2">
          <Button variant="secondary" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit" loading={addWeight.isPending}>
            Save weigh-in
          </Button>
        </div>
      </form>
    </Modal>
  );
};
