/** Formatting helpers for search result cards. */

export const formatSearchDate = (value: string): string => {
  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return '';
  }

  return new Intl.DateTimeFormat(undefined, {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  }).format(date);
};

export const formatSearchPrice = (value: string | null): string => {
  if (value === null || value.trim().length === 0) {
    return 'Price unavailable';
  }

  const amount = Number(value);

  if (!Number.isFinite(amount)) {
    return value;
  }

  return new Intl.NumberFormat(undefined, {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(amount);
};

export const formatUserRole = (role: string): string => {
  if (role === 'food_business') {
    return 'Food business';
  }

  if (role === 'food_lover') {
    return 'Food lover';
  }

  return role.trim().length > 0 ? role.replaceAll('_', ' ') : 'Member';
};

export const formatFollowerCount = (count: number): string =>
  `${new Intl.NumberFormat().format(count)} ${count === 1 ? 'follower' : 'followers'}`;
