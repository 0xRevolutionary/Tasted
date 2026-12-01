import { Button, Input } from '@/components/ui';
import type { FoodLogEntry, FoodLogInput, HealthMeal } from '@/types';
import { useState, type FormEvent } from 'react';
import { useAddFoodEntry, useUpdateFoodEntry } from '../hooks';
import { Modal } from './Modal';

type AddFoodDialogProps = {
  readonly date: string;
  readonly initialMeal: HealthMeal;
  readonly initialValues?: Partial<FoodLogInput>;
  readonly entry?: FoodLogEntry;
  readonly onClose: () => void;
};

export const AddFoodDialog = ({
  date,
  initialMeal,
  initialValues,
  entry,
  onClose,
}: AddFoodDialogProps) => {
  const addEntry = useAddFoodEntry();
  const updateEntry = useUpdateFoodEntry();
  const [meal, setMeal] = useState<HealthMeal>(entry?.meal ?? initialValues?.meal ?? initialMeal);
  const [name, setName] = useState(entry?.name ?? initialValues?.name ?? '');
  const [calories, setCalories] = useState(
    String(entry?.caloriesKcal ?? initialValues?.caloriesKcal ?? ''),
  );
  const [protein, setProtein] = useState(String(entry?.proteinG ?? initialValues?.proteinG ?? ''));
  const [carbs, setCarbs] = useState(String(entry?.carbsG ?? initialValues?.carbsG ?? ''));
  const [fat, setFat] = useState(String(entry?.fatG ?? initialValues?.fatG ?? ''));
  const [notes, setNotes] = useState(entry?.notes ?? '');
  const [formError, setFormError] = useState<string | null>(null);

  const mutation = entry ? updateEntry : addEntry;
  const title = entry ? 'Edit food entry' : 'Add food';

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    mutation.reset();
    setFormError(null);

    const trimmedName = name.trim();
    if (trimmedName.length === 0) {
      setFormError('Food name is required.');
      return;
    }

    // `Number('')` is 0, so an empty field (what browsers leave behind for
    // invalid text in a number input) would otherwise be saved as 0 kcal.
    if (calories.trim() === '') {
      setFormError('Calories are required.');
      return;
    }

    const caloriesValue = Number(calories);
    const proteinValue = Number(protein || 0);
    const carbsValue = Number(carbs || 0);
    const fatValue = Number(fat || 0);

    if (
      !Number.isFinite(caloriesValue) ||
      !Number.isFinite(proteinValue) ||
      !Number.isFinite(carbsValue) ||
      !Number.isFinite(fatValue) ||
      caloriesValue < 0 ||
      proteinValue < 0 ||
      carbsValue < 0 ||
      fatValue < 0
    ) {
      setFormError('Calories and macros must be zero or greater.');
      return;
    }

    const input: FoodLogInput = {
      logDate: date,
      meal,
      name: trimmedName,
      caloriesKcal: Math.round(caloriesValue),
      proteinG: proteinValue,
      carbsG: carbsValue,
      fatG: fatValue,
      notes: notes.trim(),
    };

    if (entry) {
      updateEntry.mutate(
        { id: entry.id, input },
        {
          onSuccess: onClose,
          onError: (error) => setFormError(error.message),
        },
      );
      return;
    }

    addEntry.mutate(input, {
      onSuccess: onClose,
      onError: (error) => setFormError(error.message),
    });
  };

  const errorMessage = formError ?? mutation.error?.message ?? null;

  return (
    <Modal title={title} onClose={onClose}>
      <form onSubmit={handleSubmit} className="flex flex-col gap-4" noValidate>
        <div className="flex flex-col gap-1">
          <label htmlFor="health-food-meal" className="text-m font-semibold text-content-primary">
            Meal
          </label>
          <select
            id="health-food-meal"
            value={meal}
            onChange={(event) => setMeal(event.target.value as HealthMeal)}
            className="min-h-11 w-full rounded-s border border-border-primary bg-white px-3 text-l text-content-primary focus-visible:outline-2 focus-visible:outline-offset-0 focus-visible:outline-border-focus"
          >
            <option value="breakfast">Breakfast</option>
            <option value="lunch">Lunch</option>
            <option value="dinner">Dinner</option>
            <option value="snack">Snack</option>
          </select>
        </div>

        <Input
          label="Food"
          value={name}
          onChange={(event) => setName(event.target.value)}
          placeholder="e.g. Chicken rice bowl"
          autoFocus
          required
        />

        <div className="grid grid-cols-2 gap-3">
          <Input
            label="Calories (kcal)"
            type="number"
            min={0}
            step={1}
            value={calories}
            onChange={(event) => setCalories(event.target.value)}
            required
          />
          <Input
            label="Protein (g)"
            type="number"
            min={0}
            step={0.1}
            value={protein}
            onChange={(event) => setProtein(event.target.value)}
          />
          <Input
            label="Carbs (g)"
            type="number"
            min={0}
            step={0.1}
            value={carbs}
            onChange={(event) => setCarbs(event.target.value)}
          />
          <Input
            label="Fat (g)"
            type="number"
            min={0}
            step={0.1}
            value={fat}
            onChange={(event) => setFat(event.target.value)}
          />
        </div>

        <div className="flex flex-col gap-1">
          <label htmlFor="health-food-notes" className="text-m font-semibold text-content-primary">
            Notes
          </label>
          <textarea
            id="health-food-notes"
            value={notes}
            onChange={(event) => setNotes(event.target.value)}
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
          <Button type="submit" loading={mutation.isPending}>
            {entry ? 'Save' : 'Add food'}
          </Button>
        </div>
      </form>
    </Modal>
  );
};
