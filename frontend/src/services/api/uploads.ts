import { MAX_POST_IMAGE_SIZE_BYTES, validateImageSize } from '@/lib/image-upload';
import { apiClient } from './client';

export type UploadedPostImage = {
  readonly upload_id: string;
  readonly image_url: string;
};

const requestBare = async <T>(request: Promise<import('axios').AxiosResponse<T>>): Promise<T> => {
  const response = await request;
  return response.data;
};

/**
 * Turn the upload service's absolute URL into a browser-reachable, same-origin
 * URL.
 *
 * The upload service builds the URL from its own Docker hostname
 * (for example http://upload:8888/media/post_images/x.jpg), which the browser
 * cannot resolve. The media path itself is proxied by nginx under /media/.
 */
export const toPublicMediaUrl = (url: string): string => {
  try {
    const parsed = new URL(url, window.location.origin);
    return `${window.location.origin}${parsed.pathname}`;
  } catch {
    return url;
  }
};

export const uploadsApi = {
  async uploadPostImage(file: File): Promise<UploadedPostImage> {
    const validationError = validateImageSize(file, MAX_POST_IMAGE_SIZE_BYTES);
    if (validationError !== null) {
      throw new Error(validationError);
    }

    const formData = new FormData();
    formData.append('image', file);

    return requestBare(
      apiClient.post<UploadedPostImage>('/upload/post-image', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      }),
    );
  },
};
