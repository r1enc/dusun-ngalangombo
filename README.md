# Situs Dusun Ngalangombo

Situs informasi ringan berbahasa Indonesia untuk Dusun Ngalangombo. Dibuat dengan Astro, Firebase Cloud Firestore/Auth/Functions, ImageKit, dan peta SVG interaktif.

## Jalankan lokal

1. Salin `.env.example` menjadi `.env`.
2. Isi konfigurasi Firebase Web App dan ImageKit public settings. Halaman publik tetap dapat dibuka tanpa Firebase, tetapi login admin dan konten Firestore tidak aktif.
3. Pasang dependensi lalu jalankan:

   ```powershell
   npm install
   npm run dev
   ```

4. Buka URL yang dicetak Astro.

## Firebase

1. Buat project Firebase terpisah untuk development dan produksi.
2. Aktifkan Cloud Firestore, Firebase Authentication dengan Email/Password, Firebase App Check reCAPTCHA v3, dan Cloud Functions.
3. Salin konfigurasi Firebase Web App ke `.env` lokal sebagai `PUBLIC_FIREBASE_*`.
4. Deploy Firestore Rules dari `firestore.rules` dan tinjau akses dengan akun publik serta admin sebelum memakai data produksi.
5. Buat akun admin di Firebase Authentication, lalu buat dokumen `admins/{UID_AUTH}` di Firestore. Isi `role` (string) dengan `admin` dan `active` (boolean) dengan `true`. Salin UID dari daftar Authentication, bukan alamat email, untuk ID dokumen. Tambahkan `email` (string) dan `createdAt` (timestamp) jika diinginkan. Dokumen role pertama dibuat manual lewat Firebase Console; aturan aplikasi melarang perubahan role dari browser.
6. Simpan private key ImageKit sebagai secret Firebase Functions:

   ```powershell
   firebase functions:secrets:set IMAGEKIT_PRIVATE_KEY
   ```

7. Deploy Functions dan Hosting:

   ```powershell
   npm run build
   firebase deploy --only firestore:rules,functions,hosting
   ```

## ImageKit

- Upload dimulai dari panel admin setelah login.
- Browser meminta token upload singkat ke callable Firebase Function.
- Function memeriksa dokumen `admins/{uid}` dan membuat signature memakai secret server.
- File diunggah langsung ke ImageKit; file ID, URL, ukuran, dan alt text disimpan di Firestore.
- Private key ImageKit hanya disimpan sebagai Firebase Functions secret.

## Konten dan data yang masih perlu diganti

- Koordinat serta polygon batas dusun dan masing-masing RT.
- Nama dan alamat administratif resmi.
- Fasilitas dan titik lokasi sebenarnya.
- Sejarah, berita, data penduduk agregat, UMKM, foto, dan kontak yang telah disetujui.
- `site` URL dan sitemap setelah domain final diketahui.

Geometri peta yang ada merupakan ilustrasi tata letak untuk review visual dan interaksi. Jangan dipakai sebagai batas geografis resmi. Panel admin saat ini dapat mengelola titik tempat, tetapi polygon batas RT/dusun masih perlu dimasukkan melalui source map sampai editor geometri tersedia.

Daftar berita, daftar UMKM, dan marker peta membaca dokumen berstatus `published` dari Firestore Lite. Perubahan itu tampil saat halaman dibuka kembali. Halaman publik lain dirender statis. Jika slug atau metadata detail perlu dirender menjadi halaman SEO tersendiri, data perlu dimasukkan ke source data saat ini dan situs dibangun ulang; sinkronisasi otomatis dari Firestore untuk route detail belum disediakan.

## Struktur koleksi Firestore

- `news`
- `umkm`
- `galleryAlbums`
- `galleryPhotos`
- `mapRegions`
- `mapPlaces`
- `populationStats`
- `siteSettings`
- `admins` (role pengurus; dokumen ID harus sama dengan UID Firebase Authentication)

Dokumen yang dapat dibaca publik hanya boleh berisi data publik. Jangan menaruh nomor privat, catatan internal, atau data pribadi warga pada dokumen yang dapat dibaca publik.

## Rute

- `/`
- `/profil/`
- `/umkm/`
- `/berita/`
- `/galeri/`
- `/penduduk/`
- `/kontak/`
- `/admin/login/`
- `/admin/`
