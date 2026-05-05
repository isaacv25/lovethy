export const ACCEPTED_MEDIA_TYPES = [
  "image/jpeg",
  "image/png",
  "image/webp",
  "image/gif",
  "video/mp4",
  "video/webm",
] as const;

export const MAX_MEDIA_BYTES = 25 * 1024 * 1024;

export function validateMediaFile(file: File | null) {
  if (!file || file.size === 0) {
    return "Upload a photo or video.";
  }

  if (!ACCEPTED_MEDIA_TYPES.includes(file.type as (typeof ACCEPTED_MEDIA_TYPES)[number])) {
    return "Use JPG, PNG, WEBP, GIF, MP4, or WEBM media.";
  }

  if (file.size > MAX_MEDIA_BYTES) {
    return "Media must be 25 MB or smaller for the MVP.";
  }

  return null;
}
