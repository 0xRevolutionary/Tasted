/** Single source of truth for route paths. Never hardcode a path in a component. */
export const paths = {
  home: '/',
  homeAuthed: '/home',
  search: '/search',
  create: '/create',
  messages: '/messages',
  chat: (conversationId: string) => `/messages/${conversationId}`,
  notifications: '/notifications',
  profile: '/profile',
  friends: (userId?: string) =>
    userId === undefined || userId === 'me' ? '/profile/friends' : `/user/${userId}/friends`,
  settings: '/settings',
  post: (postId: string) => `/post/${postId}`,
  user: (userId: string) => `/user/${userId}`,
  restaurants: '/restaurants',
  restaurant: (restaurantId: string) => `/restaurant/${restaurantId}`,
  login: '/auth/login',
  register: '/auth/register',
  privacy: '/privacy',
  terms: '/terms',
} as const;
