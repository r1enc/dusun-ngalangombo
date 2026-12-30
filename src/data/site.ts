export const site = {
  name: 'Dusun Ngalangombo',
  brand: 'ngalangombo',
  tagline: 'Satu dusun, banyak cerita.',
  address: '[Kalurahan/Desa], [Kapanewon/Kecamatan], [Kabupaten], [Provinsi]',
  intro: 'Ruang informasi warga dan siapa pun yang ingin mengenal Dusun Ngalangombo.',
};

export const navigation = [
  { label: 'Beranda', href: '/' },
  { label: 'Profil', href: '/profil/' },
  { label: 'UMKM', href: '/umkm/' },
  { label: 'Kabar', href: '/berita/' },
  { label: 'Galeri', href: '/galeri/' },
  { label: 'Penduduk', href: '/penduduk/' },
];

export const regions = [
  { code: 'RT 01', color: '#b7c9d4', short: '01' },
  { code: 'RT 02', color: '#d7b6be', short: '02' },
  { code: 'RT 03', color: '#ead9a4', short: '03' },
  { code: 'RT 04', color: '#dca08c', short: '04' },
];

// Example markers make the map interactions reviewable; replace with confirmed places.
export const places = [
  { name: 'Contoh tempat RT 01', category: 'Data contoh', rt: 'RT 01', x: 32, y: 42, icon: '⌂' },
  { name: 'Contoh tempat RT 02', category: 'Data contoh', rt: 'RT 02', x: 37, y: 66, icon: '⌂' },
  { name: 'Contoh tempat RT 03', category: 'Data contoh', rt: 'RT 03', x: 49, y: 58, icon: '◉' },
  { name: 'Contoh tempat RT 04', category: 'Data contoh', rt: 'RT 04', x: 64, y: 30, icon: '⌂' },
];
export const news: Array<{ slug: string; title: string; category: string; date: string; summary: string; body: string }> = [];
export const umkm: Array<{ slug: string; name: string; category: string; summary: string; description: string; area: string }> = [];
