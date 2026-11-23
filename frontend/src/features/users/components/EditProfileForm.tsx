import { Button, Input } from '@/components/ui';
import { cn } from '@/lib/cn';
import type { User } from '@/types';
import { useState, type FormEvent } from 'react';
import { useUpdateUserProfile } from '../hooks/useUpdateUserProfile';
import { ChangePasswordForm } from './ChangePasswordForm';

const BIO_MAX_LENGTH = 500;
const USERNAME_PATTERN = /^[a-z0-9_.]{2,30}$/;
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

type FieldErrors = {
  username?: string;
  email?: string;
  bio?: string;
};

export type EditProfileFormProps = {
  readonly user: Pick<User, 'username' | 'email' | 'bio'>;
  readonly onCancel: () => void;
  readonly onSaved?: () => void;
};

export const EditProfileForm = ({ user, onCancel, onSaved }: EditProfileFormProps) => {
  const updateProfile = useUpdateUserProfile();
  const [bioLength, setBioLength] = useState(user.bio.length);
  const [errors, setErrors] = useState<FieldErrors>({});

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    const username = String(data.get('username') ?? '')
      .trim()
      .toLowerCase();
    const email = String(data.get('email') ?? '')
      .trim()
      .toLowerCase();
    const bio = String(data.get('bio') ?? '');

    const nextErrors: FieldErrors = {};
    if (!USERNAME_PATTERN.test(username)) {
      nextErrors.username =
        'Username must be 2-30 characters using letters, numbers, dots, or underscores.';
    }
    if (!EMAIL_PATTERN.test(email)) {
      nextErrors.email = 'Enter a valid email address.';
    }
    if (bio.length > BIO_MAX_LENGTH) {
      nextErrors.bio = `Bio must be ${BIO_MAX_LENGTH} characters or fewer.`;
    }

    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) {
      return;
    }

    updateProfile.mutate({ username, email, bio }, { onSuccess: () => onSaved?.() });
  };

  return (
    <div className="mx-auto flex w-full max-w-[56rem] flex-col gap-6 rounded-m border border-border-primary bg-white p-4 shadow-l1 tablet:p-6">
      <form
        onSubmit={handleSubmit}
        onInput={() => {
          updateProfile.reset();
          setErrors({});
        }}
        noValidate
        className="flex flex-col gap-4"
      >
        <h2 className="text-heading-s font-semibold text-content-primary">Edit profile</h2>

        <Input
          label="Username"
          name="username"
          defaultValue={user.username}
          autoComplete="username"
          minLength={2}
          maxLength={30}
          error={errors.username}
        />

        <Input
          label="Email"
          name="email"
          type="email"
          defaultValue={user.email}
          autoComplete="email"
          maxLength={254}
          error={errors.email}
        />

        <div className="flex flex-col gap-1">
          <label htmlFor="edit-profile-bio" className="text-m font-semibold text-content-primary">
            Bio
          </label>
          <textarea
            id="edit-profile-bio"
            name="bio"
            defaultValue={user.bio}
            rows={4}
            maxLength={BIO_MAX_LENGTH}
            aria-invalid={errors.bio !== undefined || undefined}
            onInput={(event) => setBioLength(event.currentTarget.value.length)}
            className={cn(
              'min-h-24 w-full resize-y rounded-s border bg-white px-3 py-2 text-l text-content-primary',
              'focus-visible:outline-2 focus-visible:outline-offset-0 focus-visible:outline-border-focus',
              errors.bio !== undefined ? 'border-border-negative' : 'border-border-primary',
            )}
          />
          <p
            className={cn(
              'text-m',
              errors.bio !== undefined ? 'text-content-negative' : 'text-content-tertiary',
            )}
          >
            {errors.bio ?? `${bioLength}/${BIO_MAX_LENGTH}`}
          </p>
        </div>

        {updateProfile.error !== null ? (
          <p className="text-m text-content-negative" role="alert">
            {updateProfile.error.message}
          </p>
        ) : null}

        <div className="flex justify-end gap-2">
          <Button variant="secondary" size="sm" onClick={onCancel}>
            Cancel
          </Button>
          <Button type="submit" size="sm" loading={updateProfile.isPending}>
            Save
          </Button>
        </div>
      </form>

      <div className="border-t border-border-primary pt-5">
        <ChangePasswordForm />
      </div>
    </div>
  );
};
