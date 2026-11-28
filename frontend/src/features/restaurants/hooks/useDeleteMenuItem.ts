import { useMutation, useQueryClient, type UseMutationResult } from '@tanstack/react-query';

import { restaurantsApi, type ApiError, type DeleteMenuItemResponse } from '@/services/api';
import type { MenuItemId } from '@/types';
import { menuKeys } from './useBusinessMenu';

export type DeleteMenuItemInput = {
  readonly itemId: MenuItemId;
};

/**
 * Deletes one of the current business user's menu items via
 * DELETE /api/restaurant/delete/Item/?item_id=<id>, then refreshes every
 * cached menu so the item disappears from the list right away.
 */
export const useDeleteMenuItem = (): UseMutationResult<
  DeleteMenuItemResponse,
  ApiError,
  DeleteMenuItemInput
> => {
  const queryClient = useQueryClient();

  return useMutation<DeleteMenuItemResponse, ApiError, DeleteMenuItemInput>({
    mutationFn: ({ itemId }) => restaurantsApi.deleteMenuItem(itemId),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: menuKeys.all });
    },
  });
};
