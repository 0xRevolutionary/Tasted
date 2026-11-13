import { useCallback, useEffect, useRef, useState } from 'react';
import { useSearchParams } from 'react-router-dom';

import { useDebouncedValue } from '@/hooks/useDebouncedValue';
import {
  DEFAULT_SEARCH_ORDERING,
  isSearchOrdering,
  isSearchType,
} from '@/features/search/constants';
import type { SearchOrdering, SearchType } from '@/types';

const QUERY_PARAM = 'q';
const TYPE_PARAM = 'type';
const ORDERING_PARAM = 'ordering';
const PAGE_PARAM = 'page';
const SEARCH_DEBOUNCE_MS = 300;
const FIRST_PAGE = 1;

const readType = (params: URLSearchParams): SearchType => {
  const value = params.get(TYPE_PARAM);
  return isSearchType(value) ? value : 'all';
};

const readOrdering = (params: URLSearchParams, type: SearchType): SearchOrdering | undefined => {
  if (type === 'all') {
    return undefined;
  }

  const value = params.get(ORDERING_PARAM);
  return isSearchOrdering(type, value) ? value : DEFAULT_SEARCH_ORDERING[type];
};

const readPage = (params: URLSearchParams): number => {
  const value = Number(params.get(PAGE_PARAM));
  return Number.isInteger(value) && value > 0 ? value : FIRST_PAGE;
};

/**
 * Keeps search input, content-type filter, ordering and pagination in the URL.
 *
 * The query is debounced before it is written to `?q=`; type, ordering and page
 * are applied immediately. Changing the query, type or ordering resets the page.
 */
export const useSearchState = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const urlQuery = searchParams.get(QUERY_PARAM) ?? '';
  const type = readType(searchParams);
  const ordering = readOrdering(searchParams, type);
  const page = readPage(searchParams);

  const [input, setInput] = useState(urlQuery);
  const debouncedInput = useDebouncedValue(input, SEARCH_DEBOUNCE_MS);
  const lastPushedQuery = useRef(urlQuery);

  const updateParams = useCallback(
    (update: (params: URLSearchParams) => void) => {
      setSearchParams(
        (current) => {
          const next = new URLSearchParams(current);
          update(next);
          return next;
        },
        { replace: true },
      );
    },
    [setSearchParams],
  );

  useEffect(() => {
    const nextQuery = debouncedInput.trim();

    if (nextQuery === lastPushedQuery.current) {
      return;
    }

    lastPushedQuery.current = nextQuery;
    updateParams((params) => {
      if (nextQuery.length > 0) {
        params.set(QUERY_PARAM, nextQuery);
      } else {
        params.delete(QUERY_PARAM);
      }

      params.delete(PAGE_PARAM);
    });
  }, [debouncedInput, updateParams]);

  useEffect(() => {
    if (urlQuery === lastPushedQuery.current) {
      return;
    }

    lastPushedQuery.current = urlQuery;
    setInput(urlQuery);
  }, [urlQuery]);

  const setType = useCallback(
    (nextType: SearchType) => {
      updateParams((params) => {
        if (nextType === 'all') {
          params.delete(TYPE_PARAM);
        } else {
          params.set(TYPE_PARAM, nextType);
        }

        params.delete(ORDERING_PARAM);
        params.delete(PAGE_PARAM);
      });
    },
    [updateParams],
  );

  const setOrdering = useCallback(
    (nextOrdering: SearchOrdering) => {
      updateParams((params) => {
        if (type === 'all' || nextOrdering === DEFAULT_SEARCH_ORDERING[type]) {
          params.delete(ORDERING_PARAM);
        } else {
          params.set(ORDERING_PARAM, nextOrdering);
        }

        params.delete(PAGE_PARAM);
      });
    },
    [type, updateParams],
  );

  const setPage = useCallback(
    (nextPage: number) => {
      updateParams((params) => {
        if (nextPage <= FIRST_PAGE) {
          params.delete(PAGE_PARAM);
        } else {
          params.set(PAGE_PARAM, String(nextPage));
        }
      });
    },
    [updateParams],
  );

  return {
    input,
    query: urlQuery,
    type,
    ordering,
    page,
    setInput,
    setType,
    setOrdering,
    setPage,
  };
};
