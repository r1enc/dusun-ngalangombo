import { getApp, getApps, initializeApp } from 'firebase/app';

const env = import.meta.env;
const required = [env.PUBLIC_FIREBASE_API_KEY, env.PUBLIC_FIREBASE_AUTH_DOMAIN, env.PUBLIC_FIREBASE_PROJECT_ID, env.PUBLIC_FIREBASE_APP_ID];
export const firebaseReady = required.every(Boolean);
export const app = firebaseReady ? (getApps().length ? getApp() : initializeApp({
  apiKey: env.PUBLIC_FIREBASE_API_KEY,
  authDomain: env.PUBLIC_FIREBASE_AUTH_DOMAIN,
  projectId: env.PUBLIC_FIREBASE_PROJECT_ID,
  appId: env.PUBLIC_FIREBASE_APP_ID,
  messagingSenderId: env.PUBLIC_FIREBASE_MESSAGING_SENDER_ID,
})) : null;

export const appCheckReady = app && env.PUBLIC_FIREBASE_APPCHECK_SITE_KEY && typeof window !== 'undefined'
  ? import('firebase/app-check').then(({ initializeAppCheck, ReCaptchaV3Provider }) => initializeAppCheck(app, { provider: new ReCaptchaV3Provider(env.PUBLIC_FIREBASE_APPCHECK_SITE_KEY), isTokenAutoRefreshEnabled: true }))
  : Promise.resolve(null);
