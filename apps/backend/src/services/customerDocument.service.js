import { randomUUID } from 'crypto';
import { toFile } from '@imagekit/nodejs';

import imagekit from '../config/imagekit.js';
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

const uploadOne = async (file, customerId, fieldName) => {
  const safeName = file.originalname
    .replace(/[^a-zA-Z0-9._-]/g, '_')
    .slice(-100);

  const fileName = `${randomUUID()}-${safeName}`;

  try {
    const response = await imagekit.files.upload({
      file: await toFile(file.buffer, fileName),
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
    throw ApiError.internal('Customer document upload failed');
  }
};

export const uploadCustomerDocuments = async (files, customerId) => {
  const documents = {};

  for (const field of documentFields) {
    const fieldFiles = files?.[field];

    if (!fieldFiles?.length) continue;

    const uploaded = await Promise.all(
      fieldFiles.map((file) => uploadOne(file, customerId, field)),
    );

    documents[field] =
      field === 'salarySlips' || field === 'bankStatement'
        ? uploaded
        : uploaded[0];
  }

  return documents;
};
