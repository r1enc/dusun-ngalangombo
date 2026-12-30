const endpoint = import.meta.env.PUBLIC_IMAGEKIT_URL_ENDPOINT;

export function optimizedImageUrl(url: string, width: number): string {
  if (!endpoint || !url.startsWith(endpoint)) return url;
  try {
    const imageUrl = new URL(url);
    imageUrl.searchParams.set('tr', `w-${width},q-80,f-auto`);
    return imageUrl.toString();
  } catch {
    return url;
  }
}
