import { applicationDefault, initializeApp } from 'firebase-admin/app';
import { getAuth } from 'firebase-admin/auth';

const email = process.argv[2];
if (!email) throw new Error('Pemakaian: node set-admin-claim.mjs email-admin');

initializeApp({ credential: applicationDefault() });
const user = await getAuth().getUserByEmail(email);
await getAuth().setCustomUserClaims(user.uid, { ...(user.customClaims ?? {}), admin: true });
console.log(`Hak admin diberikan untuk ${email}. Minta pengguna keluar lalu masuk kembali.`);
