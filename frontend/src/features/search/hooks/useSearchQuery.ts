import { useEffect, useRef, useState } from 'react';
import { useSearchParams } from 'react-router-dom';

import { useDebouncedValue } from '@/hooks/useDebouncedValue';

const SEARCH_PARAM = 'q';
const SEARCH_DEBOUNCE_MS = 300;

/**
 * Keeps the search input, the URL query and the data-fetching query in sync.
 *
 * The URL is the committed query: typing is debounced before it is written to
 * `?q=`, so the page remains shareable and refresh-safe without one history
 * entry per keystroke.
 */
export const useSearchQuery = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const urlQuery = searchParams.get(SEARCH_PARAM) ?? '';
  const [input, setInput] = useState(urlQuery);
  const debouncedInput = useDebouncedValue(input, SEARCH_DEBOUNCE_MS);
  const lastPushedQuery = useRef(urlQuery);

  useEffect(() => {
    const nextQuery = debouncedInput.trim();

    if (nextQuery === lastPushedQuery.current) {
      return;
    }

    lastPushedQuery.current = nextQuery;
    setSearchParams(nextQuery.length > 0 ? { [SEARCH_PARAM]: nextQuery } : {}, {
      replace: true,
    });
  }, [debouncedInput, setSearchParams]);

  useEffect(() => {
    if (urlQuery === lastPushedQuery.current) {
      return;
    }

    lastPushedQuery.current = urlQuery;
    setInput(urlQuery);
  }, [urlQuery]);

  return { input, query: urlQuery, setInput };
};
