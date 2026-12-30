export interface FirebaseConfig {
  apiKey: string;
  authDomain: string;
  projectId: string;
  appId: string;
  messagingSenderId?: string;
}

export function getFirebaseConfig(): FirebaseConfig | null {
  const { PUBLIC_FIREBASE_API_KEY: apiKey, PUBLIC_FIREBASE_AUTH_DOMAIN: authDomain, PUBLIC_FIREBASE_PROJECT_ID: projectId, PUBLIC_FIREBASE_APP_ID: appId, PUBLIC_FIREBASE_MESSAGING_SENDER_ID: messagingSenderId } = import.meta.env;
  if (!apiKey || !authDomain || !projectId || !appId) return null;
  return { apiKey, authDomain, projectId, appId, messagingSenderId };
}
