
import crypto from "crypto";

const ALGORITHM = "aes-256-gcm";

const SECRET_KEY = process.env.CRYPTO_SECRET;

if (!SECRET_KEY || Buffer.from(SECRET_KEY, "hex").length !== 32) {
  throw new Error(
    "CRYPTO_SECRET must be a valid 32-byte hexadecimal key"
  );
}

const KEY = Buffer.from(SECRET_KEY, "hex");

// Encrypt
export const encrypt = (text) => {
  const iv = crypto.randomBytes(12);

  const cipher = crypto.createCipheriv(ALGORITHM, KEY, iv);

  let encrypted = cipher.update(text, "utf8", "hex");
  encrypted += cipher.final("hex");

  const authTag = cipher.getAuthTag();

  return [
    iv.toString("hex"),
    authTag.toString("hex"),
    encrypted,
  ].join(":");
};

// Decrypt
export const decrypt = (encryptedText) => {
  try {
    const [ivHex, authTagHex, encrypted] = encryptedText.split(":");

    if (!ivHex || !authTagHex || !encrypted) {
      throw new Error("Invalid encrypted data");
    }

    const decipher = crypto.createDecipheriv(
      ALGORITHM,
      KEY,
      Buffer.from(ivHex, "hex")
    );

    decipher.setAuthTag(Buffer.from(authTagHex, "hex"));

    let decrypted = decipher.update(encrypted, "hex", "utf8");
    decrypted += decipher.final("utf8");

    return decrypted;
  } catch {
    return null;
  }
};
