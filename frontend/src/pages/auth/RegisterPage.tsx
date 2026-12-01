import { useState, type FormEvent, type ChangeEvent } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Loader2 } from 'lucide-react';
import { authApi, type RestaurantRegistrationData } from '@/services/api/auth';
import { useAuth } from '@/app/providers/AuthProvider';
import { paths } from '@/app/router/paths';
import { authTokenStore } from '@/lib/auth-token';
import { cn } from '@/lib/cn';
import type { AuthTokens } from '@/types';

interface RestaurantFormState {
  name: string;
  slug: string;
  description: string;
  address: string;
  city: string;
  country: string;
  phone: string;
  email: string;
  opening_hours: string;
}

const INITIAL_RESTAURANT_STATE: RestaurantFormState = {
  name: '',
  slug: '',
  description: '',
  address: '',
  city: '',
  country: '',
  phone: '',
  email: '',
  opening_hours: '',
};

/** Validates HH:MM format (e.g. "08:00", "23:59"). */
const isValidDuration = (value: string): boolean => {
  const trimmed = value.trim();
  if (!trimmed) return true;
  return /^([01]?\d|2[0-3]):[0-5]\d$/.test(trimmed);
};

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const floatingInputClass = cn(
  'peer w-full bg-[#fafafa] border border-[#dbdbdb] rounded-[3px] px-4 pt-5 pb-1.5 text-m text-content-primary',
  'placeholder-transparent',
  'focus:outline-none focus:border-[#8e8e8e]',
  'disabled:opacity-50 disabled:cursor-not-allowed',
);

const floatingLabelClass = cn(
  'absolute left-4 top-3 text-m text-[#8e8e8e] pointer-events-none transition-all duration-200',
  'peer-placeholder-shown:top-3 peer-placeholder-shown:text-m',
  'peer-focus:top-1.5 peer-focus:text-[10px] peer-focus:text-[#8e8e8e]',
  'peer-[&:not(:placeholder-shown)]:top-1.5 peer-[&:not(:placeholder-shown)]:text-[10px] peer-[&:not(:placeholder-shown)]:text-[#8e8e8e]',
);

export const RegisterPage = () => {
  const navigate = useNavigate();
  const { signIn } = useAuth();

  const [username, setUsername] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [role, setRole] = useState<'food_lover' | 'food_business'>('food_lover');
  const [restaurant, setRestaurant] = useState<RestaurantFormState>(INITIAL_RESTAURANT_STATE);
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [registeredTokens, setRegisteredTokens] = useState<AuthTokens | null>(null);

  const isUsernameValid = username.length >= 2;
  const isEmailValid = EMAIL_PATTERN.test(email.trim());
  const isPasswordValid = password.length >= 6 && password.length <= 128;

  // Restaurant validation constraints matching the Django model
  const isRestaurantNameValid = restaurant.name.trim().length > 0 && restaurant.name.length <= 200;
  const isRestaurantEmailValid =
    restaurant.email.trim().length === 0 ||
    (EMAIL_PATTERN.test(restaurant.email.trim()) && restaurant.email.trim().length <= 50);
  const isOpeningHoursValid = isValidDuration(restaurant.opening_hours);

  const isRestaurantValid =
    role !== 'food_business' ||
    (isRestaurantNameValid && isRestaurantEmailValid && isOpeningHoursValid);

  const isFormValid = isUsernameValid && isEmailValid && isPasswordValid && isRestaurantValid;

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

  const handleRestaurantChange = (e: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setRestaurant((prev) => ({
      ...prev,
      [name]: name === 'email' ? value.toLowerCase() : value,
    }));
    if (error) setError(null);
  };

  const buildRestaurantPayload = (): RestaurantRegistrationData => ({
    name: restaurant.name.trim(),
    slug: restaurant.slug.trim() || null,
    description: restaurant.description.trim() || null,
    address: restaurant.address.trim() || null,
    city: restaurant.city.trim() || null,
    country: restaurant.country.trim() || null,
    phone: restaurant.phone.trim() || null,
    email: restaurant.email.trim().toLowerCase() || null,
    opening_hours: restaurant.opening_hours.trim() || null,
  });

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!isFormValid || isLoading) return;

    setIsLoading(true);
    setError(null);

    try {
      const restaurantPayload = role === 'food_business' ? buildRestaurantPayload() : undefined;

      let tokens = registeredTokens;
      if (tokens === null) {
        tokens = await authApi.register({
          username,
          email,
          password,
          role,
          ...(restaurantPayload ? { restaurant: restaurantPayload } : {}),
        });
        setRegisteredTokens(tokens);
      }

      if (role === 'food_business' && restaurantPayload) {
        // The account already exists; keep the user on this page and allow a
        // restaurant-only retry instead of redirecting with no restaurant.
        authTokenStore.set(tokens.access, tokens.refresh);
        try {
          await authApi.createRestaurant(restaurantPayload);
        } catch {
          authTokenStore.clear();
          setError(
            'Your account was created, but the restaurant could not be saved. Fix the restaurant details and submit again.',
          );
          return;
        }
      }

      signIn(tokens.access, tokens.refresh);
      navigate(paths.homeAuthed);
    } catch {
      setError('Registration failed');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="w-full max-h-full overflow-y-auto px-6 py-4 bg-[#fafafa]">
      {/* Logo */}
      <div className="flex justify-center mb-6 overflow-hidden">
        <img src="/tasted.svg" alt="Tasted" className="h-14 w-auto object-contain scale-[5]" />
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
            className={floatingInputClass}
            disabled={isLoading || registeredTokens !== null}
            required
            maxLength={30}
          />
          <label htmlFor="username" className={floatingLabelClass}>
            Username
          </label>
        </div>

        {/* Email Field (User Login Email) */}
        <div className="relative">
          <input
            type="email"
            id="email"
            name="email"
            autoComplete="email"
            value={email}
            onChange={handleEmailChange}
            placeholder=" "
            className={floatingInputClass}
            disabled={isLoading || registeredTokens !== null}
            required
          />
          <label htmlFor="email" className={floatingLabelClass}>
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
            className={cn(floatingInputClass, 'pr-20')}
            disabled={isLoading || registeredTokens !== null}
            required
          />
          <label htmlFor="password" className={floatingLabelClass}>
            Password
          </label>

          {password.length > 0 && (
            <button
              type="button"
              onClick={() => setShowPassword(!showPassword)}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-xs font-medium text-[#8bbbc9] hover:text-[#78aab8] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#8bbbc9] focus-visible:ring-offset-2 focus-visible:ring-offset-white"
              aria-label={showPassword ? 'Hide password' : 'Show password'}
            >
              {showPassword ? 'Hide' : 'Show'}
            </button>
          )}
        </div>

        {/* Role Selection */}
        <div className="relative">
          <select
            id="role"
            name="role"
            value={role}
            onChange={(e) => {
              setRole(e.target.value as 'food_lover' | 'food_business');
              if (error) setError(null);
            }}
            className={cn(floatingInputClass, 'appearance-none')}
            disabled={isLoading || registeredTokens !== null}
            required
          >
            <option value="food_lover">Food Lover</option>
            <option value="food_business">Food Business</option>
          </select>
          <label
            htmlFor="role"
            className="absolute left-4 top-1.5 text-[10px] text-[#8e8e8e] pointer-events-none"
          >
            Account type
          </label>
        </div>

        {/* Dynamic Restaurant Section (displayed right above Sign up when Account type is Restaurant) */}
        {role === 'food_business' && (
          <div className="space-y-3 pt-2 border-t border-[#dbdbdb]">
            <p className="text-xs font-semibold text-[#8e8e8e] uppercase tracking-wide">
              Restaurant details
            </p>

            {/* name (required, max_length=200) */}
            <div className="relative">
              <input
                type="text"
                id="restaurant-name"
                name="name"
                value={restaurant.name}
                onChange={handleRestaurantChange}
                placeholder=" "
                className={floatingInputClass}
                disabled={isLoading}
                required
                maxLength={200}
              />
              <label htmlFor="restaurant-name" className={floatingLabelClass}>
                Restaurant name *
              </label>
            </div>

            {/* slug (optional, max_length=200) */}
            <div className="relative">
              <input
                type="text"
                id="restaurant-slug"
                name="slug"
                value={restaurant.slug}
                onChange={handleRestaurantChange}
                placeholder=" "
                className={floatingInputClass}
                disabled={isLoading}
                maxLength={200}
              />
              <label htmlFor="restaurant-slug" className={floatingLabelClass}>
                Slug
              </label>
            </div>

            {/* description (optional, TextField / textarea) */}
            <div className="relative">
              <textarea
                id="restaurant-description"
                name="description"
                rows={3}
                value={restaurant.description}
                onChange={handleRestaurantChange}
                placeholder=" "
                className={cn(floatingInputClass, 'resize-none')}
                disabled={isLoading}
              />
              <label htmlFor="restaurant-description" className={floatingLabelClass}>
                Description
              </label>
            </div>

            {/* address (optional, max_length=200) */}
            <div className="relative">
              <input
                type="text"
                id="restaurant-address"
                name="address"
                autoComplete="street-address"
                value={restaurant.address}
                onChange={handleRestaurantChange}
                placeholder=" "
                className={floatingInputClass}
                disabled={isLoading}
                maxLength={200}
              />
              <label htmlFor="restaurant-address" className={floatingLabelClass}>
                Address
              </label>
            </div>

            {/* city & country (optional, max_length=200 each) */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div className="relative">
                <input
                  type="text"
                  id="restaurant-city"
                  name="city"
                  autoComplete="address-level2"
                  value={restaurant.city}
                  onChange={handleRestaurantChange}
                  placeholder=" "
                  className={floatingInputClass}
                  disabled={isLoading}
                  maxLength={200}
                />
                <label htmlFor="restaurant-city" className={floatingLabelClass}>
                  City
                </label>
              </div>

              <div className="relative">
                <input
                  type="text"
                  id="restaurant-country"
                  name="country"
                  autoComplete="country-name"
                  value={restaurant.country}
                  onChange={handleRestaurantChange}
                  placeholder=" "
                  className={floatingInputClass}
                  disabled={isLoading}
                  maxLength={200}
                />
                <label htmlFor="restaurant-country" className={floatingLabelClass}>
                  Country
                </label>
              </div>
            </div>

            {/* phone (max_length=20) & opening_hours (TimeField) */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div className="relative">
                <input
                  type="tel"
                  id="restaurant-phone"
                  name="phone"
                  autoComplete="tel"
                  value={restaurant.phone}
                  onChange={handleRestaurantChange}
                  placeholder=" "
                  className={floatingInputClass}
                  disabled={isLoading}
                  maxLength={20}
                />
                <label htmlFor="restaurant-phone" className={floatingLabelClass}>
                  Phone
                </label>
              </div>

              <div className="relative">
                <input
                  type="text"
                  id="restaurant-opening-hours"
                  name="opening_hours"
                  value={restaurant.opening_hours}
                  onChange={handleRestaurantChange}
                  placeholder=" "
                  className={floatingInputClass}
                  disabled={isLoading}
                  maxLength={5}
                  pattern="^([01]?\d|2[0-3]):[0-5]\d$"
                  title="Format: HH:MM (e.g., 08:00, 23:59)"
                />
                <label htmlFor="restaurant-opening-hours" className={floatingLabelClass}>
                  Opening hours (HH:MM)
                </label>
              </div>
            </div>

            {/* email (restaurant contact email, separate from login email, max_length=50) */}
            <div className="relative">
              <input
                type="email"
                id="restaurant-email"
                name="email"
                value={restaurant.email}
                onChange={handleRestaurantChange}
                placeholder=" "
                className={floatingInputClass}
                disabled={isLoading}
                maxLength={50}
              />
              <label htmlFor="restaurant-email" className={floatingLabelClass}>
                Restaurant email
              </label>
            </div>
          </div>
        )}

        {/* Error Message */}
        {error && <div className="text-center text-xs text-[#ed4956] min-h-[18px]">{error}</div>}

        {/* Submit Button */}
        <button
          type="submit"
          disabled={!isFormValid || isLoading}
          className={cn(
            'w-full py-[9px] rounded-[8px] text-m font-bold text-white transition-all duration-200',
            'focus:outline-none focus-visible:ring-2 focus-visible:ring-[#8bbbc9] focus-visible:ring-offset-2',
            isFormValid && !isLoading
              ? 'bg-[#8bbbc9] hover:bg-[#78aab8] active:bg-[#6b9ba9] cursor-pointer'
              : 'bg-[#8bbbc9] opacity-40 cursor-not-allowed pointer-events-none',
          )}
        >
          {isLoading ? (
            <span className="flex items-center justify-center gap-2">
              <Loader2 className="h-4 w-4 animate-spin" />
              {registeredTokens !== null ? 'Saving restaurant' : 'Sign up'}
            </span>
          ) : registeredTokens !== null ? (
            'Create restaurant'
          ) : (
            'Sign up'
          )}
        </button>
      </form>

      <p className="mt-4 text-center text-[0.75rem] leading-5 text-[#8e8e8e]">
        By creating an account, you agree to our{' '}
        <Link
          to={paths.terms}
          className="font-medium whitespace-nowrap text-[#262626] underline decoration-[#8bbbc9] decoration-2 underline-offset-2 hover:text-[#1a1a1a]"
        >
          Terms of Service
        </Link>{' '}
        and{' '}
        <Link
          to={paths.privacy}
          className="font-medium whitespace-nowrap text-[#262626] underline decoration-[#8bbbc9] decoration-2 underline-offset-2 hover:text-[#1a1a1a]"
        >
          Privacy Policy
        </Link>
        .
      </p>

      {/* Bottom Switch Link */}
      <div className="mt-6 py-4 border-t border-[#dbdbdb] text-center text-m text-[#262626]">
        Have an account?{' '}
        <Link
          to={paths.login}
          className="font-semibold text-[#8bbbc9] hover:text-[#78aab8] hover:underline"
        >
          Log in
        </Link>
      </div>
    </div>
  );
};
