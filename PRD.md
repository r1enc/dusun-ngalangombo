# PRD Situs Informasi Dusun

## Tujuan dokumen

Dokumen ini menjadi sumber kebutuhan produk dan implementasi untuk situs resmi informasi **[NAMA DUSUN]**. Situs ditujukan terutama bagi warga dan pengunjung yang membuka halaman melalui ponsel. Situs perlu cepat, mudah dibaca, mudah dikelola pengurus, dan menyediakan peta dusun interaktif dengan tata visual yang sangat dekat dengan referensi Dusun Cangkring yang diberikan.

Dokumen ini menetapkan perilaku dan kriteria penerimaan agar implementasi dapat dilakukan bertahap tanpa menebak isi, data, maupun keadaan alur. Semua teks di dalam kurung siku merupakan placeholder dan harus diganti dengan data yang dikonfirmasi pemilik situs sebelum publikasi.

## Ringkasan keputusan produk

| Area | Keputusan |
|---|---|
| Framework | Astro, dengan halaman publik yang ringan dan JavaScript hanya pada bagian interaktif |
| Database | Firebase Cloud Firestore |
| Login pengurus | Firebase Authentication |
| Keamanan endpoint | Firebase App Check dan Firebase Cloud Functions untuk operasi istimewa |
| Media | ImageKit untuk foto dan turunannya; Firestore menyimpan metadata dan referensi aset |
| Peta | Leaflet dengan geometri GeoJSON milik dusun yang menjadi objek situs |
| Hosting | Firebase Hosting untuk hasil build statis; endpoint admin, upload-signature, dan trigger build melalui Firebase Functions |
| Bahasa | Bahasa Indonesia |
| Pengguna utama | Warga, calon pengunjung, pelaku UMKM, dan pengurus/admin dusun |

## Latar belakang dan masalah

Warga dan pengunjung membutuhkan satu situs yang dapat dibuka dengan nyaman di ponsel untuk mencari informasi dusun, kabar kegiatan, usaha warga, foto, lokasi fasilitas, serta kontak penting. Pengurus membutuhkan cara yang aman dan sederhana untuk mengelola kabar, foto, UMKM, lokasi, dan informasi situs tanpa mengubah kode.

Peta menjadi bagian penting situs. Peta harus membantu pengguna mengenali batas dusun, pembagian RT, fasilitas, jalan, dan sungai melalui tampilan yang jelas dan interaksi sederhana.

## Sasaran dan indikator keberhasilan

### Sasaran

1. Menyediakan informasi dusun melalui halaman publik yang mudah digunakan di ponsel.
2. Memberi pengurus alur admin untuk membuat, mengedit, meninjau, menerbitkan, dan mengarsipkan konten.
3. Menampilkan peta interaktif dengan filter RT, titik fasilitas, legenda, zoom, dan informasi tempat.
4. Membantu halaman publik ditemukan melalui pencarian lokal dan pencarian nama dusun.
5. Menghindari pengumpulan data pribadi warga yang tidak dibutuhkan.

### Indikator keberhasilan

- Semua rute utama dapat digunakan pada lebar layar 360 px dan layar desktop.
- Semua aksi penting dapat diselesaikan dengan sentuhan dan keyboard.
- Pengunjung dapat menemukan satu fasilitas pada peta dalam paling banyak tiga aksi setelah membuka bagian peta.
- Admin dapat menerbitkan kabar, menambah UMKM, dan mengunggah galeri tanpa bantuan developer.
- Tidak ada data draft, data admin, nomor telepon pribadi, atau kredensial yang tampil ke publik.
- Setiap halaman publik memiliki title, description, canonical, dan metadata sosial yang sesuai.
- Tidak ada gambar berukuran asli besar yang dikirim ke layar ponsel bila varian yang lebih kecil tersedia.

## Pengguna dan hak akses

### Pengunjung

Pengunjung tidak perlu login. Mereka dapat melihat konten terbit, mencari dan memfilter kabar, membuka detail UMKM, melihat galeri, memakai peta, dan membuka kontak publik.

### Admin pengurus

Admin harus login dengan Firebase Authentication. Role admin disimpan pada dokumen `admins/{uid}` di Firestore dengan `role: "admin"` dan `active: true`. Dokumen ID harus sama dengan UID Authentication dan hanya dapat dikelola melalui proses administratif tepercaya. Admin dapat mengelola konten.

### Editor konten

Editor dapat membuat, mengedit, dan menyimpan draft konten. Izin menerbitkan konten dapat dibatasi ke admin jika pengurus menghendaki alur persetujuan. MVP menggunakan satu role `admin` kecuali kebutuhan role tambahan disetujui.

## Peta situs dan rute

| Rute | Tujuan | Status konten |
|---|---|---|
| `/` | Beranda dan ringkasan dusun | Publik |
| `/profil` | Sejarah, wilayah, fasilitas, pengurus, peta | Publik |
| `/umkm` | Daftar usaha dan jasa warga | Publik |
| `/umkm/[slug]` | Detail satu usaha | Publik |
| `/berita` | Daftar kabar, cari, filter kategori, pagination | Publik |
| `/berita/[slug]` | Artikel kabar | Publik |
| `/galeri` | Album atau kumpulan foto kegiatan | Publik |
| `/galeri/[slug]` | Foto dalam satu album | Publik |
| `/penduduk` | Statistik penduduk agregat dan peta RT | Publik; tanpa identitas personal |
| `/kontak` | Kontak, lokasi, peta, nomor penting terverifikasi | Publik |
| `/admin/login` | Login pengurus | Noindex |
| `/admin` | Dashboard konten | Noindex dan wajib autentikasi |
| `/admin/[jenis-konten]` | Daftar dan form pengelolaan konten | Noindex dan wajib autentikasi |
| `/404` | Halaman tidak ditemukan dengan navigasi kembali | Publik |

Semua rute memakai header dan footer konsisten. Di ponsel, navigasi utama menjadi menu yang dapat dibuka/ditutup dan menyediakan tautan ke semua rute publik.

## Kebutuhan fungsional

### Beranda

- Menampilkan nama dan lokasi administratif dusun, kalimat sambutan, foto utama, dan CTA menuju profil.
- Menampilkan ringkasan jumlah RT, kabar terbaru, beberapa UMKM atau foto pilihan, serta preview peta.
- Setiap kartu memiliki tautan yang jelas menuju halaman detail.
- Bila suatu koleksi kosong, gunakan empty state yang ramah dan jangan menampilkan kartu contoh sebagai data nyata.

### Profil

- Memuat sejarah singkat, informasi wilayah, fasilitas, daftar pengurus yang disetujui untuk dipublikasikan, dan peta.
- Menyediakan daftar isi bagian yang menuju anchor di halaman.
- Nama pengurus, nomor, dan informasi personal hanya dipublikasikan setelah ada konfirmasi dan persetujuan.

### Kabar

- Menampilkan artikel terbit terbaru lebih dulu.
- Mendukung pencarian judul dan isi ringkas, filter kategori, pagination, serta tautan ke artikel.
- Artikel memiliki judul, slug, ringkasan, isi, kategori, tanggal publikasi, cover, alt text cover, penulis/label redaksi, status, dan metadata SEO.
- Hasil pencarian kosong dan kategori kosong menampilkan pesan serta aksi untuk menghapus filter.
- Artikel draft hanya dapat dilihat admin/editor yang berwenang.

### UMKM

- Menampilkan daftar usaha terbit dengan foto, nama usaha, jenis, ringkasan, wilayah, dan CTA kontak.
- Halaman detail berisi deskripsi, layanan/produk, jam operasional jika tersedia, alamat/wilayah, galeri foto, dan kontak yang secara eksplisit disetujui untuk publik.
- Tautan WhatsApp dibangun dari nomor ternormalisasi dan hanya dirender bila nomor valid serta status tampil publik aktif.
- Tidak menampilkan rating, harga, alamat rinci, atau klaim usaha yang belum diberikan dan disetujui pemilik.

### Galeri

- Menampilkan album/kumpulan foto dengan thumbnail adaptif, judul, tanggal kegiatan jika tersedia, dan keterangan.
- Ketuk foto membuka lightbox yang dapat ditutup dengan tombol, Escape, atau aksi kembali yang sesuai.
- Lightbox memiliki tombol sebelumnya/berikutnya, indikator urutan, dan alt text.
- Foto yang belum memiliki izin publikasi tidak dapat diterbitkan.

### Penduduk

- Hanya menampilkan angka agregat yang disetujui, seperti jumlah warga per RT atau jumlah KK.
- Jangan membuat field atau halaman untuk nama, NIK, tanggal lahir, alamat rumah per warga, atau data sensitif individu.
- Jika data agregat belum tersedia, tampilkan status belum tersedia tanpa menebak angka.
- Peta RT dapat diakses dari halaman ini dan filter RT harus memiliki nama yang dapat dibaca screen reader.

### Kontak

- Menampilkan alamat publik, kanal komunikasi yang diverifikasi, peta, serta nomor darurat hanya bila sumber dan kelayakannya telah diverifikasi.
- Tombol WhatsApp/telepon hanya tampil bila nilai valid dan berstatus publik.
- Jika kontak admin belum diisi, tampilkan keterangan netral tanpa tautan kosong.

## Spesifikasi visual dan interaksi peta

### Sasaran visual

Peta mengikuti komposisi dan pola visual referensi Cangkring dengan kemiripan visual sangat tinggi: area peta lebar dengan sudut membulat, latar krem, bidang RT berwarna pastel berbeda, batas dusun luar berwarna gelap dan tegas, garis batas RT putus-putus, jalan terang dengan garis tepi, sungai berwarna biru pucat, label RT serif miring, dan ikon tempat gelap berbentuk lingkaran. Di atas peta terdapat filter berbentuk pil. Di bawahnya terdapat legenda dan instruksi penggunaan.

Gunakan struktur visual referensi, bukan koordinat atau data geografis Cangkring. Geometri, nama, fasilitas, jalan, dan titik harus berasal dari dusun sasaran dan data yang disetujui. Jangan menjiplak peta sebagai gambar raster; peta harus dibangun dari layer GeoJSON agar filter, zoom, klik, aksesibilitas, dan data dapat dipelihara.

### Layer dan elemen

1. Basemap dengan warna netral yang tidak bersaing dengan bidang RT.
2. Batas luar dusun: stroke gelap, tebal, tanpa fill yang menutupi layer RT.
3. Batas RT: stroke tipis putus-putus.
4. Polygon tiap RT: empat warna pastel yang konsisten antara peta dan chip filter.
5. Jalan: garis terang dengan outline tipis; nama jalan bila datanya tersedia.
6. Sungai: garis biru pucat.
7. Label RT: teks besar dan kontras, ditaruh di bagian yang tidak menutupi ikon penting.
8. Marker fasilitas: lingkaran gelap dengan ikon kategori yang konsisten.
9. Filter `Semua RT`, `RT 01`, dan seterusnya.
10. Kontrol zoom masuk/keluar dan reset tampilan; fullscreen tersedia hanya bila nyaman di ponsel.
11. Legenda batas dusun, batas RT, jalan, dan sungai.
12. Instruksi singkat, misalnya “Ketuk ikon untuk melihat keterangan tempatnya, atau pilih RT untuk mendekat ke wilayahnya.”

### Perilaku peta

- Keadaan awal menampilkan seluruh dusun dan semua RT.
- Memilih satu RT mengubah chip aktif, menonjolkan/menyaring layer sesuai perilaku referensi, dan menggeser/zoom ke batas RT tersebut.
- Memilih `Semua RT` mengembalikan semua polygon dan extent dusun.
- Klik marker membuka popup/panel berisi nama, kategori, RT, keterangan singkat, dan foto opsional.
- Pada ponsel, detail marker menggunakan panel yang tidak menghalangi kontrol utama dan dapat ditutup dengan mudah.
- Tombol reset mengembalikan posisi dan zoom awal.
- Peta menyediakan teks alternatif yang menjelaskan hubungan wilayah RT untuk screen reader; semua informasi penting di peta juga tersedia dalam daftar tempat/teks di luar canvas.
- Peta tidak boleh mengunci scroll halaman di ponsel. Interaksi drag dimulai pada area peta; kontrol dan gesture halaman tetap dapat digunakan.
- Jika tiles/basemap gagal, polygon wilayah, garis, label, dan marker lokal tetap ditampilkan jika sumbernya tersedia; tampilkan status gangguan basemap.

### Data peta

- `mapRegions`: kode RT, label, warna, GeoJSON `Polygon`/`MultiPolygon`, urutan, status publik.
- `mapBoundary`: GeoJSON batas dusun.
- `mapPlaces`: nama, kategori, RT, latitude, longitude, ringkasan, alamat publik opsional, asset cover opsional, status publik.
- `mapLines`: jalan/sungai sebagai GeoJSON bila jalur tersebut perlu digambar secara khusus.
- Validasi koordinat dalam rentang geografis yang masuk akal dan validasi ring/geometry sebelum publish.
- Peta harus tetap terbaca saat filter RT aktif dan saat lebar viewport kecil.

## Alur pengunjung

### Alur menemukan informasi dusun

1. Pengunjung membuka beranda dari pencarian atau tautan.
2. Header menampilkan nama dusun dan navigasi yang dapat digunakan dengan keyboard/sentuhan.
3. Pengunjung memilih Profil, Kabar, UMKM, Galeri, Penduduk, atau Kontak.
4. Halaman menampilkan konten terbit dan metadata yang relevan.
5. Jika data belum ada, halaman menjelaskan bahwa data belum tersedia dan menawarkan tautan kembali atau ke halaman terkait.

### Alur memakai peta

1. Pengunjung membuka bagian peta di Beranda, Profil, Penduduk, atau Kontak.
2. Peta mulai dari tampilan seluruh dusun, dengan chip Semua RT aktif.
3. Pengunjung memilih RT untuk memusatkan peta ke wilayah tersebut, atau mengetuk marker untuk melihat fasilitas.
4. Pengunjung membaca popup/panel dan mengikuti tautan kontak/petunjuk arah jika datanya tersedia.
5. Pengunjung menutup panel atau menekan reset untuk kembali ke keseluruhan peta.

## Alur admin

### Login

1. Admin membuka `/admin/login`.
2. Admin mengisi kredensial Firebase Authentication.
3. Sistem menampilkan indikator proses, lalu memverifikasi token dan role admin.
4. Jika berhasil, sistem mengarahkan ke dashboard.
5. Jika gagal, tampilkan pesan umum tanpa membocorkan apakah email terdaftar; izinkan mencoba ulang dan reset sandi bila reset diaktifkan.
6. Rute admin langsung yang dibuka tanpa sesi harus mengarahkan ke login dan menyimpan tujuan kembali secara aman.
7. Logout mengakhiri sesi dan mengarahkan ke halaman login.

### Membuat dan menerbitkan konten

1. Admin memilih jenis konten dari dashboard.
2. Admin memilih tambah baru.
3. Form menampilkan field wajib, field opsional, status draft, dan panduan konten.
4. Sistem memvalidasi field lokal sebelum penyimpanan; slug unik diperiksa sebelum publish.
5. Admin dapat menyimpan draft atau membuka preview.
6. Publish meminta konfirmasi ringkas yang menyebut jenis dan judul konten.
7. Sistem menyimpan `status=published`, `publishedAt`, `updatedAt`, dan `updatedBy` melalui operasi tepercaya.
8. Situs publik hanya menampilkan konten berstatus published.
9. Kegagalan jaringan mempertahankan input lokal yang tidak sensitif dan menyediakan aksi coba lagi.

### Upload foto melalui ImageKit

1. Admin memilih file dari perangkat.
2. UI memeriksa format, ukuran, dan jumlah file sebelum upload.
3. UI meminta token upload bertanda tangan dari endpoint Firebase Function setelah autentikasi dan pemeriksaan role.
4. File diunggah ke ImageKit menggunakan token sementara; private key ImageKit tidak pernah berada di browser atau repository.
5. UI menampilkan progres, sukses, gagal, dan aksi retry.
6. Setelah upload sukses, admin mengisi alt text, caption, fokus crop bila tersedia, dan kaitan konten.
7. Sistem menyimpan metadata ImageKit di Firestore setelah semua nilai valid.
8. Jika penyimpanan metadata gagal setelah file terunggah, sistem memperlihatkan langkah pemulihan dan mempertahankan file ID agar tidak membuat upload duplikat.
9. Penghapusan konten mengarsipkan referensi terlebih dahulu; penghapusan aset ImageKit dilakukan melalui fungsi tepercaya setelah konfirmasi admin dan pemeriksaan penggunaan ulang aset.

### Mengelola peta

1. Admin membuka Peta di dashboard.
2. Admin memilih wilayah RT, batas dusun, garis, atau tempat.
3. Admin mengisi atau mengubah data geometri/lokasi dan metadata.
4. Sistem memeriksa format GeoJSON, koordinat, atribut wajib, dan apakah area/titik dapat dirender.
5. Admin melihat preview pada ukuran desktop dan ponsel.
6. Admin menyimpan draft peta atau menerbitkan perubahan.
7. Jika validasi gagal, tampilkan error pada entitas dan field yang perlu diperbaiki; jangan menghapus versi terbit yang valid.

### Arsip dan pemulihan

- Konten yang dihapus dari publik harus diarsipkan dengan `status=archived` atau soft-delete.
- Draft, published, archived, dan scheduled (jika fitur penjadwalan disetujui) harus memiliki label jelas.
- Aksi yang menghapus permanen file/record tidak disediakan pada MVP.
- Admin dapat memulihkan konten terarsip selama record masih ada.

## Model data Firestore

Semua dokumen menyimpan `createdAt`, `updatedAt`, `createdBy`, dan `updatedBy` bila sesuai. Gunakan timestamp Firestore, bukan waktu dari perangkat sebagai sumber kebenaran.

| Koleksi | Field inti |
|---|---|
| `siteSettings` | `siteName`, `tagline`, `location`, `logoAsset`, `heroAsset`, `contactPublic`, `seoDefaults`, `updatedAt` |
| `news` | `title`, `slug`, `summary`, `body`, `categoryId`, `coverAsset`, `status`, `publishedAt`, `seoTitle`, `seoDescription` |
| `categories` | `name`, `slug`, `sortOrder`, `isActive` |
| `umkm` | `name`, `slug`, `category`, `summary`, `description`, `products`, `area`, `publicContact`, `galleryAssets`, `status`, SEO fields |
| `galleryAlbums` | `title`, `slug`, `description`, `coverAsset`, `photoIds`, `status`, `publishedAt` |
| `galleryPhotos` | `albumId`, `asset`, `altText`, `caption`, `sortOrder`, `status` |
| `mapRegions` | `code`, `label`, `color`, `geometry`, `sortOrder`, `status` |
| `mapBoundary` | `geometry`, `label`, `status`, `version` |
| `mapPlaces` | `name`, `category`, `regionCode`, `lat`, `lng`, `summary`, `asset`, `status` |
| `populationStats` | `period`, `regionCode`, aggregate fields yang disetujui, `status`, `sourceNote` |
| `adminAudit` | `actorUid`, `action`, `entityType`, `entityId`, `createdAt`, metadata minimal untuk audit |

### Aturan database

- Hindari membuat satu dokumen besar untuk semua konten; satu item konten menjadi satu dokumen.
- Gunakan cursor pagination, bukan membaca koleksi tanpa batas.
- Buat indeks komposit hanya untuk query yang dipakai aplikasi dan dokumentasikan kebutuhan indeks.
- Hindari menyimpan file gambar binary di Firestore.
- Validasi slug unik pada operasi tepercaya untuk menghindari dua dokumen berebut slug.
- Draft tidak boleh ter-query oleh publik, termasuk pencarian dan detail slug.
- Jangan menyimpan informasi sensitif warga.

## Integrasi ImageKit

- Semua upload dilakukan langsung ke ImageKit dari browser memakai upload token/signature berumur pendek yang dibuat Firebase Function setelah otorisasi admin.
- Simpan `fileId`, URL dasar, width, height, format, size, alt text, caption, dan folder asset di Firestore.
- Gunakan transformasi ImageKit untuk thumbnail, kartu, hero, dan galeri. Minta format modern yang didukung browser dan lebar sesuai viewport.
- Set `loading="lazy"` untuk media di bawah fold; hero utama menggunakan prioritas yang sesuai.
- Alt text wajib untuk gambar informatif; gambar dekoratif memakai alt kosong.
- Batasi tipe MIME gambar yang disetujui dan ukuran upload maksimum melalui konfigurasi yang dapat disetel admin teknis.
- Private key tidak boleh masuk variabel `PUBLIC_*`, bundle browser, log publik, atau file repository.
- Daftar allowed origins dan URL endpoint upload dibatasi untuk domain produksi dan lingkungan pengembangan.

## Keamanan Firebase

- Firestore Rules menggunakan deny-by-default.
- Dokumen atau collection yang dapat dibaca publik hanya boleh berisi field publik. Firestore Rules tidak menyaring field individual dalam dokumen; data privat harus berada di dokumen atau collection terpisah yang tidak dapat dibaca publik.
- Aturan publik membatasi akses pada data publik berstatus published; draft dan catatan internal dipisahkan.
- Hanya pengguna terautentikasi dengan dokumen `admins/{uid}` aktif dan role `admin` dapat menulis lewat alur yang diizinkan.
- Operasi admin dan pembuatan ImageKit token menggunakan Firebase Functions dengan verifikasi ID token dan role.
- Firebase App Check diaktifkan untuk melindungi akses aplikasi dari klien yang tidak sah; konfigurasi enforcement dicatat per environment.
- Tidak ada secret di browser. API key Firebase web bukan pengganti Security Rules.
- Gunakan project Firebase terpisah untuk development/staging dan production.
- Logging tidak boleh memuat token, password, private key, data pribadi, atau seluruh isi dokumen warga.
- Setiap perubahan Security Rules harus punya kriteria uji akses publik, admin, pengguna non-admin, dan sesi kedaluwarsa.

## SEO dan berbagi sosial

### SEO teknis

- Set `<html lang="id">`, title unik, meta description, canonical URL absolut, robots directive, Open Graph, dan Twitter/X card pada setiap route publik.
- Admin, login, preview draft, query pencarian internal, dan route yang berisi data privat menggunakan `noindex`.
- Buat `sitemap.xml` hanya berisi route publik dan konten published. Hapus URL dari sitemap saat konten diarsipkan.
- Buat `robots.txt` yang mengizinkan halaman publik dan tidak menyarankan pengindeksan route admin.
- Pastikan status 404 dan redirect slug lama benar; jangan mengembalikan halaman 200 untuk route yang tidak ada.
- URL canonical tidak memuat parameter filter, tracking, atau pagination yang tidak perlu.
- Gunakan satu H1 per halaman, heading bertingkat sesuai struktur, link deskriptif, dan teks yang tetap dapat dirender tanpa JavaScript untuk konten utama.
- Semua gambar publik memiliki nama file/alt text yang relevan dan ukuran responsif.

### Metadata per halaman

| Rute | Pola title | Fokus description |
|---|---|---|
| Beranda | `[Nama Dusun] | Situs Informasi [Desa/Kalurahan]` | Profil singkat, lokasi administratif, kabar dan layanan dusun |
| Profil | `Profil [Nama Dusun] | Sejarah, Fasilitas, dan Wilayah` | Sejarah, wilayah, fasilitas, serta peta dusun |
| UMKM | `UMKM [Nama Dusun] | Usaha dan Jasa Warga` | Ragam usaha/jasa terbit dan cara menghubungi pemilik |
| Detail UMKM | `[Nama Usaha] di [Nama Dusun] | UMKM` | Produk/jasa, wilayah, jam, dan kontak publik yang tersedia |
| Kabar | `Kabar [Nama Dusun] | Kegiatan dan Pengumuman Warga` | Kegiatan dan informasi terbaru yang sudah diterbitkan |
| Artikel | `[Judul Artikel] | Kabar [Nama Dusun]` | Ringkasan artikel yang ditulis admin dan tidak terpotong |
| Galeri | `Galeri [Nama Dusun] | Foto Kegiatan Warga` | Foto kegiatan dusun dan album terbit |
| Penduduk | `Data Wilayah [Nama Dusun] | Informasi RT` | Statistik agregat yang tersedia dan pembagian wilayah RT |
| Kontak | `Kontak dan Lokasi [Nama Dusun]` | Alamat, kontak resmi publik, dan cara menuju lokasi |

### Structured data

- Beranda: `WebSite` dan `Organization` atau tipe yang tepat setelah status kelembagaan dikonfirmasi.
- Artikel: `Article`/`NewsArticle`, breadcrumb, tanggal terbit dan revisi yang benar.
- UMKM: `LocalBusiness` hanya bila data bisnis nyata dan cukup lengkap; jangan membuat rating atau harga palsu.
- Semua tipe structured data harus cocok dengan konten yang terlihat di halaman dan divalidasi sebelum rilis.
- Jangan mengklaim situs sebagai kanal resmi pemerintah atau menambahkan markup `GovernmentOrganization` sebelum otoritas dan kepemilikan situs dikonfirmasi.

### SEO lokal dan konten

- Gunakan nama dusun, desa/kalurahan, kecamatan/kapanewon, kabupaten, dan provinsi sesuai ejaan resmi yang diberikan pemilik.
- Tambahkan lokasi ke judul/description hanya secara alami dan akurat.
- Kabar memiliki tanggal, kategori, slug stabil, ringkasan unik, dan tautan internal ke profil/UMKM/kontak bila relevan.
- Setiap halaman kosong tetap memiliki title dan description yang akurat; jangan membuat halaman tipis yang mengarang isi.
- Informasi kontak, alamat, dan jam yang sama harus konsisten di beranda, kontak, dan data structured.

## Aksesibilitas dan kegunaan mobile

- Target desain mobile-first mulai dari 360 px.
- Teks isi minimum 16 px untuk layar ponsel; tombol/link utama memiliki area sentuh sekitar 44 x 44 px.
- Kontras warna teks dan kontrol harus memenuhi WCAG 2.2 AA untuk konten normal dan kontrol.
- Fokus keyboard terlihat; menu, dialog foto, form admin, popup/panel peta, dan filter dapat dioperasikan tanpa mouse.
- Setiap input memiliki label; error terhubung dengan input; status sukses/gagal diumumkan secara aksesibel.
- Jangan mengandalkan warna saja untuk membedakan RT; sediakan label dan legenda.
- Hormati `prefers-reduced-motion`; animasi tidak boleh menghalangi navigasi atau membaca konten.
- Hindari layout shift saat gambar dan peta dimuat dengan menentukan rasio/aspek dan ukuran container.

## Performa

- Render konten utama sebagai HTML statis/prerender bila memungkinkan.
- Muat kode peta hanya pada route/section yang menampilkannya; jangan menginisialisasi beberapa peta tersembunyi sekaligus.
- Gunakan marker dan polygon sesuai kebutuhan; kelompokkan marker bila jumlahnya besar.
- Gunakan ImageKit transformation untuk mengirim ukuran sesuai tampilan dan lazy-load galeri.
- Hindari font dan library berat yang tidak digunakan. Gunakan subset font latin/latin-ext yang diperlukan dan fallback lokal.
- Tetapkan anggaran bundle JavaScript publik setelah prototipe diukur; dokumentasikan file yang sengaja melewati anggaran.
- Target Lighthouse mobile minimal 90 untuk Performance, Accessibility, Best Practices, dan SEO pada halaman utama di lingkungan produksi yang representatif. Hasil dipengaruhi jaringan, perangkat, gambar, dan layanan pihak ketiga sehingga harus diukur pada build nyata.

## Error, empty state, dan edge cases

- Data Firestore gagal: tampilkan pesan gagal memuat dan tombol coba lagi; pertahankan konten statis yang masih tersedia.
- Tidak ada artikel/UMKM/foto: tampilkan empty state tanpa placeholder palsu.
- Gambar gagal: tampilkan fallback dengan dimensi tetap dan teks alternatif.
- Slug tidak ditemukan atau tidak published: tampilkan 404 publik tanpa membocorkan status draft.
- Sesi admin expired: simpan draft lokal yang aman bila memungkinkan, minta login ulang, lalu pulihkan input sesudah autentikasi.
- Upload terputus: jelaskan status file per item dan izinkan retry; jangan mengubah metadata menjadi published jika file belum tersedia.
- Dua admin mengubah item yang sama: deteksi `updatedAt`/versi lama dan minta admin memuat ulang atau menyelesaikan konflik.
- Koordinat/geometri rusak: cegah publish dan jangan mengganti peta terbit dengan data invalid.
- Slug berubah: buat redirect dari slug sebelumnya selama kebijakan redirect disetujui.
- Browser menolak geolocation: situs tetap berfungsi; fitur lokasi perangkat tidak wajib untuk MVP.

## Out of scope MVP

- Akun publik warga.
- Penyimpanan profil individu, NIK, atau data keluarga.
- Pembayaran online, checkout, dan transaksi marketplace.
- Chat langsung di dalam situs; kontak eksternal hanya melalui kanal publik yang disetujui.
- Pelacakan lokasi pengunjung.
- Editor GIS profesional penuh. Input GeoJSON dan preview cukup untuk MVP.
- Multi-bahasa, kecuali diminta pemilik.

## Kriteria penerimaan utama

### Konten publik

- Pengunjung hanya melihat item berstatus published.
- Item kosong menampilkan empty state yang benar.
- Setiap detail kabar/UMKM memiliki route stabil dan metadata SEO unik.
- Seluruh navigasi utama bekerja pada ponsel, keyboard, dan desktop.

### Admin dan data

- Pengguna non-admin tidak dapat membuat, mengubah, menghapus, atau menerbitkan data.
- Draft tidak dapat diakses dari route publik, query Firestore publik, sitemap, atau structured data.
- Admin dapat menyimpan draft, preview, menerbitkan, mengarsipkan, dan memulihkan konten.
- Upload ImageKit gagal dengan aman jika tidak ada sesi admin; private key tidak pernah ada di client bundle.
- Semua aksi penting menampilkan loading, success, dan error state.

### Peta

- Peta cocok dengan spesifikasi visual di atas pada desktop dan ponsel.
- Filter RT mengubah tampilan dan extent dengan konsisten.
- Marker dapat dipilih dan menjelaskan nama, kategori, dan RT.
- Reset berfungsi; legenda dan teks alternatif tersedia.
- Data peta berasal dari geometri dan lokasi dusun sasaran, bukan koordinat dusun referensi.
- Peta tetap memiliki representasi teks tempat dan wilayah bila browser tidak dapat menjalankan JavaScript.

### SEO dan performa

- Seluruh route publik memenuhi field metadata wajib.
- Route admin, login, dan preview tidak terindeks.
- Sitemap hanya memuat halaman publik yang tersedia.
- Tidak ada gambar besar tanpa transformasi yang dimuat sebagai thumbnail.
- Pengukuran Lighthouse dan audit metadata disimpan sebagai artefak rilis.

## Rencana rilis

1. **Discovery data:** konfirmasi identitas dusun, wilayah administratif, kontak, jumlah RT, konten, fasilitas, dan pemilik data.
2. **Fondasi:** buat proyek Firebase per environment, Astro, design tokens, routing, aturan Firestore, autentikasi admin, dan endpoint ImageKit bertanda tangan.
3. **Konten publik:** beranda, profil, kabar, UMKM, galeri, penduduk, dan kontak dengan empty state yang tepat.
4. **Peta:** masukkan GeoJSON yang disetujui, style visual, filter RT, marker, popup/panel, legenda, dan aksesibilitas.
5. **Admin:** dashboard, CRUD, upload media, preview, publish/archive, serta audit.
6. **SEO dan QA:** metadata, structured data, sitemap, robots, redirects, mobile/performance/accessibility checks, serta review konten.
7. **Rilis:** staging review, pemulihan data, domain, monitoring error, dan checklist persetujuan publikasi.

### Mekanisme pembaruan konten publik

- Halaman publik dirender menjadi HTML statis dari data Firestore pada proses build agar konten utama, title, description, canonical, dan structured data tersedia tanpa JavaScript.
- Setelah admin menerbitkan atau mengarsipkan konten, Firebase Function meminta pipeline build/deploy untuk memperbarui halaman publik.
- Target pembaruan publik adalah maksimal lima menit setelah publish berhasil pada kondisi layanan normal.
- Jika penyimpanan konten berhasil tetapi build/deploy gagal, konten tetap tersimpan di Firestore. Dashboard harus menyatakan bahwa halaman publik belum diperbarui dan menyediakan aksi retry yang aman.
- Token deploy dan kredensial build disimpan sebagai secret di pipeline, bukan di Firestore atau browser.
- Build harus menghasilkan 404 untuk slug yang sudah tidak terbit dan sitemap baru tanpa URL yang diarsipkan.

## Hal yang wajib dikonfirmasi sebelum implementasi final

| Data | Nilai yang harus diberikan |
|---|---|
| Identitas | Nama dusun, desa/kalurahan, kapanewon/kecamatan, kabupaten, provinsi, ejaan resmi |
| Brand | Logo, tagline, pilihan warna, foto hero, izin penggunaan semua foto |
| Wilayah | Jumlah dan nama/kode RT, batas dusun, polygon tiap RT, jalan dan sungai |
| Tempat | Nama, kategori, koordinat, keterangan, foto, dan status publikasi tiap fasilitas |
| Kontak | Kontak admin publik, lokasi kantor/balai, jam bila ada, nomor darurat yang ingin dicantumkan dan sumber verifikasinya |
| Konten | Sejarah, pengurus yang boleh ditampilkan, artikel, data penduduk agregat, UMKM, foto dan caption |
| Operasional | Email admin, siapa boleh publish, domain, environment Firebase, ImageKit account, kebijakan backup dan retensi |
| Referensi peta | Konfirmasi bahwa “sama persis” berarti paritas visual dan perilaku komponen peta; geometri dan isi tetap memakai data dusun sasaran |

## Catatan implementasi untuk AI/developer

- Gunakan dokumen ini sebagai sumber requirement utama. Jangan mengganti requirement yang eksplisit dengan asumsi.
- Jangan mengarang identitas, alamat, nomor telepon, koordinat, batas wilayah, data warga, foto, artikel, atau listing UMKM. Gunakan placeholder/empty state sampai data diberikan.
- Sebelum implementasi, tulis daftar file/route/data model yang akan dibuat dan pastikan tiap requirement punya tempat implementasi.
- Setiap route harus memiliki loading, empty, error, unauthorized, dan not-found behavior sesuai kebutuhan; jangan mengandalkan happy path saja.
- Jangan pernah memakai secret Firebase Admin atau ImageKit private key dalam kode client, HTML, source map publik, atau git.
- Terapkan dan tinjau Security Rules sebelum menghubungkan data produksi.
- Hindari mengubah kebutuhan visual peta menjadi gambar statis; implementasikan layer data interaktif.
- Catat keputusan yang belum pasti pada daftar konfirmasi, bukan memilih diam-diam.
- Implementasi dianggap selesai setelah kriteria penerimaan dan alur pengguna/admin diverifikasi pada mobile dan desktop.

## Glosarium

- **RT:** Rukun Tetangga.
- **GeoJSON:** format data untuk menyimpan titik, garis, dan bidang geografis.
- **Draft:** konten yang hanya dapat dilihat dan diedit pengurus berwenang.
- **Published:** konten yang tampil di situs publik.
- **ImageKit asset:** file media di ImageKit beserta metadata teknis dan URL transformasinya.
- **Empty state:** keadaan ketika suatu daftar belum memiliki konten, disertai pesan yang menjelaskan kondisinya.
