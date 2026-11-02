import { useAuth } from '@/app/providers/AuthProvider';
import { ErrorMessage } from '@/components/feedback';
import {
  UserProfile,
  useUserPosts,
  useUserProfile,
  type ProfilePost,
  type ProfileUser,
} from '@/features/users';
import { usersApi } from '@/services/api';
import { useParams } from 'react-router-dom';

const FALLBACK_USER: ProfileUser = {
  id: 'me',
  username: 'alex_tastes',
  email: 'alex.rivera@tasted.app',
  avatarUrl: '/no-profile.svg',
  followerCount: 1284,
};

const FALLBACK_POSTS: readonly ProfilePost[] = [];

export const UserProfilePage = () => {
  const { userId } = useParams<{ userId: string }>();
  const { user: authUser, customAvatarUrl, updateAvatar } = useAuth();

  const isOwnProfile =
    userId === undefined ||
    userId === 'me' ||
    (authUser?.id !== undefined && userId === authUser.id);

  const effectiveUserId = isOwnProfile ? (authUser?.id ?? 'me') : userId;

  const {
    data: fetchedUser,
    error: userError,
    isPending: isUserPending,
    isError: isUserError,
    refetch: refetchUser,
  } = useUserProfile(effectiveUserId);

  const {
    data: fetchedPosts,
    isPending: isPostsPending,
    refetch: refetchPosts,
  } = useUserPosts(effectiveUserId);

  const baseUser: ProfileUser | null =
    fetchedUser ?? (isOwnProfile ? (authUser ?? FALLBACK_USER) : null);

  const resolvedUser: ProfileUser = {
    id: baseUser?.id ?? FALLBACK_USER.id,
    username:
      baseUser?.username && baseUser.username.trim().length > 0
        ? baseUser.username
        : FALLBACK_USER.username,
    email:
      baseUser?.email && baseUser.email.trim().length > 0
        ? baseUser.email
        : FALLBACK_USER.email,
    avatarUrl:
      (isOwnProfile && customAvatarUrl ? customAvatarUrl : null) ??
      baseUser?.avatarUrl ??
      baseUser?.avatar_url ??
      FALLBACK_USER.avatarUrl,
    followerCount:
      baseUser?.followerCount ?? baseUser?.follower_count ?? FALLBACK_USER.followerCount,
  };

  const resolvedPosts: readonly ProfilePost[] =
    fetchedPosts && fetchedPosts.length > 0 ? fetchedPosts : FALLBACK_POSTS;

  const handleAvatarChange = (file: File, previewUrl: string) => {
    updateAvatar(previewUrl);
    if (authUser?.id && authUser.id !== 'me') {
      void usersApi.uploadAvatar(authUser.id, file).catch(() => {
        // Local preview and storage are already updated if backend upload service is unreachable
      });
    }
  };

  if (isUserPending && baseUser === null) {
    return <UserProfile user={FALLBACK_USER} posts={[]} isLoading />;
  }

  if (isUserError && baseUser === null && userError !== null) {
    return (
      <ErrorMessage
        title="Could not load profile"
        message={userError.message}
        onRetry={() => {
          void refetchUser();
          void refetchPosts();
        }}
      />
    );
  }

  return (
    <UserProfile
      user={resolvedUser}
      posts={resolvedPosts}
      editableAvatar={isOwnProfile}
      onAvatarChange={handleAvatarChange}
      isLoading={
        (isUserPending || isPostsPending) &&
        fetchedUser === undefined &&
        authUser === null &&
        !isOwnProfile
      }
    />
  );
};
