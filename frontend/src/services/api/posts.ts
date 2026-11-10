/**
 * Post endpoints, owned by the Social service.
 *
 * Supports both the documented `{ data, meta }` envelope and the bare array
 * returned by the DRF ModelViewSet in social/posts/views.py.
 */

import type { ApiEnvelope, PageQuery, Post, PostId, UserId } from '@/types';
import { apiClient, requestData } from './client';

export type PostsQuery = PageQuery & {
  readonly user_id?: UserId;
  readonly author_id?: UserId;
};

const unwrapPostsList = (
  payload: ApiEnvelope<readonly Post[]> | readonly Post[],
): readonly Post[] => {
  if (Array.isArray(payload)) {
    return payload;
  }
  if (
    typeof payload === 'object' &&
    payload !== null &&
    'data' in payload &&
    Array.isArray(payload.data)
  ) {
    return payload.data;
  }
  return [];
};

export const postsApi = {
  getPost(postId: PostId) {
    return requestData(apiClient.get<ApiEnvelope<Post>>(`/api/posts/${postId}`));
  },

  async getPosts(query?: PostsQuery): Promise<readonly Post[]> {
    const response = await apiClient.get<ApiEnvelope<readonly Post[]> | readonly Post[]>(
      '/api/posts/',
      { params: query },
    );
    return unwrapPostsList(response.data);
  },

  async getUserPosts(userId: UserId, query?: PageQuery): Promise<readonly Post[]> {
    const posts = await this.getPosts({ ...query, user_id: userId });
    return posts.filter((post) => {
      const ownerId = post.user_id ?? post.author_id;
      return ownerId === undefined || String(ownerId) === String(userId);
    });
  },
};
