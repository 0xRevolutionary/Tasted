import { useAuth } from '@/app/providers/AuthProvider';
import { paths } from '@/app/router/paths';
import { NavLink, useLocation, type NavLinkRenderProps } from 'react-router-dom';

const NAV_ITEMS = [
  { to: paths.homeAuthed, icon: '/home.svg', alt: 'Home', label: 'Home' },
  { to: paths.search, icon: '/search.svg', alt: 'Search', label: 'Search' },
  { to: paths.messages, icon: '/send.svg', alt: 'Messages', label: 'Messages' },
  { to: paths.notifications, icon: '/restaurant.svg', alt: 'Restaurants', label: 'Restaurants' },
] as const;

/**
 * Mobile bottom navigation bar with 5 items: Home, Search, Messages, Restaurants, Profile.
 * Uses SVG icons from /public/ and user avatar for profile.
 */
export const BottomNavigation = () => {
  const { user, customAvatarUrl } = useAuth();
  const location = useLocation();
  const ownProfilePath = user?.id !== undefined ? paths.user(user.id): null;

  const isProfileRoute =
    location.pathname === paths.profile ||
    location.pathname.startsWith(`${paths.profile}/`) ||
    (ownProfilePath !== null &&
     (location.pathname == ownProfilePath ||
      location.pathname === paths.friends(user.id)));

  const avatarSrc = customAvatarUrl || user?.avatarUrl || '/no-profile.svg';

  const navItemClassName = ({ isActive }: NavLinkRenderProps) =>
    [
      'w-14 h-full flex flex-col items-center justify-center rounded-b-xl transition-colors duration-200 cursor-pointer',
      isActive ? 'bg-[#8bbbc9]' : 'bg-transparent hover:bg-[#8bbbc9]/15',
    ].join(' ');

  return (
    <nav
      aria-label="Primary navigation"
      className="fixed inset-x-0 bottom-0 z-40 flex h-16 w-full items-center justify-around border-t border-[#dbdbdb] bg-white px-2 tablet:hidden"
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
                'h-6 w-6 object-contain transition-all duration-200',
                isActive ? 'brightness-0 invert' : '',
              ].join(' ')}
            />
          )}
        </NavLink>
      ))}

      {/* Profile tab — routes directly to /profile */}
      <NavLink
        to={paths.profile}
        className={({ isActive }) =>
          navItemClassName({
            isActive: isActive || isProfileRoute,
            isPending: false,
            isTransitioning: false,
          })
        }
        aria-label="Profile"
      >
        {({ isActive }: NavLinkRenderProps) => {
          const active = isActive || isProfileRoute;
          return (
            <img
              src={avatarSrc}
              alt="Profile"
              className={[
                'h-7 w-7 rounded-full object-cover transition-all duration-200',
                active ? 'ring-2 ring-white' : '',
              ].join(' ')}
              onError={(e) => {
                e.currentTarget.src = '/no-profile.svg';
              }}
            />
          );
        }}
      </NavLink>
    </nav>
  );
};
