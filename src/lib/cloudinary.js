import { AppError } from '@/utils/errors';

const cloudName = import.meta.env.VITE_CLOUDINARY_CLOUD_NAME?.trim() || '';
const uploadPreset = import.meta.env.VITE_CLOUDINARY_UPLOAD_PRESET?.trim() || '';

export const isCloudinaryConfigured =
  Boolean(cloudName) &&
  Boolean(uploadPreset) &&
  !cloudName.includes('your-cloudinary') &&
  !uploadPreset.includes('your-unsigned');

const ALLOWED_IMAGE_TYPES = ['image/jpeg', 'image/png', 'image/webp', 'image/avif'];
const MAX_FILE_SIZE_BYTES = 5 * 1024 * 1024; // 5 MB

const ALLOWED_AUDIO_TYPES = [
  'audio/mpeg',
  'audio/mp3',
  'audio/wav',
  'audio/x-wav',
  'audio/ogg',
  'audio/mp4',
  'audio/aac',
  'audio/flac',
  'audio/webm',
];
const MAX_AUDIO_SIZE_BYTES = 50 * 1024 * 1024; // 50 MB

/**
 * Validates an image file before sending it to Cloudinary.
 */
export function validateImageFile(file) {
  if (!file) {
    throw new AppError('Please choose an image file to upload.', { code: 'NO_FILE' });
  }
  if (!ALLOWED_IMAGE_TYPES.includes(file.type)) {
    throw new AppError('Only JPG, PNG, WebP, or AVIF images are supported.', {
      code: 'INVALID_FILE_TYPE',
    });
  }
  if (file.size > MAX_FILE_SIZE_BYTES) {
    throw new AppError('Image must be 5 MB or smaller.', { code: 'FILE_TOO_LARGE' });
  }
}

/**
 * Validates an audio file before sending it to Cloudinary.
 */
export function validateAudioFile(file) {
  if (!file) {
    throw new AppError('Please choose an audio file to upload.', { code: 'NO_FILE' });
  }
  const hasAudioExt = /\.(mp3|wav|ogg|m4a|aac|flac|webm)$/i.test(file.name || '');
  if (!ALLOWED_AUDIO_TYPES.includes(file.type) && !hasAudioExt) {
    throw new AppError('Supported audio formats: MP3, WAV, OGG, M4A, FLAC, WebM.', {
      code: 'INVALID_AUDIO_TYPE',
    });
  }
  if (file.size > MAX_AUDIO_SIZE_BYTES) {
    throw new AppError('Audio file must be 50 MB or smaller.', { code: 'FILE_TOO_LARGE' });
  }
}

function uploadToCloudinaryEndpoint({ file, endpoint, folder, onProgress }) {
  return new Promise((resolve, reject) => {
    const formData = new FormData();
    formData.append('file', file);
    formData.append('upload_preset', uploadPreset);
    formData.append('folder', folder);

    const xhr = new XMLHttpRequest();
    xhr.open('POST', endpoint);

    xhr.upload.onprogress = (event) => {
      if (event.lengthComputable && typeof onProgress === 'function') {
        const percent = Math.round((event.loaded / event.total) * 100);
        onProgress(percent);
      }
    };

    xhr.onload = () => {
      try {
        const data = JSON.parse(xhr.responseText || '{}');
        if (xhr.status >= 200 && xhr.status < 300) {
          resolve({
            url: data.secure_url,
            publicId: data.public_id,
            width: data.width,
            height: data.height,
            duration: data.duration ? Math.round(data.duration) : null,
            format: data.format || null,
          });
        } else {
          reject(
            new AppError(data.error?.message || 'Cloudinary upload failed.', {
              code: 'CLOUDINARY_UPLOAD_ERROR',
              status: xhr.status,
            })
          );
        }
      } catch {
        reject(new AppError('Invalid response from Cloudinary.', { code: 'CLOUDINARY_PARSE_ERROR' }));
      }
    };

    xhr.onerror = () => {
      reject(new AppError('Network error while uploading file.', { code: 'NETWORK_ERROR' }));
    };

    xhr.send(formData);
  });
}

/**
 * Uploads an image directly from the browser using an unsigned Cloudinary preset.
 */
export function uploadImageToCloudinary(
  file,
  { folder = 'onda/images', onProgress } = {}
) {
  validateImageFile(file);

  if (!isCloudinaryConfigured) {
    return Promise.reject(
      new AppError(
        'Cloudinary is not configured yet. Add VITE_CLOUDINARY_CLOUD_NAME and VITE_CLOUDINARY_UPLOAD_PRESET to your .env file.',
        { code: 'CLOUDINARY_NOT_CONFIGURED' }
      )
    );
  }

  return uploadToCloudinaryEndpoint({
    file,
    endpoint: `https://api.cloudinary.com/v1_1/${cloudName}/image/upload`,
    folder,
    onProgress,
  });
}

/**
 * Uploads an audio file directly from the browser using Cloudinary's video/audio endpoint.
 */
export function uploadAudioToCloudinary(
  file,
  { folder = 'onda/audio', onProgress } = {}
) {
  validateAudioFile(file);

  if (!isCloudinaryConfigured) {
    return Promise.reject(
      new AppError(
        'Cloudinary is not configured yet. Add VITE_CLOUDINARY_CLOUD_NAME and VITE_CLOUDINARY_UPLOAD_PRESET to your .env file.',
        { code: 'CLOUDINARY_NOT_CONFIGURED' }
      )
    );
  }

  return uploadToCloudinaryEndpoint({
    file,
    endpoint: `https://api.cloudinary.com/v1_1/${cloudName}/video/upload`,
    folder,
    onProgress,
  });
}

/**
 * Returns a browser-streamable MP3/AAC Cloudinary URL when a Cloudinary audio URL is provided.
 */
export function getOptimizedAudioUrl(url) {
  if (!url) return '';
  if (!url.includes('res.cloudinary.com') || !url.includes('/upload/')) {
    return url;
  }
  if (url.includes('/upload/f_')) return url;
  return url.replace('/upload/', '/upload/f_mp3,q_auto/');
}

/**
 * Injects Cloudinary transformation params for crisp, fast-loading avatars & cover art.
 */
export function getOptimizedImageUrl(url, { width = 256, height = 256 } = {}) {
  if (!url) return '';
  if (!url.includes('res.cloudinary.com') || !url.includes('/upload/')) {
    return url;
  }
  return url.replace(
    '/upload/',
    `/upload/f_auto,q_auto,c_fill,g_face,w_${width},h_${height}/`
  );
}
