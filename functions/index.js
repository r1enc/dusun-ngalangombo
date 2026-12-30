import { onCall, HttpsError } from 'firebase-functions/v2/https';
import { defineSecret } from 'firebase-functions/params';
import { initializeApp } from 'firebase-admin/app';
import { getFirestore } from 'firebase-admin/firestore';
import ImageKit from '@imagekit/nodejs';

initializeApp();
const imageKitPrivateKey = defineSecret('IMAGEKIT_PRIVATE_KEY');

export const getImageKitUploadAuth = onCall(
  { enforceAppCheck: true, secrets: [imageKitPrivateKey] },
  async (request) => {
    const adminRecord = request.auth
      ? await getFirestore().collection('admins').doc(request.auth.uid).get()
      : null;
    if (!adminRecord?.exists || adminRecord.data()?.role !== 'admin' || adminRecord.data()?.active !== true) {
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
