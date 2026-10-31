import { useAuth } from '@/app/providers/AuthProvider';
import { paths } from '@/app/router/paths';
import { NavLink, type NavLinkRenderProps } from 'react-router-dom';
import { useState } from 'react';
import {
  Star,
  Heart,
  Settings,
  LogOut,
  FileText,
} from 'lucide-react';
import { UserProfileSidebar } from '@/components/ui';

const NAV_ITEMS = [
  { to: paths.homeAuthed, icon: '/home.svg', alt: 'Home', label: 'Home' },
  { to: paths.search, icon: '/search.svg', alt: 'Search', label: 'Search' },
  { to: paths.messages, icon: '/send.svg', alt: 'Messages', label: 'Messages' },
  { to: paths.discover, icon: '/restaurant.svg', alt: 'Restaurants', label: 'Restaurants' },
] as const;

const PROFILE_NAV_ITEMS = [
  {
    label: 'My posts',
    href: '#posts',
    icon: <FileText className="h-full w-full" />,
  },
  {
    label: 'Reviews',
    href: '#reviews',
    icon: <Star className="h-full w-full" />,
  },
  {
    label: 'Favorite items',
    href: '#favorites',
    icon: <Heart className="h-full w-full" />,
  },
  {
    label: 'Settings',
    href: '#settings',
    icon: <Settings className="h-full w-full" />,
    isSeparator: true,
  },
];

const LOGOUT_ITEM = {
  label: 'Log out',
  icon: <LogOut className="h-full w-full" />,
  onClick: () => alert('Logging out...'),
};

const navItemBaseClassName =
  'w-14 h-full flex flex-col items-center justify-center rounded-b-xl transition-colors duration-200 cursor-pointer';

/**
 * Mobile bottom navigation bar with 5 items: Home, Search, Messages, Restaurants, Profile.
 * Uses SVG icons from /public/ and user avatar for profile.
 * Clicking profile opens a sidebar with user info and navigation options.
 */
export const BottomNavigation = () => {
  const { user } = useAuth();
  const [isProfileOpen, setIsProfileOpen] = useState(false);

  const navItemClassName = ({ isActive }: NavLinkRenderProps) => [
    navItemBaseClassName,
    isActive
      ? 'bg-[#8bbbc9]'
      : 'bg-transparent hover:bg-[#8bbbc9]/15',
  ].join(' ');

  return (
    <>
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

        {/* Profile tab - opens sidebar instead of navigating */}
        <button
          type="button"
          onClick={() => setIsProfileOpen(true)}
          className={`${navItemBaseClassName} bg-transparent hover:bg-[#8bbbc9]/15`}
          aria-label="Profile"
          aria-expanded={isProfileOpen}
          aria-controls="user-profile-sidebar"
        >
          <img
            src={user?.avatarUrl || '/no-profile.svg'}
            alt="Profile"
            className="w-7 h-7 rounded-full object-cover transition-all duration-200"
          />
        </button>
      </nav>

      {/* User Profile Sidebar */}
      <UserProfileSidebar
        user={{
          name: user?.username ?? 'Guest',
          email: user?.email ?? '',
          avatarUrl: user?.avatarUrl || '/no-profile.svg',
        }}
        navItems={PROFILE_NAV_ITEMS}
        logoutItem={LOGOUT_ITEM}
        isOpen={isProfileOpen}
        onClose={() => setIsProfileOpen(false)}
      />
    </>
  );
};
