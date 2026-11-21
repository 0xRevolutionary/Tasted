import { useQuery, type UseQueryResult } from '@tanstack/react-query';

import { healthcareApi, type ApiError } from '@/services/api';
import type { HealthDashboard } from '@/types';
import { healthKeys } from './healthKeys';

export const useDashboard = (date: string): UseQueryResult<HealthDashboard, ApiError> =>
  useQuery<HealthDashboard, ApiError>({
    queryKey: healthKeys.dashboard(date),
    queryFn: () => healthcareApi.getDashboard(date),
    enabled: date.length > 0,
  });
