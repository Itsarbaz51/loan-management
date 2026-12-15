import ImageKit from '@imagekit/nodejs';
import { env } from './env.js';

const imagekit = new ImageKit({
  privateKey: env.IMAGEKIT_PRIVATE_KEY,
});

const urlEndpoint = 'https://ik.imagekit.io/o5k09yluk';

// Generate temporary signed document URL
export const generateSignedUrl = (filePath) => {
  if (!filePath) return null;

  return imagekit.helper.buildSrc({
    urlEndpoint,
    src: filePath,
    signed: true,
    expiresIn: 600,
  });
};

export default imagekit;