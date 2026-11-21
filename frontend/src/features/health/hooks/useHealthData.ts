import { useMutation, useQueryClient, type UseMutationResult } from '@tanstack/react-query';

import { healthcareApi, type ApiError } from '@/services/api';
import type { NutritionTarget } from '@/types';
import { healthKeys } from './healthKeys';

export const useRecalculateTargets = (): UseMutationResult<NutritionTarget, ApiError, void> => {
  const queryClient = useQueryClient();

  return useMutation<NutritionTarget, ApiError, void>({
    mutationFn: () => healthcareApi.recalculateTargets(),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: healthKeys.all });
    },
  });
};

export const useDeleteHealthData = (): UseMutationResult<void, ApiError, void> => {
  const queryClient = useQueryClient();

  return useMutation<void, ApiError, void>({
    mutationFn: () => healthcareApi.deleteHealthData(),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: healthKeys.all });
    },
  });
};
