export const MAX_POST_IMAGE_SIZE_BYTES = 5 * 1024 * 1024;
export const MAX_AVATAR_SIZE_BYTES = 2 * 1024 * 1024;

const formatMegabytes = (bytes: number): string => `${bytes / (1024 * 1024)} MB`;

export const validateImageSize = (file: File, maxBytes: number): string | null =>
  file.size > maxBytes ? `Image must be ${formatMegabytes(maxBytes)} or smaller.` : null;
