# MADANG MVP — Laporan Verifikasi UAS

Tanggal: 5 Desember 2026
Branch: `feat/madang-order-mvp`
Commit dasar: `3e09f69dea31e43e65c998685375f6c13db6dd02`

## Pemeriksaan kode

Checkout diverifikasi pada branch fitur yang diminta; `main` tidak digunakan. Berkas berikut tersedia:

- Kode checkout pada `src/app/page.tsx` dan `src/components/CheckoutDialog.tsx`.
- Dashboard seller pada `src/app/seller/orders/page.tsx`.
- Halaman tracking pada `src/app/order/[orderNumber]/page.tsx`.
- Endpoint pesanan, tracking, autentikasi seller, daftar pesanan, dan perubahan status pada `src/app/api/`.
- Migration tabel `orders` dan `order_items` pada `supabase/migrations/202612050001_orders.sql`.

Keberadaan migration sudah diperiksa di checkout. Status penerapan migration dan akses tabel di proyek Supabase belum dapat diverifikasi karena konfigurasi koneksi belum lengkap.

## Hasil pengujian lokal

| Pemeriksaan | Hasil |
| --- | --- |
| `npm ci --cache /tmp/madang-npm-cache` | Lulus; dependensi terpasang. Cache diarahkan ke `/tmp` karena cache home tidak dapat dibuat di environment ini. |
| `npm test` | Lulus, 4 tes. Cakupan saat ini untuk katalog dan perhitungan keranjang. |
| `npm run typecheck` | Lulus. |
| `npm run build` | Lulus. Next.js membuat route untuk checkout API, seller API, dan tracking. |
| `CHROMIUM_PATH=/usr/bin/chromium npm run test:ui` | Lulus, 12 tes pada desktop, tablet, dan mobile. Mencakup navigasi menu, keranjang, fokus keyboard, aksesibilitas, target sentuh, aset, dan overflow. |

Browser run awal menemukan selector test yang masih memakai label keranjang lama, serta target tautan “Penjual” yang terlalu sempit pada mobile. Selector test diselaraskan dengan nama aksesibel aktual, dan tautan mobile diberi lebar minimum 44 px. Pengujian browser diulang dan seluruh 12 tes lulus.

## Supabase dan alur pesanan

Pemeriksaan hanya membaca status hadir/tidak hadir; nilai variabel tidak dicetak. Tabel berikut merekam verifikasi awal sebelum pembaruan environment:

| Variabel | Status pada verifikasi awal |
| --- | --- |
| `SUPABASE_SERVICE_ROLE_KEY` | Tersedia; status environment juga `ready`. |
| `NEXT_PUBLIC_SUPABASE_URL` | Belum tersedia. |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Belum tersedia. |
| `MADANG_SELLER_USER_ID` | Belum tersedia. |

Karena URL Supabase, anon key untuk sesi auth seller, dan ID akun seller tidak tersedia, koneksi DB, akses tabel, penyimpanan pesanan simulasi, penerimaan pesanan di dashboard, dan transisi status belum diuji terhadap database. Tidak ada pesanan uji yang dibuat. Browser suite yang ada menguji katalog dan keranjang; suite tersebut belum menguji checkout tersimpan atau alur seller.

## Konfigurasi yang dibutuhkan

Tambahkan variabel berikut melalui pengaturan environment runtime atau secret manager, lalu restart proses aplikasi:

- `NEXT_PUBLIC_SUPABASE_URL`: Project URL dari Supabase.
- `NEXT_PUBLIC_SUPABASE_ANON_KEY`: publishable/anon key untuk sesi auth seller.
- `MADANG_SELLER_USER_ID`: UUID user seller yang sudah dibuat di Supabase Auth.

`SUPABASE_SERVICE_ROLE_KEY` sudah terikat pada environment. Pertahankan sebagai secret server-side; jangan beri awalan `NEXT_PUBLIC_`, jangan masukkan ke Git, dan jangan kirim nilainya lewat chat. Untuk pengembangan lokal, simpan variabel pada `.env.local` yang tidak dilacak Git; masukkan key rahasia melalui mekanisme secret lokal yang aman.

### Verifikasi lanjutan setelah environment diperbarui

Keempat variabel (`NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`, `SUPABASE_SERVICE_ROLE_KEY`, `MADANG_SELLER_USER_ID`) terdeteksi tersedia di proses runtime dan status konfigurasi masing-masing `ready`. Nilai variabel tidak dicetak.

Koneksi database belum berhasil: Cloud egress proxy menolak HTTPS CONNECT ke host Supabase dengan HTTP 403 (`curl` melaporkan HTTP `000`). Host proyek Supabase belum masuk ke allowlist jaringan environment yang sedang enforced. Query ke `orders` dan `order_items` tidak mendapat respons PostgREST yang valid, sehingga status migration/tabel belum dapat disimpulkan. Tidak ada pesanan uji yang dibuat dan tidak ada status database yang diubah.

Sebelum mengulang end-to-end, tambahkan hostname proyek dari `NEXT_PUBLIC_SUPABASE_URL` ke allowlist egress environment. Setelah aturan jaringan diterapkan, jalankan ulang koneksi/tabel, checkout pesanan bertanda uji, autentikasi seller, transisi status, dan tracking. Uji lokal pada pembaruan ini tetap lulus: 4 unit test, typecheck, production build, dan 12 browser test desktop/tablet/mobile.

### Verifikasi setelah allowlist Supabase diterapkan

Pada percobaan terbaru, semua empat variabel tetap `present`/`ready`, branch tetap `feat/madang-order-mvp` di commit `3e09f69dea31e43e65c998685375f6c13db6dd02`, dan environment egress berstatus unrestricted/enforced. HTTPS tanpa kredensial mencapai REST gateway (401, sesuai request tanpa auth). Query REST berautentikasi memberi HTTP 200 untuk `orders`, `order_items`, serta lookup user seller. Query SDK Node hanya berhasil setelah runtime dijalankan dengan `NODE_OPTIONS=--use-env-proxy`; tanpa opsi itu request Node gagal melalui proxy Cloud.

Dengan Next dev server lokal dijalankan menggunakan opsi proxy tersebut:

- Pembuatan pesanan dummy melalui `POST /api/orders`: HTTP 201; nomor `MDG-261205-306172`, status awal `pending_confirmation`, total Rp8.000.
- Verifikasi baca database: satu baris order dan satu baris item tersimpan; `payment_status=simulation`.
- Tracking awal: HTTP 200, status `pending_confirmation`, satu item.
- Dashboard seller dan PATCH status tanpa sesi: HTTP 401 untuk keduanya (auth guard bekerja; tidak ada status yang berubah).

Dashboard seller memakai login email/password. Login belum dilakukan karena password harus dimasukkan langsung oleh pemilik akun, bukan dibagikan di chat. Pesanan dummy dipertahankan sementara untuk melanjutkan dashboard, transisi status, dan tracking setelah pemilik login sendiri; pesanan serta itemnya akan dihapus setelah rangkaian selesai. Nilai tracking token uji disimpan hanya di file sementara berizin terbatas dan tidak dicetak.

Unit test terbaru: 4 lulus; typecheck lulus; production build lulus; browser test lulus 12/12 desktop/tablet/mobile. Belum ada merge atau deploy.

## Perubahan saat verifikasi

- `src/app/globals.css`: memperbesar lebar target tautan navigasi mobile.
- `tests/browser/home.spec.ts`: memperbaiki selector agar cocok dengan accessible name tombol keranjang.
- Next.js menyesuaikan `next-env.d.ts` dan `tsconfig.json` saat build, serta membuat `AGENTS.md` saat dev server berjalan. Perubahan generated tersebut dibiarkan untuk ditinjau.

Tidak ada merge, deployment, penerapan migration, atau pesanan yang dibuat selama verifikasi.

### Perbaikan keamanan login seller

Form login kini mengirim kredensial melalui `POST` ke `/api/seller/login` di body request. Autentikasi memakai Supabase Auth `signInWithPassword` melalui client server dengan cookie sesi; akses seller hanya diberikan jika ID user cocok dengan `MADANG_SELLER_USER_ID`. Kegagalan menampilkan pesan generik, dan sesi user yang tidak berwenang dibersihkan. Redirect form native tidak membawa kredensial. Halaman login juga membersihkan URL lama yang memuat parameter `email` atau `password`.

Pengujian regresi memakai kredensial dummy `.invalid` dan mock endpoint; password seller lama tidak digunakan dan tidak ada request auth nyata atau perubahan database dalam tes ini.

| Pemeriksaan setelah perbaikan login | Hasil |
| --- | --- |
| `npm test` | Lulus, 9 tes unit termasuk parsing body POST dan otorisasi seller. |
| `npm run typecheck` | Lulus. |
| `npm run build` | Lulus. |
| `CHROMIUM_PATH=/usr/bin/chromium npm run test:ui -- --reporter=line` | Lulus, 24 tes desktop, tablet, dan mobile. Login sukses/gagal, POST tanpa kredensial di URL, form native tanpa JavaScript, dan pembersihan URL lama tercakup. |

Tidak dilakukan merge atau deploy. Hasil login nyata belum diverifikasi karena password akun seller tidak digunakan; pemilik akun dapat menggantinya langsung di Supabase lalu menguji melalui browser.

### Perbaikan redirect HTTP Preview

Redirect form login native sebelumnya membuat URL absolut dari `request.url`, sehingga backend host `0.0.0.0` berpotensi terekspos ke browser setelah reverse proxy. Sekarang endpoint mengirim `Location` berbentuk path relatif yang dipilih dari allowlist internal (misalnya `/seller/orders`); nilai `Host` dan `X-Forwarded-Host` tidak dipakai untuk membangun tujuan. Respons masih melewati Route Handler Next.js, yang menggabungkan cookie sesi yang ditulis melalui `cookies()`.

Verifikasi setelah perbaikan: `npm test` lulus (10 tes), `npm run typecheck` lulus, `npm run build` lulus, dan browser suite lulus (27 tes desktop/tablet/mobile). Tes tambahan mengirim header proxy palsu dan memeriksa bahwa tujuan tetap relatif, serta memverifikasi redirect browser tetap di origin preview tanpa kredensial di URL. Tidak dilakukan login Supabase nyata, perubahan database, merge, atau deploy.

### Diagnosis dashboard penjual

Status environment menunjukkan empat variabel Supabase `ready`. Proses Next.js berjalan dengan `NODE_OPTIONS=--use-env-proxy`. Query Supabase JS SDK dengan konfigurasi tersebut berhasil membaca record `MDG-261205-306172`; output dibatasi ke status keberadaan record dan tidak mengambil kolom pelanggan. GET `/api/seller/orders` dari HTTP Preview tanpa cookie menerima HTTP 401, sesuai guard autentikasi. Cookie sesi seller dari browser pengguna tidak bisa diperiksa dari environment ini; isi cookie tidak pernah ditampilkan.

Dashboard sekarang membatasi GET API hingga 15 detik, menampilkan pesan berbeda untuk sesi 401, server 503, timeout, dan masalah jaringan, serta menyediakan tombol muat ulang. Route daftar pesanan mengembalikan 401 ketika sesi tidak valid dan 503 untuk kegagalan upstream, tanpa mencetak detail atau data sensitif. `npm test` lulus (10 tes), typecheck/build lulus, dan browser suite lulus (36 tes desktop/tablet/mobile), termasuk render data uji, cookie fixture dummy, dan recovery dari 401/503.

### Debug runtime HTTP Preview dashboard

Pengujian pada server aktif port 3000 menemukan akar masalah loading tanpa akhir: log Next.js dev server menolak resource development `/_next/hmr` dan font dari origin preview karena origin itu tidak tercantum pada `allowedDevOrigins`. Browser menerima HTML tetapi client hydration tidak berjalan; karena itu `useEffect` dashboard tidak mengirim GET `/api/seller/orders`, dan timer 15 detik belum pernah dimulai. Kode pada port 3000 sudah memiliki pesan timeout, tetapi tidak sempat dijalankan di browser preview.

`next.config.ts` kini mengizinkan hostname preview environment ini secara eksplisit (serta localhost dan 127.0.0.1 untuk pengujian lokal). Perubahan config membuat Next.js aktif restart/reload; request dev resource dengan Origin preview sesudah perubahan mendapat HTTP 200 untuk font. Playwright terhadap proses Next yang aktif memuat bundle terbaru, mengirim GET API, mendapat HTTP 401 dalam konteks browser uji tanpa cookie, dan dashboard keluar dari loading serta menampilkan pesan sesi tidak valid. SDK Supabase dengan proxy runtime berhasil membaca record dummy. Tidak dapat memeriksa cookie di browser pengguna; tes runtime tanpa autentikasi sengaja tidak menyertakan cookie.

Pemeriksaan pascaperbaikan: unit test 10/10, typecheck lulus, browser suite 36/36. Tidak dilakukan merge atau deploy.
