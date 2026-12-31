import { optimizedImageUrl } from './imagekit-url';

export interface CarouselPhoto { url: string; alt?: string; }

/** Attach a gentle, automatically rotating crossfade to a photo container. */
export function mountPhotoCarousel(container: HTMLElement, photos: CarouselPhoto[], width: number): boolean {
  const valid = photos.filter((photo) => typeof photo?.url === 'string' && photo.url.startsWith('https://'));
  if (valid.length < 2) return false;

  container.classList.add('photo-carousel');
  container.setAttribute('role', 'img');
  container.setAttribute('aria-label', `${valid.length} foto, berganti otomatis`);
  const layers = [document.createElement('img'), document.createElement('img')];
  layers[0].src = optimizedImageUrl(valid[0].url, width);
  layers[0].alt = valid[0].alt || '';
  layers[0].loading = 'lazy';
  layers[0].className = 'photo-carousel-current is-visible';
  layers[1].alt = '';
  layers[1].ariaHidden = 'true';
  layers[1].className = 'photo-carousel-next';
  container.replaceChildren(...layers);

  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return true;
  let current = 0;
  let index = 0;
  window.setInterval(() => {
    if (document.hidden || !container.isConnected) return;
    index = (index + 1) % valid.length;
    const incoming = layers[1 - current];
    const outgoing = layers[current];
    incoming.onload = () => {
      incoming.classList.add('is-visible');
      outgoing.classList.remove('is-visible');
      current = 1 - current;
      incoming.onload = null;
    };
    incoming.src = optimizedImageUrl(valid[index].url, width);
    incoming.alt = valid[index].alt || '';
  }, 4500);
  return true;
}
