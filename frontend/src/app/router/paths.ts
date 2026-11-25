/** Single source of truth for route paths. Never hardcode a path in a component. */
export const paths = {
  home: '/',
  homeAuthed: '/home',
  search: '/search',
  create: '/create',
  messages: '/messages',
  chat: (conversationId: string) => `/messages/${conversationId}`,
  profile: '/profile',
  friends: (userId?: string) =>
    userId === undefined || userId === 'me' ? '/profile/friends' : `/user/${userId}/friends`,
  post: (postId: string) => `/post/${postId}`,
  user: (userId: string) => `/user/${userId}`,
  restaurants: '/restaurants',
  health: '/health',
  healthProgress: '/health/progress',
  healthSettings: '/health/settings',
  login: '/auth/login',
  register: '/auth/register',
  privacy: '/privacy',
  terms: '/terms',
  apiDocs: '/api-docs',
} as const;
