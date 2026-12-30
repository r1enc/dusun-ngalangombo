# Situs Dusun Ngalangombo

Situs informasi ringan berbahasa Indonesia. Halaman publik dibuat dengan Astro; panel pengurus berjalan melalui Netlify SSR, Firebase Authentication, Firestore REST, dan ImageKit.

## Jalankan lokal

Gunakan Node.js 22.12 atau lebih baru, lalu:

```powershell
cd D:\Dukuh\site
npm install
npm run dev
```

Salin `.env.example` menjadi `.env` dan isi konfigurasi Firebase Web, ImageKit, serta URL situs. File `.env` diabaikan Git dan tidak diunggah ke repository.

## Firebase

1. Aktifkan Email/Password di Firebase Authentication dan buat akun pengurus.
2. Aktifkan Firestore Database.
3. Ambil UID akun dari Authentication → Users. Buat dokumen `admins/{UID}` dengan field:
   - `email` (string): email akun Authentication (opsional, tetapi disarankan)
   - `role` (string): `admin`
   - `active` (boolean): `true`
4. Pasang rules dari repository:

   ```powershell
   npx -y firebase-tools@latest login
   npx -y firebase-tools@latest deploy --only firestore:rules --project dusun-ngalangombo
   ```

Panel login memvalidasi token Firebase di server, mencocokkan email/UID/role/active dengan `admins/{UID}`, lalu membuat cookie sesi HttpOnly. Operasi admin ke Firestore meneruskan token akun tersebut, sehingga Firestore Rules tetap menjadi pemeriksa akses. Tidak ada service-account key di server situs.

## Netlify

Hubungkan repository ke Netlify dengan build command `npm run build` dan publish directory `dist-netlify` (sudah tercatat di `netlify.toml`). Tambahkan variabel environment berikut pada Netlify:

- `PUBLIC_FIREBASE_API_KEY`
- `PUBLIC_FIREBASE_AUTH_DOMAIN`
- `PUBLIC_FIREBASE_PROJECT_ID`
- `PUBLIC_FIREBASE_APP_ID`
- `PUBLIC_FIREBASE_MESSAGING_SENDER_ID`
- `PUBLIC_IMAGEKIT_PUBLIC_KEY`
- `PUBLIC_IMAGEKIT_URL_ENDPOINT`
- `IMAGEKIT_PRIVATE_KEY` (secret server, jangan masukkan ke kode atau Git)
- `PUBLIC_SITE_URL`

Tambahkan domain Netlify ke daftar Authorized domains Firebase Authentication. Pastikan Rules Firestore sudah di-deploy sebelum menguji dashboard.

## Konten dan peta

Admin mengelola `news`, `umkm`, `galleryAlbums`, dan `mapPlaces`. File foto dikirim langsung ke ImageKit memakai signature yang dibuat API server Netlify. Berita/UMKM/titik peta berstatus `published` dibaca halaman publik.

Polygon peta saat ini masih ilustrasi. Ganti dengan batas resmi dan koordinat fasilitas sebelum dipakai sebagai informasi geografis.

## Rute

- `/`, `/profil/`, `/umkm/`, `/berita/`, `/galeri/`, `/penduduk/`, `/kontak/`
- `/admin/login/`, `/admin/`
