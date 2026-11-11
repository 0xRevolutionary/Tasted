import { useAuth } from '@/app/providers/AuthProvider';
import { paths } from '@/app/router/paths';
import { PostCard, readStoredPosts, type PostCardProps } from '@/features/posts';
import { ArrowLeft } from 'lucide-react';
import { Link, useParams } from 'react-router-dom';

export const PostDetailPage = () => {
  const { postId } = useParams<{ postId: string }>();
  const { user, customAvatarUrl } = useAuth();

  const storedPosts = readStoredPosts();
  const clickedPost = storedPosts.find((p) => p.id === postId);

  // Only gather author posts when the clicked post is found
  const orderedPosts: PostCardProps[] = clickedPost
    ? [
        clickedPost,
        ...storedPosts.filter(
          (p) =>
            p.id !== clickedPost.id &&
            ((clickedPost.authorId && p.authorId === clickedPost.authorId) ||
              p.authorName.toLowerCase() === clickedPost.authorName.toLowerCase()),
        ),
      ]
    : [];

  return (
    <div className="mx-auto flex w-full max-w-[520px] flex-col items-center gap-6 py-4 px-2">
      {/* Top back bar */}
      <div className="flex w-full max-w-[470px] items-center justify-between">
        <Link
          to={paths.profile}
          className="inline-flex items-center gap-2 text-sm font-semibold text-[#1a1a1a] transition-opacity hover:opacity-70"
        >
          <ArrowLeft className="h-4 w-4" />
          <span>Back to profile</span>
        </Link>

        <span className="text-sm font-bold text-[#1a1a1a]">Posts</span>
      </div>

      {/* Vertical list of the author's posts starting with the clicked post */}
      {orderedPosts.length > 0 ? (
        <div className="flex w-full flex-col items-center gap-8">
          {orderedPosts.map((post) => {
            const isCurrentUsersPost = Boolean(
              user &&
                ((post.authorId && post.authorId === user.id) ||
                  post.authorName.toLowerCase() === user.username.toLowerCase()),
            );

            return (
              <PostCard
                key={post.id}
                {...post}
                authorAvatarUrl={
                  post.authorAvatarUrl ||
                  (isCurrentUsersPost ? customAvatarUrl || user?.avatarUrl : undefined)
                }
              />
            );
          })}
        </div>
      ) : (
        <div className="w-full max-w-[470px] rounded-2xl border border-[#dbdbdb] bg-white p-8 text-center text-sm text-[#8e8e8e]">
          Post not found.
        </div>
      )}
    </div>
  );
};
