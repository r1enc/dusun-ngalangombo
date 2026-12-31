import { optimizedImageUrl } from './imagekit-url';

export interface CarouselPhoto { url: string; alt?: string; }

export function mountPhotoGallery(container: HTMLElement, photos: CarouselPhoto[], width: number, fallbackAlt = 'Foto kegiatan warga'): boolean {
  const valid = photos.filter((photo) => typeof photo?.url === 'string' && photo.url.startsWith('https://'));
  if (!valid.length) return false;
  const stage = document.createElement('div');
  stage.className = 'news-photo-stage';
  const main = document.createElement('img');
  main.className = 'news-photo-main';
  main.src = optimizedImageUrl(valid[0].url, width);
  main.alt = valid[0].alt || fallbackAlt;
  const updateRatio = () => { if (main.naturalWidth && main.naturalHeight) stage.style.aspectRatio = `${main.naturalWidth} / ${main.naturalHeight}`; };
  main.addEventListener('load', updateRatio);
  stage.append(main);
  container.replaceChildren(stage);
  if (main.complete) updateRatio();
  if (valid.length === 1) return true;

  const thumbs = document.createElement('div');
  thumbs.className = 'news-photo-thumbnails';
  thumbs.setAttribute('aria-label', 'Pilih foto berita');
  let active = 0;
  const show = (index: number) => {
    active = (index + valid.length) % valid.length;
    const photo = valid[active];
    main.style.opacity = '0.35';
    window.setTimeout(() => { main.src = optimizedImageUrl(photo.url, width); main.alt = photo.alt || fallbackAlt; main.style.opacity = '1'; updateRatio(); }, 160);
    thumbs.querySelectorAll<HTMLButtonElement>('button').forEach((button, buttonIndex) => {
      button.classList.toggle('active', buttonIndex === active);
      button.setAttribute('aria-pressed', String(buttonIndex === active));
    });
  };
  valid.forEach((photo, index) => {
    const button = document.createElement('button');
    button.type = 'button';
    button.className = `news-photo-thumb${index === 0 ? ' active' : ''}`;
    button.setAttribute('aria-label', `Tampilkan foto ${index + 1} dari ${valid.length}`);
    button.setAttribute('aria-pressed', String(index === 0));
    const image = document.createElement('img');
    image.src = optimizedImageUrl(photo.url, 220);
    image.alt = '';
    image.loading = 'lazy';
    button.append(image);
    button.addEventListener('click', () => show(index));
    thumbs.append(button);
  });
  container.append(thumbs);
  if (!window.matchMedia('(prefers-reduced-motion: reduce)').matches) window.setInterval(() => { if (!document.hidden && container.isConnected) show(active + 1); }, 5000);
  return true;
}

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
  const updateRatio = (image: HTMLImageElement) => { if (image.naturalWidth && image.naturalHeight) container.style.aspectRatio = `${image.naturalWidth} / ${image.naturalHeight}`; };
  layers[0].addEventListener('load', () => updateRatio(layers[0]));
  if (layers[0].complete) updateRatio(layers[0]);

  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return true;
  let current = 0;
  let index = 0;
  window.setInterval(() => {
    if (document.hidden || !container.isConnected) return;
    index = (index + 1) % valid.length;
    const incoming = layers[1 - current];
    const outgoing = layers[current];
    incoming.onload = () => {
      updateRatio(incoming);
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
