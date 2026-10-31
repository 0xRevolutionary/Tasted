import { type ReactNode } from 'react';
import { cn } from '@/lib/cn';

export interface NavItem {
  label: string;
  href: string;
  icon: ReactNode;
  isSeparator?: boolean;
}

export interface LogoutItem {
  label: string;
  icon: ReactNode;
  onClick: () => void;
}

export interface UserProfileSidebarProps {
  user: {
    name: string;
    email: string;
    avatarUrl: string;
  };
  navItems: NavItem[];
  logoutItem: LogoutItem;
  isOpen: boolean;
  onClose: () => void;
}

/**
 * User profile sidebar with navigation items and logout option.
 * Renders as a sheet from the right on mobile with backdrop blur.
 */
export const UserProfileSidebar = ({
  user,
  navItems,
  logoutItem,
  isOpen,
  onClose,
}: UserProfileSidebarProps) => {
  if (!isOpen) return null;

  return (
    <>
      {/* Backdrop with blur */}
      <div
        className="fixed inset-0 z-50 bg-black/30 backdrop-blur-sm"
        onClick={onClose}
        aria-hidden="true"
      />

      {/* Sidebar panel */}
      <aside
        className="fixed right-0 top-0 z-50 w-full max-w-sm h-dvh bg-white flex flex-col shadow-xl"
        role="dialog"
        aria-modal="true"
        aria-label="User profile"
      >
        {/* Header with user info */}
        <div className="flex flex-col items-center p-6 border-b border-gray-100">
          <img
            src={user.avatarUrl || '/no-profile.svg'}
            alt={`${user.name}'s avatar`}
            className="w-20 h-20 rounded-full object-cover mb-4"
            onError={(e) => {
              e.currentTarget.src = '/no-profile.svg';
            }}
          />
          <h2 className="text-xl font-semibold text-gray-900">{user.name}</h2>
          <p className="text-sm text-gray-500">{user.email}</p>
        </div>

        {/* Navigation items */}
        <nav className="flex-1 overflow-y-auto py-4">
          <ul className="space-y-1 px-4">
            {navItems.map((item, index) => (
              <li key={item.href}>
                {item.isSeparator && index > 0 && (
                  <hr className="my-3 border-gray-100" />
                )}
                <a
                  href={item.href}
                  className={cn(
                    'flex items-center gap-3 px-3 py-3 rounded-lg',
                    'text-gray-700 hover:bg-gray-50 hover:text-gray-900',
                    'transition-colors duration-150'
                  )}
                  onClick={onClose}
                >
                  <span className="flex h-5 w-5 items-center justify-center text-gray-500">
                    {item.icon}
                  </span>
                  <span className="font-medium">{item.label}</span>
                </a>
              </li>
            ))}
          </ul>
        </nav>

        {/* Logout item */}
        <div className="p-4 border-t border-gray-100">
          <button
            onClick={() => {
              logoutItem.onClick();
              onClose();
            }}
            className={cn(
              'flex items-center gap-3 w-full px-3 py-3 rounded-lg',
              'text-red-600 hover:bg-red-50',
              'transition-colors duration-150'
            )}
          >
            <span className="flex h-5 w-5 items-center justify-center">
              {logoutItem.icon}
            </span>
            <span className="font-medium">{logoutItem.label}</span>
          </button>
        </div>
      </aside>
    </>
  );
};