import type { ImageLibraryOptions } from 'react-native-image-picker';

export const PROFILE_IMAGE_PICKER_OPTIONS: ImageLibraryOptions = {
  mediaType: 'photo',
  selectionLimit: 1,
  quality: 0.8,
  assetRepresentationMode: 'compatible',
};

export const PROFILE_IMAGE_CONTENT_TYPES = [
  'image/jpeg',
  'image/png',
  'image/webp',
] as const;

export const PROFILE_IMAGE_DEFAULT_FILE_NAME = 'avatar.jpg';

export const PROFILE_IMAGE_MIME_ALIASES: Record<string, string> = {
  'image/jpg': 'image/jpeg',
};