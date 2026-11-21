import { useQuery, type UseQueryResult } from '@tanstack/react-query';

import { healthcareApi, type ApiError } from '@/services/api';
import type { HealthProfileState } from '@/types';
import { healthKeys } from './healthKeys';

export const useHealthProfile = (): UseQueryResult<HealthProfileState, ApiError> =>
  useQuery<HealthProfileState, ApiError>({
    queryKey: healthKeys.profile(),
    queryFn: () => healthcareApi.getProfile(),
  });
