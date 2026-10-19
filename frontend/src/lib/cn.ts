/**
 * Class-name helper (docs/frontend/social-food-frontend-architecture-breakdown.md:7.5).
 *
 * Joins class-name values, dropping falsy entries, so components can express
 * base styles, state styles and caller-provided classes in one call.
 *
 * Deliberately does not resolve conflicting Tailwind classes: if both `p-2`
 * and `p-6` are passed, whichever comes last wins at the browser's cascade.
 * A class-merging dependency can be considered later if real components need
 * that behaviour.
 */

export type ClassDictionary = Record<string, boolean | null | undefined>;

export type ClassValue =
  ClassDictionary | ClassValue[] | string | number | boolean | null | undefined;

const flatten = (value: ClassValue): string[] => {
  if (value === null || value === undefined || typeof value === 'boolean' || value === '') {
    return [];
  }

  if (Array.isArray(value)) {
    return value.flatMap(flatten);
  }

  if (typeof value === 'object') {
    return Object.entries(value)
      .filter(([, enabled]) => enabled === true)
      .map(([name]) => name);
  }

  return [String(value)];
};

export const cn = (...values: ClassValue[]): string => values.flatMap(flatten).join(' ');
