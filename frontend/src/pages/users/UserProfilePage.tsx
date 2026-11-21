import { useAuth } from '@/app/providers/AuthProvider';
import { paths } from '@/app/router/paths';
import { ErrorMessage } from '@/components/feedback';
import { Button, ButtonLink } from '@/components/ui';
import { OrdersSection } from '@/features/orders';
import { BusinessMenuSection } from '@/features/restaurants';
import {
  EditProfileForm,
  UserProfile,
  useFollowUser,
  useUserPosts,
  useUserProfile,
  type ProfilePost,
  type ProfileUser,
} from '@/features/users';
import { usersApi } from '@/services/api';
import { useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';

const FALLBACK_USER: ProfileUser = {
  id: 'me',
  username: '',
  email: '',
  avatarUrl: '/no-profile.svg',
  followerCount: 0,
  friendCount: 0,
};

const FALLBACK_POSTS: readonly ProfilePost[] = [];

export const UserProfilePage = () => {
  const { userId } = useParams<{ userId: string }>();
  const navigate = useNavigate();
  const { user: authUser, customAvatarUrl, updateAvatar, isAuthenticated, signOut } = useAuth();
  const [isEditing, setIsEditing] = useState(false);
  const followUser = useFollowUser();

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

  const editableUser = fetchedUser ?? (isOwnProfile ? authUser : null);
  const canEditProfile = isOwnProfile && isAuthenticated && editableUser !== null;
  const isFoodBusiness =
    (fetchedUser ?? (isOwnProfile ? authUser : null))?.role === 'food_business';

  const resolvedUser: ProfileUser = {
    id: baseUser?.id ?? FALLBACK_USER.id,
    username:
      baseUser?.username && baseUser.username.trim().length > 0
        ? baseUser.username
        : FALLBACK_USER.username,
    email:
      baseUser?.email && baseUser.email.trim().length > 0 ? baseUser.email : FALLBACK_USER.email,
    bio: baseUser?.bio ?? FALLBACK_USER.bio,
    avatarUrl:
      (isOwnProfile && customAvatarUrl ? customAvatarUrl : null) ??
      baseUser?.avatarUrl ??
      baseUser?.avatar_url ??
      FALLBACK_USER.avatarUrl,
    followerCount:
      baseUser?.followerCount ?? baseUser?.follower_count ?? FALLBACK_USER.followerCount,
    friendCount: baseUser?.friendCount ?? baseUser?.friend_count ?? FALLBACK_USER.friendCount,
    isFollowing: baseUser?.isFollowing ?? baseUser?.is_following ?? false,
  };

  const handleFollowToggle = () => {
    const userId = resolvedUser.id;
    if (!userId || userId === 'me' || followUser.isPending) {
      return;
    }
    followUser.mutate({ userId, follow: !resolvedUser.isFollowing });
  };

  const resolvedPosts: readonly ProfilePost[] =
    fetchedPosts && fetchedPosts.length > 0 ? fetchedPosts : FALLBACK_POSTS;

  const ordersMode: 'business' | 'customer' =
    (authUser?.role ?? fetchedUser?.role) === 'food_business' ? 'business' : 'customer';

  const handleAvatarChange = (file: File, previewUrl: string) => {
    updateAvatar(previewUrl);
    if (authUser?.id && authUser.id !== 'me') {
      void usersApi.uploadAvatar(authUser.id, file).catch(() => {
        // Local preview and storage are already updated if backend upload service is unreachable
      });
    }
  };

  const handleSignOut = () => {
    signOut();
    navigate(paths.login, { replace: true });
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
    <>
      {isOwnProfile ? (
        <div className="mx-auto flex w-full max-w-[56rem] justify-end gap-2 px-2 pb-2 tablet:px-6">
          {isAuthenticated ? (
            <>
              <ButtonLink to={paths.health} variant="secondary" size="sm">
                Health
              </ButtonLink>
              {canEditProfile && !isEditing ? (
                <Button variant="secondary" size="sm" onClick={() => setIsEditing(true)}>
                  Edit profile
                </Button>
              ) : null}
              <Button variant="secondary" size="sm" onClick={handleSignOut}>
                Log out
              </Button>
            </>
          ) : (
            <ButtonLink to={paths.login} variant="secondary" size="sm">
              Log in
            </ButtonLink>
          )}
        </div>
      ) : isAuthenticated && resolvedUser.id !== undefined && resolvedUser.id !== 'me' ? (
        <div className="mx-auto flex w-full max-w-[56rem] items-center justify-end gap-2 px-2 pb-2 tablet:px-6">
          {followUser.isError ? (
            <p role="alert" className="text-m text-content-negative">
              {followUser.error.message}
            </p>
          ) : null}
          <Button
            variant={resolvedUser.isFollowing ? 'secondary' : 'primary'}
            size="sm"
            loading={followUser.isPending}
            onClick={handleFollowToggle}
          >
            {resolvedUser.isFollowing ? 'Unfollow' : 'Follow'}
          </Button>
        </div>
      ) : null}

      {isEditing && canEditProfile && editableUser !== null ? (
        <EditProfileForm
          user={editableUser}
          onCancel={() => setIsEditing(false)}
          onSaved={() => setIsEditing(false)}
        />
      ) : (
        <UserProfile
          user={resolvedUser}
          posts={resolvedPosts}
          editableAvatar={isOwnProfile}
          friendsHref={paths.friends(isOwnProfile ? 'me' : effectiveUserId)}
          onAvatarChange={handleAvatarChange}
          ordersLabel={ordersMode === 'business' ? 'Restaurant orders' : 'My orders'}
          ordersContent={
            isOwnProfile && isAuthenticated ? <OrdersSection mode={ordersMode} /> : undefined
          }
          isLoading={
            (isUserPending || isPostsPending) &&
            fetchedUser === undefined &&
            authUser === null &&
            !isOwnProfile
          }
          menu={
            isFoodBusiness && resolvedUser.id !== 'me' ? (
              <BusinessMenuSection
                businessUserId={resolvedUser.id}
                businessName={resolvedUser.username}
                businessAvatarUrl={resolvedUser.avatarUrl}
              />
            ) : undefined
          }
        />
      )}
    </>
  );
};
