const IMGBB_UPLOAD_URL = 'https://api.imgbb.com/1/upload';
const IMAGE_SIZE_LIMIT = 3 * 1024 * 1024;
const IMAGE_UPLOAD_TIMEOUT_MS = 30_000;
const allowedImageTypes = new Set(['image/jpeg', 'image/png', 'image/webp', 'image/gif']);

export class ImageUploadError extends Error {
  constructor(message: string, public readonly statusCode: number) {
    super(message);
    this.name = 'ImageUploadError';
  }
}

export const isSupportedImageType = (mimeType: string) => allowedImageTypes.has(mimeType);

export const hasValidImageSignature = (buffer: Buffer, mimeType: string) => {
  if (mimeType === 'image/jpeg') {
    return buffer.length >= 3 && buffer[0] === 0xff && buffer[1] === 0xd8 && buffer[2] === 0xff;
  }
  if (mimeType === 'image/png') {
    return buffer.length >= 8 && buffer.subarray(0, 8).equals(Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]));
  }
  if (mimeType === 'image/gif') {
    const signature = buffer.subarray(0, 6).toString('ascii');
    return signature === 'GIF87a' || signature === 'GIF89a';
  }
  if (mimeType === 'image/webp') {
    return buffer.length >= 12 &&
      buffer.subarray(0, 4).toString('ascii') === 'RIFF' &&
      buffer.subarray(8, 12).toString('ascii') === 'WEBP';
  }
  return false;
};

export const uploadImageToImgBB = async (
  buffer: Buffer,
  originalName: string,
  mimeType = 'application/octet-stream',
): Promise<string> => {
  const apiKey = process.env.IMGBB_API_KEY?.trim();
  if (!apiKey) {
    throw new ImageUploadError('Image upload is not configured on the server.', 503);
  }
  if (buffer.length === 0 || buffer.length > IMAGE_SIZE_LIMIT) {
    throw new ImageUploadError('Image must be between 1 byte and 3 MB.', 413);
  }

  const imageName = originalName.replace(/[\\/\r\n"]/g, '_').slice(0, 100) || 'image';
  const form = new FormData();
  form.set('key', apiKey);
  form.set('name', imageName.replace(/\.[^.]+$/, ''));
  form.set('image', new Blob([new Uint8Array(buffer)], { type: mimeType }), imageName);
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), IMAGE_UPLOAD_TIMEOUT_MS);

  try {
    const response = await fetch(IMGBB_UPLOAD_URL, {
      method: 'POST',
      body: form,
      signal: controller.signal,
    });

    let result: {
      success?: boolean;
      data?: { url?: string };
      error?: { message?: string };
    };
    try {
      result = await response.json() as typeof result;
    } catch {
      throw new ImageUploadError('Image hosting returned an invalid response.', 502);
    }

    if (!response.ok || !result.success || !result.data?.url) {
      console.error('[image-upload] ImgBB upload failed with status', response.status);
      throw new ImageUploadError('Image upload failed. Please try again.', 502);
    }

    const imageUrl = new URL(result.data.url);
    if (imageUrl.protocol !== 'https:') {
      throw new ImageUploadError('Image hosting returned an invalid image URL.', 502);
    }
    return imageUrl.toString();
  } catch (error) {
    if (error instanceof ImageUploadError) {
      throw error;
    }
    if (error instanceof Error && error.name === 'AbortError') {
      throw new ImageUploadError('Image hosting did not respond within 30 seconds. Please retry.', 504);
    }
    console.error('[image-upload] Could not reach ImgBB.');
    throw new ImageUploadError('Image hosting is temporarily unavailable.', 502);
  } finally {
    clearTimeout(timeout);
  }
};
