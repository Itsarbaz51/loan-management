import crypto from 'crypto';

const getKey = () => {
  const key = process.env.BANK_ENCRYPTION_KEY;

  if (!key) {
    throw new Error('BANK_ENCRYPTION_KEY is missing');
  }

  const buffer = Buffer.from(key, 'base64');

  if (buffer.length !== 32) {
    throw new Error('BANK_ENCRYPTION_KEY must decode to 32 bytes');
  }

  return buffer;
};

export const encryptValue = (value) => {
  if (!value) return '';

  const iv = crypto.randomBytes(12);
  const cipher = crypto.createCipheriv('aes-256-gcm', getKey(), iv);

  const encrypted = Buffer.concat([
    cipher.update(String(value), 'utf8'),
    cipher.final(),
  ]);

  const authTag = cipher.getAuthTag();

  return [
    iv.toString('hex'),
    authTag.toString('hex'),
    encrypted.toString('hex'),
  ].join(':');
};

export const decryptValue = (value) => {
  if (!value) return '';

  const [ivHex, authTagHex, encryptedHex] = value.split(':');

  if (!ivHex || !authTagHex || !encryptedHex) {
    throw new Error('Invalid encrypted value');
  }

  const decipher = crypto.createDecipheriv(
    'aes-256-gcm',
    getKey(),
    Buffer.from(ivHex, 'hex'),
  );

  decipher.setAuthTag(Buffer.from(authTagHex, 'hex'));

  const decrypted = Buffer.concat([
    decipher.update(Buffer.from(encryptedHex, 'hex')),
    decipher.final(),
  ]);

  return decrypted.toString('utf8');
};
