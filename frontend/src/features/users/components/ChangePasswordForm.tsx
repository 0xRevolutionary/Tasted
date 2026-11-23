import { Button, Input } from '@/components/ui';
import { useState, type FormEvent } from 'react';
import { useChangePassword } from '../hooks/useChangePassword';

const PASSWORD_MIN_LENGTH = 6;
const PASSWORD_MAX_LENGTH = 128;

export const ChangePasswordForm = () => {
  const changePassword = useChangePassword();
  const [passwordError, setPasswordError] = useState<string | null>(null);

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const form = event.currentTarget;
    const data = new FormData(form);
    const newPassword = String(data.get('new_password') ?? '');
    const confirmation = String(data.get('confirm_password') ?? '');

    if (newPassword.length < PASSWORD_MIN_LENGTH || newPassword.length > PASSWORD_MAX_LENGTH) {
      setPasswordError(
        `Password must be between ${PASSWORD_MIN_LENGTH} and ${PASSWORD_MAX_LENGTH} characters.`,
      );
      return;
    }

    if (newPassword !== confirmation) {
      setPasswordError('Passwords do not match.');
      return;
    }

    setPasswordError(null);
    changePassword.mutate(
      {
        oldPassword: String(data.get('old_password') ?? ''),
        newPassword,
      },
      { onSuccess: () => form.reset() },
    );
  };

  const errorMessage = passwordError ?? changePassword.error?.message ?? null;

  return (
    <form
      onSubmit={handleSubmit}
      onInput={() => {
        changePassword.reset();
        setPasswordError(null);
      }}
      className="flex flex-col gap-4"
    >
      <h3 className="text-heading-s font-semibold text-content-primary">Change password</h3>

      <Input
        label="Current password"
        name="old_password"
        type="password"
        autoComplete="current-password"
      />

      <div className="grid gap-4 sm:grid-cols-2">
        <Input
          label="New password"
          name="new_password"
          type="password"
          autoComplete="new-password"
        />

        <Input
          label="Confirm new password"
          name="confirm_password"
          type="password"
          autoComplete="new-password"
        />
      </div>

      {errorMessage !== null ? (
        <p className="text-m text-content-negative" role="alert">
          {errorMessage}
        </p>
      ) : null}

      {changePassword.isSuccess ? (
        <p className="text-m text-content-positive" role="status">
          Password changed successfully.
        </p>
      ) : null}

      <div className="flex justify-end">
        <Button type="submit" size="sm" loading={changePassword.isPending}>
          Update password
        </Button>
      </div>
    </form>
  );
};
