import { useState, type FormEvent, type ChangeEvent } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Loader2 } from 'lucide-react';
import { authApi } from '@/services/api/auth';
import { useAuth } from '@/app/providers/AuthProvider';
import { paths } from '@/app/router/paths';
import { cn } from '@/lib/cn';

export const RegisterPage = () => {
  const navigate = useNavigate();
  const { signIn } = useAuth();

  const [username, setUsername] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [role, setRole] = useState<'food_lover' | 'restaurant'>('food_lover');
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const isUsernameValid = username.length >= 2;
  const isEmailValid = email.length > 0 && email.includes('@');
  const isPasswordValid = password.length >= 6;
  const isFormValid = isUsernameValid && isEmailValid && isPasswordValid;

  const handleUsernameChange = (e: ChangeEvent<HTMLInputElement>) => {
    setUsername(e.target.value.toLowerCase().replace(/[^a-z0-9_.]/g, ''));
    if (error) setError(null);
  };

  const handleEmailChange = (e: ChangeEvent<HTMLInputElement>) => {
    setEmail(e.target.value.toLowerCase());
    if (error) setError(null);
  };

  const handlePasswordChange = (e: ChangeEvent<HTMLInputElement>) => {
    setPassword(e.target.value);
    if (error) setError(null);
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!isFormValid || isLoading) return;

    setIsLoading(true);
    setError(null);

    try {
      const { access, refresh } = await authApi.register({ username, email, password, role });
      signIn(access, refresh);
      navigate(paths.home);
    } catch (err) {
      if (err instanceof Error) {
        setError(err.message);
      } else {
        setError('Registration failed. Please try again.');
      }
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-dvh flex flex-col justify-center w-full px-6 py-8 bg-[#fafafa]">
        {/* Logo */}
        <div className="flex justify-center mb-10 overflow-hidden">
          <img
          src="/tasted.svg"
          alt="Tasted"
          className="h-14 w-auto object-contain scale-[5]"
        />
      </div>
      {/* Register Form */}
      <form onSubmit={handleSubmit} noValidate className="w-full space-y-4">
        {/* Username Field */}
        <div className="relative">
          <input
            type="text"
            id="username"
            name="username"
            autoComplete="username"
            value={username}
            onChange={handleUsernameChange}
            placeholder=" "
            className={cn(
              'peer w-full bg-[#fafafa] border border-[#dbdbdb] rounded-[3px] px-4 pt-5 pb-1.5 text-sm text-black',
              'placeholder-transparent',
              'focus:outline-none focus:border-[#8e8e8e]',
              'disabled:opacity-50 disabled:cursor-not-allowed'
            )}
            disabled={isLoading}
            required
            maxLength={30}
          />
          <label
            htmlFor="username"
            className={cn(
              'absolute left-4 top-3 text-sm text-[#8e8e8e] pointer-events-none transition-all duration-200',
              'peer-placeholder-shown:top-3 peer-placeholder-shown:text-sm',
              'peer-focus:top-1.5 peer-focus:text-[10px] peer-focus:text-[#8e8e8e]',
              'peer-[&:not(:placeholder-shown)]:top-1.5 peer-[&:not(:placeholder-shown)]:text-[10px] peer-[&:not(:placeholder-shown)]:text-[#8e8e8e]'
            )}
          >
            Username
          </label>
        </div>

        {/* Email Field */}
        <div className="relative">
          <input
            type="email"
            id="email"
            name="email"
            autoComplete="email"
            value={email}
            onChange={handleEmailChange}
            placeholder=" "
            className={cn(
              'peer w-full bg-[#fafafa] border border-[#dbdbdb] rounded-[3px] px-4 pt-5 pb-1.5 text-sm text-black',
              'placeholder-transparent',
              'focus:outline-none focus:border-[#8e8e8e]',
              'disabled:opacity-50 disabled:cursor-not-allowed'
            )}
            disabled={isLoading}
            required
          />
          <label
            htmlFor="email"
            className={cn(
              'absolute left-4 top-3 text-sm text-[#8e8e8e] pointer-events-none transition-all duration-200',
              'peer-placeholder-shown:top-3 peer-placeholder-shown:text-sm',
              'peer-focus:top-1.5 peer-focus:text-[10px] peer-focus:text-[#8e8e8e]',
              'peer-[&:not(:placeholder-shown)]:top-1.5 peer-[&:not(:placeholder-shown)]:text-[10px] peer-[&:not(:placeholder-shown)]:text-[#8e8e8e]'
            )}
          >
            Email
          </label>
        </div>

        {/* Password Field */}
        <div className="relative">
          <input
            type={showPassword ? 'text' : 'password'}
            id="password"
            name="password"
            autoComplete="new-password"
            value={password}
            onChange={handlePasswordChange}
            placeholder=" "
            className={cn(
              'peer w-full bg-[#fafafa] border border-[#dbdbdb] rounded-[3px] px-4 pt-5 pb-1.5 pr-20 text-sm text-black',
              'placeholder-transparent',
              'focus:outline-none focus:border-[#8e8e8e]',
              'disabled:opacity-50 disabled:cursor-not-allowed'
            )}
            disabled={isLoading}
            required
            minLength={6}
          />
          <label
            htmlFor="password"
            className={cn(
              'absolute left-4 top-3 text-sm text-[#8e8e8e] pointer-events-none transition-all duration-200',
              'peer-placeholder-shown:top-3 peer-placeholder-shown:text-sm',
              'peer-focus:top-1.5 peer-focus:text-[10px] peer-focus:text-[#8e8e8e]',
              'peer-[&:not(:placeholder-shown)]:top-1.5 peer-[&:not(:placeholder-shown)]:text-[10px] peer-[&:not(:placeholder-shown)]:text-[#8e8e8e]'
            )}
          >
            Password
          </label>

          {password.length > 0 && (
            <button
              type="button"
              onClick={() => setShowPassword(!showPassword)}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-xs font-medium text-[#0095f6] hover:text-[#1877f2] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#0095f6] focus-visible:ring-offset-2 focus-visible:ring-offset-white"
              aria-label={showPassword ? 'Hide password' : 'Show password'}
            >
              {showPassword ? 'Hide' : 'Show'}
            </button>
          )}
        </div>

        {/* Role Selection - Fixed label overlap */}
        <div className="relative">
          <select
            id="role"
            name="role"
            value={role}
            onChange={(e) => setRole(e.target.value as 'food_lover' | 'restaurant')}
            className={cn(
              'peer w-full bg-[#fafafa] border border-[#dbdbdb] rounded-[3px] px-4 pt-5 pb-1.5 text-sm text-black appearance-none',
              'focus:outline-none focus:border-[#8e8e8e]',
              'disabled:opacity-50 disabled:cursor-not-allowed'
            )}
            disabled={isLoading}
            required
          >
            <option value="food_lover">Food Lover</option>
            <option value="restaurant">Restaurant</option>
          </select>
          <label
            htmlFor="role"
            className={cn(
              'absolute left-4 top-1.5 text-[10px] text-[#8e8e8e] pointer-events-none'
            )}
          >
            Account type
          </label>
        </div>

        {/* Error Message */}
        {error && (
          <div className="text-center text-xs text-[#ed4956] min-h-[18px]">
            {error}
          </div>
        )}

        {/* Submit Button */}
        <button
          type="submit"
          disabled={!isFormValid || isLoading}
          className={cn(
            'w-full py-[9px] rounded-[8px] text-sm font-bold text-white transition-colors',
            'focus:outline-none focus-visible:ring-2 focus-visible:ring-[#0095f6] focus-visible:ring-offset-2',
            isFormValid && !isLoading
              ? 'bg-[#0095f6] hover:bg-[#1877f2] cursor-pointer'
              : 'bg-[#0095f6] opacity-30 cursor-not-allowed pointer-events-none'
          )}
        >
          {isLoading ? (
            <span className="flex items-center justify-center gap-2">
              <Loader2 className="h-4 w-4 animate-spin" />
              Sign up
            </span>
          ) : (
            'Sign up'
          )}
        </button>
      </form>

      {/* Bottom Switch Link */}
      <div className="mt-6 py-4 border-t border-[#dbdbdb] text-center text-sm text-[#262626]">
        Have an account?{' '}
        <Link
          to={paths.login}
          className="font-semibold text-[#0095f6] hover:underline"
        >
          Log in
        </Link>
      </div>
    </div>
  );
};
