import { useAuth } from '@/app/providers/AuthProvider';
import { paths } from '@/app/router/paths';
import { NavLink, type NavLinkRenderProps } from 'react-router-dom';

const NAV_ITEMS = [
  { to: paths.homeAuthed, icon: '/home.svg', alt: 'Home', label: 'Home' },
  { to: paths.search, icon: '/search.svg', alt: 'Search', label: 'Search' },
  { to: paths.messages, icon: '/send.svg', alt: 'Messages', label: 'Messages' },
  { to: paths.discover, icon: '/restaurant.svg', alt: 'Restaurants', label: 'Restaurants' },
] as const;

/**
 * Mobile bottom navigation bar with 5 items: Home, Search, Messages, Restaurants, Profile.
 * Uses SVG icons from /public/ and user avatar for profile.
 */
export const BottomNavigation = () => {
  const { user } = useAuth();

  const profilePath = paths.user(user?.id ?? 'me');

  const navItemClassName = ({ isActive }: NavLinkRenderProps) => [
    'w-14 h-full flex flex-col items-center justify-center rounded-b-xl transition-colors duration-200 cursor-pointer',
    isActive
      ? 'bg-[#8bbbc9]'
      : 'bg-transparent hover:bg-[#8bbbc9]/15',
  ].join(' ');

  return (
    <nav
      aria-label="Primary navigation"
      className="fixed inset-x-0 bottom-0 z-40 flex items-center justify-around w-full h-16 bg-white border-t border-[#dbdbdb] px-2 tablet:hidden"
    >
      {NAV_ITEMS.map(({ to, icon, alt, label }) => (
        <NavLink
          key={to}
          to={to}
          end={to === paths.homeAuthed}
          className={navItemClassName}
          aria-label={label}
        >
          {({ isActive }: NavLinkRenderProps) => (
            <img
              src={icon}
              alt={alt}
              className={[
                'w-6 h-6 object-contain transition-all duration-200',
                isActive ? 'brightness-0 invert' : '',
              ].join(' ')}
            />
          )}
        </NavLink>
      ))}

      {/* Profile tab */}
      <NavLink
        to={profilePath}
        end
        className={navItemClassName}
        aria-label="Profile"
      >
        {({ isActive }: NavLinkRenderProps) => (
          <img
            src={user?.avatarUrl || '/no-profile.svg'}
            alt="Profile"
            className={[
              'w-7 h-7 rounded-full object-cover transition-all duration-200',
              isActive ? 'ring-2 ring-white' : '',
            ].join(' ')}
          />
        )}
      </NavLink>
    </nav>
  );
};