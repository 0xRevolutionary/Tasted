import { useEffect, useState } from 'react';

/**
 * Returns `value` after it has stayed unchanged for `delay` milliseconds.
 *
 * Used by search so typing does not issue a request per keystroke.
 */
export const useDebouncedValue = <T>(value: T, delay = 300): T => {
  const [debouncedValue, setDebouncedValue] = useState(value);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      setDebouncedValue(value);
    }, delay);

    return () => {
      window.clearTimeout(timer);
    };
  }, [value, delay]);

  return debouncedValue;
};
