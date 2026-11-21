import { useMutation, useQueryClient, type UseMutationResult } from '@tanstack/react-query';

import { healthcareApi, type ApiError } from '@/services/api';
import type { HealthProfileInput, HealthProfileState } from '@/types';
import { healthKeys } from './healthKeys';

export const useSaveHealthProfile = (): UseMutationResult<
  HealthProfileState,
  ApiError,
  HealthProfileInput
> => {
  const queryClient = useQueryClient();

  return useMutation<HealthProfileState, ApiError, HealthProfileInput>({
    mutationFn: (input) => healthcareApi.saveProfile(input),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: healthKeys.all });
    },
  });
};
