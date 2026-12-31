export const site = {
  name: 'Dukuh Ngalangombo',
  brand: 'ngalangombo',
  tagline: 'Satu dukuh, banyak cerita.',
  address: 'Kalurahan Dadapayu, Kapanewon Semanu, Kabupaten Gunung Kidul',
  intro: 'Ruang informasi warga dan siapa pun yang ingin mengenal Dukuh Ngalangombo.',
};

export const navigation = [
  { label: 'Beranda', href: '/' },
  { label: 'Profil', href: '/profil/' },
  { label: 'UMKM', href: '/umkm/' },
  { label: 'Berita', href: '/berita/' },
  { label: 'Galeri', href: '/galeri/' },
  { label: 'Penduduk', href: '/penduduk/' },
];

export const regions = [
  { code: 'RT 01', color: '#b7c9d4', short: '01' },
  { code: 'RT 02', color: '#d7b6be', short: '02' },
  { code: 'RT 03', color: '#ead9a4', short: '03' },
  { code: 'RT 04', color: '#dca08c', short: '04' },
];

export const places: Array<{ name: string; category: string; rt: string; x: number; y: number; icon: string }> = [];
export const news: Array<{ slug: string; title: string; category: string; date: string; summary: string; body: string }> = [];
export const umkm: Array<{ slug: string; name: string; category: string; summary: string; description: string; area: string }> = [];
