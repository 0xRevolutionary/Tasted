/**
 * PLACEHOLDER: the Social posts contract is not settled.
 *
 * Two shapes are in circulation and they disagree: a flat model in
 * social/posts/models.py, and a nested shape in
 * docs/engineering/architecture/frontend.md:710-720. Only the identifier is
 * modelled until that is resolved.
 */

import type { UserId } from '@/types/user';

export type PostId = string;

export type Post = {
  readonly id: PostId;
  readonly author_id?: UserId;
};
