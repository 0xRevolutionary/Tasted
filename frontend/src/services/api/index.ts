/**
 * The API boundary. Feature hooks import from here; components never do.
 *
 * Each module owns the endpoints of one service. Paths follow the public routing
 * contract in docs/engineering/architecture/communication.md:180-217 and are
 * resolved against `env.apiBaseUrl` by the shared client.
 */

export { ApiError, apiClient, requestData, setUnauthorizedHandler } from './client';
export { authApi } from './auth';
export { healthcareApi } from './healthcare';
export { messagingApi } from './messaging';
export { notificationsApi } from './notifications';
export { ordersApi } from './orders';
export { postsApi } from './posts';
export type { CreatePostRequest, DrfPaginatedList, LikeState, PostsQuery } from './posts';
export { restaurantsApi } from './restaurants';
export type {
  BackendMenuItem,
  BackendRestaurant,
  CreateMenuItemRequest,
  CreateMenuItemResponse,
} from './restaurants';
export { searchApi } from './search';
export type { SearchParams } from './search';
export { uploadsApi, toPublicMediaUrl } from './uploads';
export type { UploadedPostImage } from './uploads';
export { usersApi } from './users';
export type { ChangePasswordRequest } from './users';
