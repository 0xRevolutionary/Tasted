/**
 * Post endpoints, owned by the Social service.
 *
 * PLACEHOLDER: see docs/engineering/architecture/communication.md:487-503.
 * Writes are intentionally absent; the first vertical slice defines them.
 */

import type { ApiEnvelope, PageQuery, Post, PostId } from '@/types';
import { apiClient, requestData } from './client';

export const postsApi = {
  getPost(postId: PostId) {
    return requestData(apiClient.get<ApiEnvelope<Post>>(`/api/posts/${postId}`));
  },

  getPosts(query?: PageQuery) {
    return requestData(
      apiClient.get<ApiEnvelope<readonly Post[]>>('/api/posts', { params: query }),
    );
  },
};
