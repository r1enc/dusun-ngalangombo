import { onCall, HttpsError } from 'firebase-functions/v2/https';
import { defineSecret } from 'firebase-functions/params';
import ImageKit from '@imagekit/nodejs';

const imageKitPrivateKey = defineSecret('IMAGEKIT_PRIVATE_KEY');

export const getImageKitUploadAuth = onCall(
  { enforceAppCheck: true, secrets: [imageKitPrivateKey] },
  async (request) => {
    if (!request.auth || request.auth.token.admin !== true) {
      throw new HttpsError('permission-denied', 'Akses pengurus diperlukan.');
    }
    const privateKey = imageKitPrivateKey.value();
    if (!privateKey) {
      throw new HttpsError('failed-precondition', 'Konfigurasi ImageKit belum lengkap.');
    }
    const imagekit = new ImageKit({ privateKey });
    return imagekit.helper.getAuthenticationParameters();
  },
);
