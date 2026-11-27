import type {
  ApiEnvelope,
  MenuItemId,
  PageQuery,
  Post,
  PostId,
  RestaurantId,
  UserId,
  CommentId,
  PostComment,
} from '@/types';
import { apiClient } from './client';

export type PostsQuery = PageQuery & {
  readonly user_id?: UserId;
  readonly restaurant_id?: RestaurantId;
};

export type CreatePostRequest = {
  readonly restaurant_id: RestaurantId;
  readonly menu_item_id?: MenuItemId | null;
  readonly rating?: number | null;
  readonly caption: string;
  readonly photo_url: string;
};

export type LikeState = {
  readonly is_liked: boolean;
  readonly likes_count: number;
};

export type DrfPaginatedList<T> = {
  readonly count?: number;
  readonly next?: string | null;
  readonly previous?: string | null;
  readonly results: readonly T[];
};

const unwrapPostsList = (
  payload: ApiEnvelope<readonly Post[]> | DrfPaginatedList<Post> | readonly Post[],
): readonly Post[] => {
  if (Array.isArray(payload)) {
    return payload;
  }
  if (typeof payload === 'object' && payload !== null) {
    if ('results' in payload && Array.isArray(payload.results)) {
      return payload.results;
    }
    if ('data' in payload && Array.isArray(payload.data)) {
      return payload.data;
    }
  }
  return [];
};

export const postsApi = {
  async getPost(postId: PostId): Promise<Post> {
    const response = await apiClient.get<ApiEnvelope<Post> | Post>(`/api/social/posts/${postId}/`);
    const body = response.data;
    if (typeof body === 'object' && body !== null && 'data' in body && body.data !== undefined) {
      return body.data;
    }
    return body as Post;
  },

  async getPosts(query?: PostsQuery): Promise<readonly Post[]> {
    const response = await apiClient.get<
      ApiEnvelope<readonly Post[]> | DrfPaginatedList<Post> | readonly Post[]
    >('/api/social/posts/', { params: query });
    return unwrapPostsList(response.data);
  },

  async getPostsPage(query?: PostsQuery): Promise<DrfPaginatedList<Post>> {
    const response = await apiClient.get<ApiEnvelope<readonly Post[]> | DrfPaginatedList<Post>>(
      '/api/social/posts/',
      { params: query },
    );
    return response.data as DrfPaginatedList<Post>;
  },

  async getUserPosts(userId: UserId, query?: PageQuery): Promise<readonly Post[]> {
    return this.getPosts({ ...query, user_id: userId });
  },

  async createPost(payload: CreatePostRequest): Promise<Post> {
    const response = await apiClient.post<Post>('/api/social/posts/', payload);
    return response.data;
  },

  async deletePost(postId: PostId): Promise<void> {
    await apiClient.delete<void>(`/api/social/posts/${postId}/`);
  },
  
  async likePost(postId: PostId): Promise<LikeState> {
    const response = await apiClient.post<LikeState>(`/api/social/posts/${postId}/like/`);
    return response.data;
  },

  async unlikePost(postId: PostId): Promise<LikeState> {
    const response = await apiClient.delete<LikeState>(`/api/social/posts/${postId}/like/`);
    return response.data;
  },

  async getCommentsPage(postId: PostId, page: number): Promise<DrfPaginatedList<PostComment>> {
    const response = await apiClient.get<DrfPaginatedList<PostComment>>('/api/social/comments/', { params: { post: postId, page } });
    return response.data;
  },

  async createComment(postId: PostId, text: string): Promise<PostComment> {
    const response = await apiClient.post<PostComment>('/api/social/comments/', { post: postId, text });
    return response.data;
  },
  async deleteComment(commentId: CommentId): Promise<void> {
    await apiClient.delete<void>(`/api/social/comments/${commentId}/`);
  },
};
