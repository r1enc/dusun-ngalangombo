# Situs Dusun Ngalangombo

Situs informasi ringan berbahasa Indonesia. Halaman publik dibuat dengan Astro; panel pengurus dan API berjalan di Cloudflare Pages, memakai Firebase Authentication, Firestore REST, dan ImageKit.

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

## Cloudflare Pages

Konfigurasi Pages ada di `wrangler.jsonc`. Hubungkan repository ke Cloudflare Pages dengan production branch `main`, build command `npm run build`, dan output directory `dist`. Untuk deploy manual ke project Pages yang sudah dibuat, login satu kali dengan `npx wrangler login`, lalu jalankan `npm run deploy`.

Atur variabel publik Firebase di build environment Cloudflare:

- `PUBLIC_FIREBASE_API_KEY`
- `PUBLIC_FIREBASE_AUTH_DOMAIN`
- `PUBLIC_FIREBASE_PROJECT_ID`
- `PUBLIC_FIREBASE_APP_ID`
- `PUBLIC_FIREBASE_MESSAGING_SENDER_ID`
- `PUBLIC_SITE_URL`
- `PUBLIC_IMAGEKIT_PUBLIC_KEY`
- `PUBLIC_IMAGEKIT_URL_ENDPOINT`

Tambahkan `IMAGEKIT_PRIVATE_KEY` sebagai secret di Settings → Variables and Secrets pada project Pages, jangan masukkan ke kode atau Git. Tambahkan domain `pages.dev` atau domain kustom ke daftar Authorized domains Firebase Authentication. Pastikan Rules Firestore sudah di-deploy sebelum menguji dashboard.

## Konten dan peta

Admin mengelola `news`, `umkm`, `galleryAlbums`, dan `mapPlaces`. File foto dikirim langsung ke ImageKit memakai signature yang dibuat API Pages Function. Berita/UMKM/titik peta berstatus `published` dibaca halaman publik.

Polygon peta saat ini masih ilustrasi. Ganti dengan batas resmi dan koordinat fasilitas sebelum dipakai sebagai informasi geografis.

## Rute

- `/`, `/profil/`, `/umkm/`, `/berita/`, `/galeri/`, `/penduduk/`, `/kontak/`
- `/admin/login/`, `/admin/`
