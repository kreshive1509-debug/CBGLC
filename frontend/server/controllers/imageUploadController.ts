import type { NextFunction, Request, Response } from 'express';
import multer from 'multer';
import {
  hasValidImageSignature,
  ImageUploadError,
  isSupportedImageType,
  uploadImageToImgBB,
} from '../utils/imageUpload.js';

const MAX_IMAGE_SIZE = 3 * 1024 * 1024;
const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: MAX_IMAGE_SIZE, files: 1 },
  fileFilter(_req, file, callback) {
    if (!isSupportedImageType(file.mimetype)) {
      callback(new ImageUploadError('Only JPEG, PNG, WebP, and GIF images are supported.', 415));
      return;
    }
    callback(null, true);
  },
}).single('image');

export const uploadImage = (req: Request, res: Response, next: NextFunction) => {
  upload(req, res, async (error: unknown) => {
    if (error) {
      if (error instanceof ImageUploadError) {
        res.status(error.statusCode).json({ error: error.message });
        return;
      }
      if (error instanceof multer.MulterError) {
        const statusCode = error.code === 'LIMIT_FILE_SIZE' ? 413 : 400;
        const message = error.code === 'LIMIT_FILE_SIZE'
          ? 'Image must be 3 MB or smaller.'
          : 'Upload exactly one image file using the image field.';
        res.status(statusCode).json({ error: message });
        return;
      }
      next(error);
      return;
    }

    if (!req.file) {
      res.status(400).json({ error: 'Select an image file to upload.' });
      return;
    }
    if (!hasValidImageSignature(req.file.buffer, req.file.mimetype)) {
      res.status(415).json({ error: 'The uploaded file content is not a supported image.' });
      return;
    }

    try {
      const url = await uploadImageToImgBB(req.file.buffer, req.file.originalname, req.file.mimetype);
      res.status(200).json({ url });
    } catch (uploadError) {
      if (uploadError instanceof ImageUploadError) {
        res.status(uploadError.statusCode).json({ error: uploadError.message });
        return;
      }
      next(uploadError);
    }
  });
};
