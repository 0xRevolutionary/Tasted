import { useState, type ChangeEvent, type FormEvent } from 'react';
import { useNavigate } from 'react-router-dom';
import { ImagePlus, X } from 'lucide-react';
import { useAuth } from '@/app/providers/AuthProvider';
import { paths } from '@/app/router/paths';
import type { PostCardProps } from '@/features/posts';

export const CREATED_POSTS_STORAGE_KEY = 'tasted.created-posts';

export const readStoredPosts = (): PostCardProps[] => {
  try {
    const raw = localStorage.getItem(CREATED_POSTS_STORAGE_KEY);
    return raw ? (JSON.parse(raw) as PostCardProps[]) : [];
  } catch {
    return [];
  }
};

export const CreatePostPage = () => {
  const navigate = useNavigate();
  const { user, customAvatarUrl } = useAuth();

  const [photoUrl, setPhotoUrl] = useState('');
  const [caption, setCaption] = useState('');
  const [location, setLocation] = useState('');
  const [error, setError] = useState<string | null>(null);

  // Automatically determine role from the authenticated user's account type
  const authorRole = user?.role === 'food_business' ? 'restaurant' : 'food_lover';

  const handleImageFileChange = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setPhotoUrl(reader.result);
        setError(null);
      }
    };
    reader.readAsDataURL(file);
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();

    if (!photoUrl.trim()) {
      setError('Please select a photo for your post.');
      return;
    }

    const newPost: PostCardProps = {
      id: `post-${Date.now()}`,
      authorId: user?.id,
      authorName: user?.username || (authorRole === 'restaurant' ? 'Restaurant' : 'User'),
      authorAvatarUrl: customAvatarUrl ?? user?.avatarUrl,
      location: location.trim() || undefined,
      authorRole,
      photoUrl: photoUrl.trim(),
      caption: caption.trim() || undefined,
      likesCount: 0,
      commentsCount: 0,
      rating: 0,
    };

    try {
      const existing = readStoredPosts();
      localStorage.setItem(
        CREATED_POSTS_STORAGE_KEY,
        JSON.stringify([newPost, ...existing])
      );
    } catch {
      // Ignore storage quota errors
    }

    navigate(paths.discover);
  };

  return (
    <div className="mx-auto w-full max-w-[470px] py-6 px-4">
      <div className="overflow-hidden rounded-2xl border border-[#dbdbdb] bg-white p-6 shadow-l1">
        <h1 className="mb-5 text-lg font-bold text-[#1a1a1a]">Create new post</h1>

        <form onSubmit={handleSubmit} className="space-y-4">
          {/* 1. Photo Picker / Preview */}
          {!photoUrl ? (
            <label className="flex aspect-square w-full cursor-pointer flex-col items-center justify-center gap-2 rounded-xl border-2 border-dashed border-[#dbdbdb] bg-[#fafafa] text-[#8e8e8e] transition-colors hover:border-[#8bbbc9] hover:text-[#1a1a1a]">
              <ImagePlus className="h-10 w-10 text-[#8bbbc9]" />
              <span className="text-sm font-medium">Click to upload a dish photo</span>
              <input
                type="file"
                accept="image/*"
                onChange={handleImageFileChange}
                className="hidden"
              />
            </label>
          ) : (
            <div className="relative aspect-square w-full overflow-hidden rounded-xl bg-[#f2f2f2]">
              <img
                src={photoUrl}
                alt="Post preview"
                className="h-full w-full object-cover"
              />
              <button
                type="button"
                onClick={() => setPhotoUrl('')}
                aria-label="Remove photo"
                className="absolute top-3 right-3 flex h-8 w-8 cursor-pointer items-center justify-center rounded-full bg-black/60 text-white hover:bg-black/80"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
          )}

          {/* 2. Location */}
          <div className="flex flex-col gap-1">
            <label htmlFor="post-location" className="text-xs font-semibold text-[#8e8e8e]">
              Location
            </label>
            <input
              id="post-location"
              type="text"
              value={location}
              onChange={(e) => setLocation(e.target.value)}
              placeholder="e.g. Khouribga"
              maxLength={100}
              className="w-full rounded-lg border border-[#dbdbdb] bg-[#fafafa] px-3 py-2 text-sm text-[#1a1a1a] focus:border-[#8e8e8e] focus:outline-none"
            />
          </div>

          {/* 3. Caption */}
          <div className="flex flex-col gap-1">
            <label htmlFor="post-caption" className="text-xs font-semibold text-[#8e8e8e]">
              Caption
            </label>
            <textarea
              id="post-caption"
              rows={3}
              value={caption}
              onChange={(e) => setCaption(e.target.value)}
              placeholder="Write something about this dish..."
              maxLength={500}
              className="w-full resize-none rounded-lg border border-[#dbdbdb] bg-[#fafafa] px-3 py-2 text-sm text-[#1a1a1a] focus:border-[#8e8e8e] focus:outline-none"
            />
          </div>

          {error ? (
            <p className="text-center text-xs text-[#ed4956]">{error}</p>
          ) : null}

          {/* 4. Submit Button */}
          <button
            type="submit"
            className="w-full cursor-pointer rounded-xl bg-[#8bbbc9] py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#78aab8]"
          >
            Post
          </button>
        </form>
      </div>
    </div>
  );
};
