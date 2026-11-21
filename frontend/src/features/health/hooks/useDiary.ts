import { useMutation, useQueryClient, type UseMutationResult } from '@tanstack/react-query';

import { healthcareApi, type ApiError } from '@/services/api';
import type { FoodLogEntry, FoodLogInput } from '@/types';
import { healthKeys } from './healthKeys';

export const useAddFoodEntry = (): UseMutationResult<FoodLogEntry, ApiError, FoodLogInput> => {
  const queryClient = useQueryClient();

  return useMutation<FoodLogEntry, ApiError, FoodLogInput>({
    mutationFn: (input) => healthcareApi.addFoodEntry(input),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: healthKeys.all });
    },
  });
};

export type UpdateFoodEntryInput = {
  readonly id: string;
  readonly input: Partial<FoodLogInput>;
};

export const useUpdateFoodEntry = (): UseMutationResult<
  FoodLogEntry,
  ApiError,
  UpdateFoodEntryInput
> => {
  const queryClient = useQueryClient();

  return useMutation<FoodLogEntry, ApiError, UpdateFoodEntryInput>({
    mutationFn: ({ id, input }) => healthcareApi.updateFoodEntry(id, input),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: healthKeys.all });
    },
  });
};

export const useDeleteFoodEntry = (): UseMutationResult<void, ApiError, string> => {
  const queryClient = useQueryClient();

  return useMutation<void, ApiError, string>({
    mutationFn: (id) => healthcareApi.deleteFoodEntry(id),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: healthKeys.all });
    },
  });
};
