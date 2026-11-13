import { useMutation, type UseMutationResult } from '@tanstack/react-query';

import {
  restaurantsApi,
  toPublicMediaUrl,
  uploadsApi,
  type ApiError,
  type CreateMenuItemRequest,
  type CreateMenuItemResponse,
} from '@/services/api';

export type CreateMenuItemFormValues = Omit<CreateMenuItemRequest, 'photo_url'> & {
  readonly photoFile?: File | null;
};

/**
 * Uploads an optional menu-item photo and creates the item for the current
 * business user's restaurant.
 */
export const useCreateMenuItem = (): UseMutationResult<
  CreateMenuItemResponse,
  ApiError,
  CreateMenuItemFormValues
> =>
  useMutation<CreateMenuItemResponse, ApiError, CreateMenuItemFormValues>({
    mutationFn: async ({ photoFile, ...payload }) => {
      let photoUrl: string | null = null;

      if (photoFile !== undefined && photoFile !== null) {
        const upload = await uploadsApi.uploadPostImage(photoFile);
        photoUrl = toPublicMediaUrl(upload.image_url);
      }

      return restaurantsApi.createMenuItem({
        ...payload,
        photo_url: photoUrl,
      });
    },
  });
