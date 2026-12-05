# MADANG — persiapan usability testing

Tanggal persiapan: 5 Desember 2026. Target distribusi: Senin, 7 Desember 2026. Tenggat 39 respons: Kamis, 10 Desember 2026.

## Yang akan diuji responden

Buka beranda → cari/filter menu → buka detail → pilih tambahan dan jumlah → ubah keranjang → checkout dengan nama panggilan dan lokasi pickup → baca konfirmasi simulasi → buka kuesioner SUS.

Beranda pada branch `feat/madang-usability-demo` menjalankan seluruh perjalanan itu di state browser. Tidak ada akun, nomor WhatsApp, pembayaran, atau pemanggilan `/api/orders`. Backend MVP tetap berada di repository; frontend sebelumnya disimpan di `/mvp` untuk peninjauan internal dan tidak ditautkan dari beranda demo. Jangan membagikan rute `/mvp` kepada responden.

Kuesioner responden yang telah diperiksa tanpa sesi Google: https://docs.google.com/forms/d/e/1FAIpQLSe2JXoY5oUzAkJpuqpaxO4FrW-wQ3trV5MUMs2TbxJqWXPy9g/viewform . URL ini merespons HTTP 200, memuat markup form dan penanda SUS, serta tidak menampilkan layar login. Pertanyaan SUS tidak diubah.

## Deployment publik setelah persetujuan

Pilihan utama: Vercel Hobby untuk demonstrasi akademik nonkomersial. Buat proyek Vercel **baru** dari `hireadygo-oss/madang-platform`, pilih branch `feat/madang-usability-demo`, framework Next.js, root directory repository, dan biarkan build command `npm run build`. Jangan menyalin environment variable dari proyek MVP. Tidak diperlukan `SUPABASE_SERVICE_ROLE_KEY`, URL Supabase, anon key, atau ID seller. Jangan pasang secrets database pada proyek demo. Alternatif bila Vercel tidak tersedia: proyek Netlify Free baru dengan branch dan batasan environment yang sama serta adapter Next.js resmi.

Setelah deployment disetujui dan selesai, buka URL HTTPS yang benar-benar diberikan provider dari Chrome Android dan Safari iPhone tanpa login platform. Uji perjalanan lengkap, klik `Isi Kuesioner`, dan pastikan tidak ada request `/api/orders`. Salin URL deployment yang lolos uji itu untuk 39 responden. Codex HTTP Preview memerlukan autentikasi platform dan tidak dipakai sebagai link responden. Sebelum distribusi, pemilik perlu menguji Safari iPhone secara manual karena pengujian langsung Safari iOS tidak tersedia di environment ini.

## Pemeriksaan lokal

- `npm test`: 10 tes unit lulus.
- `npm run typecheck`: lulus.
- Build dengan empat variabel Supabase dilepas: lulus.
- Perjalanan tamu otomatis pada 360, 375, 390, 430, 768, dan 1440px: lulus. Pencarian, kategori, detail, tambahan, jumlah, keranjang, validasi form, konfirmasi, browser Back, dan tidak adanya request `/api/orders` diuji.
- Pemeriksaan visual 390px untuk beranda dan detail: selesai; tidak ada horizontal overflow. Accessibility otomatis pada layar mobile tidak menemukan pelanggaran serious/critical.

Tidak ada deployment, merge, perubahan database, atau perubahan pada Figma.
