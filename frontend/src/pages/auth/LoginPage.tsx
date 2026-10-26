import { useState, type FormEvent, type ChangeEvent } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Loader2 } from 'lucide-react';
import { authApi } from '@/services/api/auth';
import { useAuth } from '@/app/providers/AuthProvider';
import { paths } from '@/app/router/paths';
import { cn } from '@/lib/cn';

export const LoginPage = () => {
  const navigate = useNavigate();
  const { signIn } = useAuth();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const isEmailValid = email.length > 0 && email.includes('@');
  const isPasswordValid = password.length >= 6;
  const isFormValid = isEmailValid && isPasswordValid;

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
      const { access, refresh } = await authApi.login({ email, password });
      signIn(access, refresh);
      navigate(paths.home);
    } catch (err) {
      if (err instanceof Error) {
        setError(err.message);
      } else {
        setError('Invalid credentials. Please try again.');
      }
    } finally {
      setIsLoading(false);
    }
  };

  const handleForgotPassword = (e: React.MouseEvent<HTMLButtonElement>) => {
    e.preventDefault();
    alert('Forgot password flow not implemented yet');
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

      {/* Login Form */}
      <form onSubmit={handleSubmit} noValidate className="w-full space-y-4">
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
            Phone number, username, or email
          </label>
        </div>

        {/* Password Field */}
        <div className="relative">
          <input
            type={showPassword ? 'text' : 'password'}
            id="password"
            name="password"
            autoComplete="current-password"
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
              Log in
            </span>
          ) : (
            'Log in'
          )}
        </button>

        {/* Divider */}
        <div className="relative my-6">
          <div className="absolute inset-0 flex items-center">
            <div className="w-full border-t border-[#dbdbdb]" />
          </div>
          <div className="relative flex justify-center text-sm">
            <span className="bg-[#fafafa] px-2 text-[#737373] font-semibold">OR</span>
          </div>
        </div>

        {/* Forgot Password */}
        <div className="text-center">
          <button
            type="button"
            onClick={handleForgotPassword}
            className="text-sm text-[#00376b] hover:underline font-medium"
          >
            Forgot password?
          </button>
        </div>
      </form>

      {/* Bottom Switch Link */}
      <div className="mt-6 py-4 border-t border-[#dbdbdb] text-center text-sm text-[#262626]">
        Don&apos;t have an account?{' '}
        <Link
          to={paths.register}
          className="font-semibold text-[#0095f6] hover:underline"
        >
          Sign up
        </Link>
      </div>
    </div>
  );
};
