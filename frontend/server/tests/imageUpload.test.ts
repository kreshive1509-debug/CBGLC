import assert from 'node:assert/strict';
import test from 'node:test';
import {
  hasValidImageSignature,
  ImageUploadError,
  isSupportedImageType,
  uploadImageToImgBB,
} from '../utils/imageUpload.js';

test('accepts supported image MIME types and verifies their file signatures', () => {
  assert.equal(isSupportedImageType('image/jpeg'), true);
  assert.equal(isSupportedImageType('image/png'), true);
  assert.equal(isSupportedImageType('image/webp'), true);
  assert.equal(isSupportedImageType('image/gif'), true);
  assert.equal(isSupportedImageType('image/svg+xml'), false);

  assert.equal(hasValidImageSignature(Buffer.from([0xff, 0xd8, 0xff]), 'image/jpeg'), true);
  assert.equal(hasValidImageSignature(Buffer.from('not an image'), 'image/png'), false);
  assert.equal(hasValidImageSignature(Buffer.from('GIF89a'), 'image/gif'), true);
  assert.equal(
    hasValidImageSignature(Buffer.from('RIFF0000WEBP'), 'image/webp'),
    true,
  );
});

test('fails explicitly when the server-side ImgBB key is not configured', async () => {
  const previousKey = process.env.IMGBB_API_KEY;
  delete process.env.IMGBB_API_KEY;

  try {
    await assert.rejects(
      uploadImageToImgBB(Buffer.from([0xff, 0xd8, 0xff]), 'image.jpg'),
      (error: unknown) => error instanceof ImageUploadError && error.statusCode === 503,
    );
  } finally {
    if (previousKey === undefined) {
      delete process.env.IMGBB_API_KEY;
    } else {
      process.env.IMGBB_API_KEY = previousKey;
    }
  }
});
