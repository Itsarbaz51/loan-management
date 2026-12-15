import multer from 'multer';
import { ApiError } from '../lib/ApiError.js';

const allowedMimeTypes = [
  'image/jpeg',
  'image/png',
  'image/webp',
  'application/pdf',
];

const upload = multer({
  storage: multer.memoryStorage(),

  limits: {
    fileSize: 5 * 1024 * 1024,
    files: 20,
  },

  fileFilter: (req, file, callback) => {
    if (!allowedMimeTypes.includes(file.mimetype)) {
      return callback(
        ApiError.badRequest('Only JPG, PNG, WEBP and PDF files are allowed'),
      );
    }

    callback(null, true);
  },
});

export const customerUpload = upload.fields([
  { name: 'photograph', maxCount: 1 },
  { name: 'panDocument', maxCount: 1 },
  { name: 'aadhaarDocument', maxCount: 1 },
  { name: 'addressProof', maxCount: 1 },
  { name: 'salarySlips', maxCount: 10 },
  { name: 'incomeProof', maxCount: 1 },
  { name: 'bankStatement', maxCount: 5 },
  { name: 'employmentProof', maxCount: 1 },
]);
