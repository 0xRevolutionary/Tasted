import type { BackendMenuItem } from '@/services/api';

/** Formats a backend menu price without assuming a currency. */
export const formatMenuPrice = (price: BackendMenuItem['price']): string | null => {
  if (price === null || price === undefined) {
    return null;
  }

  const raw = String(price).trim();
  if (raw.length === 0) {
    return null;
  }

  const amount = Number(raw);
  if (!Number.isFinite(amount)) {
    return raw;
  }

  return new Intl.NumberFormat(undefined, {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(amount);
};
