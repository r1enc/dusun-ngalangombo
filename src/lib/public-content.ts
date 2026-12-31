import { collection, getDocs, query, where } from 'firebase/firestore/lite';
import { db } from './firebase-public-db';

export interface PublishedContent extends Record<string, any> { id: string; slug?: string; status?: string; }

export async function getPublishedContent(collectionName: 'news' | 'umkm'): Promise<PublishedContent[]> {
  if (!db) throw new Error('Firebase belum dikonfigurasi untuk membaca konten publik.');
  const snapshot = await getDocs(query(collection(db, collectionName), where('status', '==', 'published')));
  return snapshot.docs.map((entry) => ({ id: entry.id, ...entry.data() })) as PublishedContent[];
}

export async function getPublishedBySlug(collectionName: 'news' | 'umkm', slug: string): Promise<PublishedContent | null> {
  const items = await getPublishedContent(collectionName);
  return items.find((item) => String(item.slug || item.id) === slug) || null;
}
