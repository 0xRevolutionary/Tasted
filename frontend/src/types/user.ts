/**
 * Users & Identity contract.
 *
 * Mirrors the response from users/app/views.py GetUserById endpoint:
 * { username, role, email, bio, avatar_url, follower_count, friend_count,
 *   is_following, price_range, language, cuisine }
 */

export type UserId = string;

/** Account roles defined in docs/product/03-user-personas.md. */
export type UserAccountType = 'food_lover' | 'food_business';

export type User = {
  readonly id: UserId;
  readonly username: string;
  readonly email: string;
  readonly role: UserAccountType;
  readonly bio: string;
  readonly avatarUrl: string;
  readonly followerCount: number;
  readonly friendCount: number;
  readonly isFollowing: boolean;
  readonly priceRange: readonly number[];
  readonly language: readonly string[];
  readonly cuisine: readonly string[];
};

/** Public details returned for an entry in a user's friends list. */
export type Friend = Pick<User, 'id' | 'username' | 'role' | 'bio' | 'avatarUrl'>;

/** Fields a user can change on their own profile. */
export type UserProfileUpdate = Partial<Pick<User, 'username' | 'email' | 'bio'>>;
