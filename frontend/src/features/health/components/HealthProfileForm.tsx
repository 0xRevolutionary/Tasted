import { Button, Card, Input } from '@/components/ui';
import type {
  HealthActivityLevel,
  HealthProfileInput,
  HealthProfileState,
  HealthSex,
} from '@/types';
import { useState, type FormEvent } from 'react';
import { useSaveHealthProfile } from '../hooks';
import { todayIso } from '../utils';
import { TargetCard } from './TargetCard';

export type HealthProfileFormProps = {
  readonly state: HealthProfileState;
  readonly onSaved?: () => void;
};

const selectClassName =
  'min-h-11 w-full rounded-s border border-border-primary bg-white px-3 text-l text-content-primary focus-visible:outline-2 focus-visible:outline-offset-0 focus-visible:outline-border-focus';

const browserTimezone = (): string => {
  try {
    return Intl.DateTimeFormat().resolvedOptions().timeZone || 'UTC';
  } catch {
    return 'UTC';
  }
};

const isAtLeast13YearsOld = (birthDateIso: string): boolean => {
  const parts = birthDateIso.split('-').map(Number);
  if (parts.length !== 3 || parts.some((n) => !Number.isFinite(n))) {
    return false;
  }

  const [year, month, day] = parts as [number, number, number];
  const now = new Date();
  let age = now.getUTCFullYear() - year;
  const monthDiff = now.getUTCMonth() + 1 - month;

  if (monthDiff < 0 || (monthDiff === 0 && now.getUTCDate() < day)) {
    age -= 1;
  }

  return age >= 13;
};

const maxBirthDateIso = (): string => {
  const now = new Date();
  now.setUTCFullYear(now.getUTCFullYear() - 13);
  return now.toISOString().slice(0, 10);
};

export const HealthProfileForm = ({ state, onSaved }: HealthProfileFormProps) => {
  const saveProfile = useSaveHealthProfile();
  const [birthDate, setBirthDate] = useState(state.profile?.birthDate ?? '');
  const [sex, setSex] = useState<HealthSex>(state.profile?.sex ?? 'unspecified');
  const [heightCm, setHeightCm] = useState(state.profile ? String(state.profile.heightCm) : '');
  const [activityLevel, setActivityLevel] = useState<HealthActivityLevel>(
    state.profile?.activityLevel ?? 'moderate',
  );
  const [weightKg, setWeightKg] = useState(
    state.latestWeightKg !== null ? String(state.latestWeightKg) : '',
  );
  const [targetWeightKg, setTargetWeightKg] = useState(
    state.goal ? String(state.goal.targetWeightKg) : '',
  );
  const [targetDate, setTargetDate] = useState(state.goal?.targetDate ?? '');
  const [timezone] = useState(state.profile?.timezone ?? browserTimezone());
  const [formError, setFormError] = useState<string | null>(null);
  const [saved, setSaved] = useState(false);

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    saveProfile.reset();
    setFormError(null);
    setSaved(false);

    const height = Number(heightCm);
    const weight = Number(weightKg);
    const targetWeight = Number(targetWeightKg);

    if (!birthDate || !targetDate) {
      setFormError('Birth date and target date are required.');
      return;
    }

    if (!isAtLeast13YearsOld(birthDate)) {
      setFormError('You must be at least 13 years old.');
      return;
    }

    if (!Number.isFinite(height) || height < 50 || height > 300) {
      setFormError('Height must be between 50 and 300 cm.');
      return;
    }

    if (!Number.isFinite(weight) || weight < 20 || weight > 500) {
      setFormError('Current weight must be between 20 and 500 kg.');
      return;
    }

    if (!Number.isFinite(targetWeight) || targetWeight < 20 || targetWeight > 500) {
      setFormError('Target weight must be between 20 and 500 kg.');
      return;
    }

    if (targetDate < todayIso()) {
      setFormError('Target date cannot be in the past.');
      return;
    }

    const input: HealthProfileInput = {
      birthDate,
      sex,
      heightCm: height,
      activityLevel,
      timezone,
      weightKg: weight,
      targetWeightKg: targetWeight,
      targetDate,
    };

    saveProfile.mutate(input, {
      onSuccess: () => {
        setSaved(true);
        onSaved?.();
      },
      onError: (error) => setFormError(error.message),
    });
  };

  const errorMessage = formError ?? saveProfile.error?.message ?? null;
  const isNew = state.profile === null;

  return (
    <div className="flex flex-col gap-4">
      <Card className="p-4 tablet:p-6">
        <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-4">
          <header className="flex flex-col gap-1">
            <h1 className="text-heading-m font-semibold text-content-primary">
              {isNew ? 'Set up your health profile' : 'Health profile'}
            </h1>
            <p className="text-m text-content-tertiary">
              These details are used to calculate a simple daily calorie and macro target.
            </p>
          </header>

          <div className="grid gap-4 tablet:grid-cols-2">
            <Input
              label="Birth date"
              type="date"
              value={birthDate}
              max={maxBirthDateIso()}
              onChange={(event) => setBirthDate(event.target.value)}
              required
            />

            <div className="flex flex-col gap-1">
              <label htmlFor="health-sex" className="text-m font-semibold text-content-primary">
                Sex used for calorie estimate
              </label>
              <select
                id="health-sex"
                value={sex}
                onChange={(event) => setSex(event.target.value as HealthSex)}
                className={selectClassName}
              >
                <option value="unspecified">Prefer not to say</option>
                <option value="female">Female</option>
                <option value="male">Male</option>
              </select>
            </div>

            <Input
              label="Height (cm)"
              type="number"
              min={50}
              max={300}
              step={0.1}
              value={heightCm}
              onChange={(event) => setHeightCm(event.target.value)}
              required
            />

            <div className="flex flex-col gap-1">
              <label
                htmlFor="health-activity"
                className="text-m font-semibold text-content-primary"
              >
                Activity level
              </label>
              <select
                id="health-activity"
                value={activityLevel}
                onChange={(event) => setActivityLevel(event.target.value as HealthActivityLevel)}
                className={selectClassName}
              >
                <option value="sedentary">Sedentary</option>
                <option value="light">Lightly active</option>
                <option value="moderate">Moderately active</option>
                <option value="active">Active</option>
                <option value="very_active">Very active</option>
              </select>
            </div>

            <Input
              label="Current weight (kg)"
              type="number"
              min={20}
              max={500}
              step={0.1}
              value={weightKg}
              onChange={(event) => setWeightKg(event.target.value)}
              required
            />

            <Input
              label="Target weight (kg)"
              type="number"
              min={20}
              max={500}
              step={0.1}
              value={targetWeightKg}
              onChange={(event) => setTargetWeightKg(event.target.value)}
              required
            />

            <Input
              label="Target date"
              type="date"
              value={targetDate}
              min={todayIso()}
              onChange={(event) => setTargetDate(event.target.value)}
              required
            />

            <div className="flex flex-col justify-end">
              <p className="text-m text-content-tertiary">
                Daily boundaries use <span className="font-semibold">{timezone}</span>.
              </p>
            </div>
          </div>

          {errorMessage !== null ? (
            <p role="alert" className="text-m text-content-negative">
              {errorMessage}
            </p>
          ) : null}

          {saved ? (
            <p role="status" className="text-m text-content-positive">
              Health profile saved. Your targets were updated.
            </p>
          ) : null}

          <div className="flex justify-end">
            <Button type="submit" loading={saveProfile.isPending}>
              {isNew ? 'Create profile' : 'Save changes'}
            </Button>
          </div>
        </form>
      </Card>

      <TargetCard target={state.target} />

      <p className="text-m text-content-tertiary">
        This feature provides general wellness guidance, not medical advice. Talk to a qualified
        professional before making significant changes to your diet.
      </p>
    </div>
  );
};
