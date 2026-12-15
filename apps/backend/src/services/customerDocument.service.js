import { randomUUID } from 'crypto';
import { toFile } from '@imagekit/nodejs';
import { readFile } from 'node:fs/promises';

import imagekit, {
  generateSignedUrl,
} from '../config/imagekit.js';

import { ApiError } from '../lib/ApiError.js';

const documentFields = [
  'photograph',
  'panDocument',
  'aadhaarDocument',
  'addressProof',
  'salarySlips',
  'incomeProof',
  'bankStatement',
  'employmentProof',
];

const multipleDocumentFields = [
  'salarySlips',
  'bankStatement',
];

// Upload single private document
const uploadOne = async (file, customerId, fieldName) => {
  const safeName = file.originalname
    .replace(/[^a-zA-Z0-9._-]/g, '_')
    .slice(-100);

  const fileName = `${randomUUID()}-${safeName}`;

  try {
    const fileBuffer =
      file.buffer ?? (await readFile(file.path));

    const response = await imagekit.files.upload({
      file: await toFile(fileBuffer, fileName),
      fileName,
      folder: `/microfinance/customers/${customerId}/${fieldName}`,
      isPrivateFile: true,
      useUniqueFileName: true,
    });

    return {
      fileId: response.fileId,
      filePath: response.filePath,
      url: response.url,
      originalName: file.originalname,
      mimeType: file.mimetype,
      size: file.size,
      uploadedAt: new Date(),
    };
  } catch (error) {
    throw ApiError.internal(
      'Customer document upload failed',
    );
  }
};

// Upload customer documents
export const uploadCustomerDocuments = async (
  files,
  customerId,
) => {
  const documents = {};

  for (const field of documentFields) {
    const fieldFiles = files?.[field];

    if (!fieldFiles?.length) continue;

    const uploaded = await Promise.all(
      fieldFiles.map((file) =>
        uploadOne(file, customerId, field),
      ),
    );

    documents[field] =
      multipleDocumentFields.includes(field)
        ? uploaded
        : uploaded[0];
  }

  return documents;
};

// Generate signed URL for a single document
const signDocument = (document) => {
  if (!document?.filePath) return null;

  const file =
    typeof document.toObject === 'function'
      ? document.toObject()
      : document;

  return {
    ...file,
    url: generateSignedUrl(file.filePath),
  };
};

// Generate signed URLs for all customer documents
export const signCustomerDocuments = (documents) => {
  if (!documents) return {};

  const signedDocuments = {};

  for (const field of documentFields) {
    const value = documents[field];

    if (multipleDocumentFields.includes(field)) {
      signedDocuments[field] = Array.isArray(value)
        ? value.map(signDocument).filter(Boolean)
        : [];
    } else {
      signedDocuments[field] = signDocument(value);
    }
  }

  return signedDocuments;
};