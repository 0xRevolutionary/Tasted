import { AppLayout, AuthLayout, PublicLayout } from '@/app/layouts';
import { RequireAuth } from '@/app/router/RequireAuth';
import { RedirectIfAuthenticated } from '@/app/router/RedirectIfAuthenticated';
import { RouteErrorElement } from '@/app/router/RouteErrorElement';
import { HomePage } from '@/pages/HomePage';
import { NotFoundPage } from '@/pages/NotFoundPage';
import { LoginPage } from '@/pages/auth/LoginPage';
import { RegisterPage } from '@/pages/auth/RegisterPage';
import { FeedPage } from '@/pages/feed/FeedPage';
import { SearchPage } from '@/pages/discovery/SearchPage';
import { MessagesPage } from '@/pages/messaging/MessagesPage';
import { ChatPage } from '@/pages/messaging/ChatPage';
import { NotificationsPage } from '@/pages/notifications/NotificationsPage';
import { CreatePostPage } from '@/pages/posts/CreatePostPage';
import { PostDetailPage } from '@/pages/posts/PostDetailPage';
import { RestaurantDetailPage } from '@/pages/restaurants/RestaurantDetailPage';
import { SettingsPage } from '@/pages/settings/SettingsPage';
import { UserFriendsPage } from '@/pages/users/UserFriendsPage';
import { UserProfilePage } from '@/pages/users/UserProfilePage';
import type { RouteObject } from 'react-router-dom';

/**
 * Route tree. Layout is chosen here and nowhere else, so pages never implement
 * their own navigation (docs/engineering/architecture/frontend.md:10).
 *
 * Public routes stay reachable without a session; the rest sit behind
 * RequireAuth. Whether individual content pages are public or authenticated is
 * a product decision (frontend.md:9.1) and can be tightened one route at a time.
 */
export const routes: RouteObject[] = [
  {
    element: (
      <RedirectIfAuthenticated>
        <PublicLayout />
      </RedirectIfAuthenticated>
    ),
    errorElement: <RouteErrorElement />,
    children: [{ index: true, element: <HomePage /> }],
  },
  {
    element: (
      <RedirectIfAuthenticated>
        <AuthLayout />
      </RedirectIfAuthenticated>
    ),
    errorElement: <RouteErrorElement />,
    children: [
      { path: 'auth/login', element: <LoginPage /> },
      { path: 'auth/register', element: <RegisterPage /> },
    ],
  },
  {
    element: (
      <RequireAuth>
        <AppLayout />
      </RequireAuth>
    ),
    errorElement: <RouteErrorElement />,
    children: [
      { path: 'home', element: <FeedPage /> },
      { path: 'search', element: <SearchPage /> },
      { path: 'profile', element: <UserProfilePage /> },
      { path: 'profile/friends', element: <UserFriendsPage /> },
      { path: 'post/:postId', element: <PostDetailPage /> },
      { path: 'user/:userId', element: <UserProfilePage /> },
      { path: 'user/:userId/friends', element: <UserFriendsPage /> },
      { path: 'restaurant/:restaurantId', element: <RestaurantDetailPage /> },
      { path: 'create', element: <CreatePostPage /> },
      { path: 'messages', element: <MessagesPage /> },
      { path: 'messages/:conversationId', element: <ChatPage /> },
      { path: 'notifications', element: <NotificationsPage /> },
      { path: 'settings', element: <SettingsPage /> },
    ],
  },
  { path: '*', element: <NotFoundPage /> },
];
