import { useQuery, type UseQueryResult } from '@tanstack/react-query';

import { healthcareApi, type ApiError } from '@/services/api';
import type { HealthProgress } from '@/types';
import { healthKeys } from './healthKeys';

export const useProgress = (range: string): UseQueryResult<HealthProgress, ApiError> =>
  useQuery<HealthProgress, ApiError>({
    queryKey: healthKeys.progress(range),
    queryFn: () => healthcareApi.getProgress(range),
  });
