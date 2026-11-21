import { useAuth } from '@/app/providers/AuthProvider';
import { navItems } from '@/app/router/nav-items';
import { paths } from '@/app/router/paths';
import { Icon } from '@/components/ui';
import { NavLink, useLocation, type NavLinkRenderProps } from 'react-router-dom';

/**
 * Mobile bottom navigation. Items and icons come from the shared `navItems`
 * source so mobile and sidebar navigation stay in sync. The Profile tab keeps
 * the user's avatar instead of the generic profile icon.
 */
export const BottomNavigation = () => {
  const { user, customAvatarUrl } = useAuth();
  const location = useLocation();
  const ownProfilePath = user?.id !== undefined ? paths.user(user.id) : null;

  const isProfileRoute =
    location.pathname === paths.profile ||
    location.pathname.startsWith(`${paths.profile}/`) ||
    (ownProfilePath !== null &&
      (location.pathname === ownProfilePath || location.pathname === paths.friends(user?.id)));

  const avatarSrc = customAvatarUrl || user?.avatarUrl || '/no-profile.svg';

  const navItemClassName = ({ isActive }: NavLinkRenderProps) =>
    [
      'w-14 h-full flex flex-col items-center justify-center rounded-b-xl transition-colors duration-200 cursor-pointer',
      isActive ? 'bg-[#8bbbc9] text-white' : 'bg-transparent text-[#1a1a1a] hover:bg-[#8bbbc9]/15',
    ].join(' ');

  return (
    <nav
      aria-label="Primary navigation"
      className="fixed inset-x-0 bottom-0 z-40 flex h-16 w-full items-center justify-around border-t border-[#dbdbdb] bg-white px-2 tablet:hidden"
    >
      {navItems
        .filter((item) => item.desktopOnly !== true)
        .map(({ to, icon, label, end }) => {
          const isProfile = to === paths.profile;

          return (
            <NavLink
              key={to}
              to={to}
              end={end}
              className={({ isActive }) =>
                navItemClassName({
                  isActive: isActive || (isProfile && isProfileRoute),
                  isPending: false,
                  isTransitioning: false,
                })
              }
              aria-label={label}
            >
              {({ isActive }) => {
                const active = isActive || (isProfile && isProfileRoute);

                return isProfile ? (
                  <img
                    src={avatarSrc}
                    alt=""
                    className={[
                      'h-7 w-7 rounded-full object-cover transition-all duration-200',
                      active ? 'ring-2 ring-white' : '',
                    ].join(' ')}
                    onError={(e) => {
                      e.currentTarget.src = '/no-profile.svg';
                    }}
                  />
                ) : (
                  <Icon icon={icon} size="lg" />
                );
              }}
            </NavLink>
          );
        })}
    </nav>
  );
};
