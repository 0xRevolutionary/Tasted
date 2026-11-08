import type { PostCardProps } from './components/PostCard';

export const CREATED_POSTS_STORAGE_KEY = 'tasted.created-posts';

export const readStoredPosts = (): PostCardProps[] => {
  try {
    const raw = localStorage.getItem(CREATED_POSTS_STORAGE_KEY);
    return raw ? (JSON.parse(raw) as PostCardProps[]) : [];
  } catch {
    return [];
  }
};

export const saveStoredPost = (newPost: PostCardProps): void => {
  try {
    const existing = readStoredPosts();
    localStorage.setItem(
      CREATED_POSTS_STORAGE_KEY,
      JSON.stringify([newPost, ...existing]),
    );
  } catch {
    // Ignore storage quota or private-mode errors
  }
};
