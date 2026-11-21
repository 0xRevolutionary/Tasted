import {
  useMutation,
  useQuery,
  useQueryClient,
  type UseMutationResult,
  type UseQueryResult,
} from '@tanstack/react-query';

import { healthcareApi, type ApiError } from '@/services/api';
import type { WeightEntry, WeightInput } from '@/types';
import { healthKeys } from './healthKeys';

export const useWeights = (): UseQueryResult<readonly WeightEntry[], ApiError> =>
  useQuery<readonly WeightEntry[], ApiError>({
    queryKey: healthKeys.weights(),
    queryFn: () => healthcareApi.getWeights(),
  });

export const useAddWeight = (): UseMutationResult<WeightEntry, ApiError, WeightInput> => {
  const queryClient = useQueryClient();

  return useMutation<WeightEntry, ApiError, WeightInput>({
    mutationFn: (input) => healthcareApi.addWeight(input),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: healthKeys.all });
    },
  });
};

export const useDeleteWeight = (): UseMutationResult<void, ApiError, string> => {
  const queryClient = useQueryClient();

  return useMutation<void, ApiError, string>({
    mutationFn: (id) => healthcareApi.deleteWeight(id),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: healthKeys.all });
    },
  });
};
