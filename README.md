# BeautyStudioNails — Website Luxury Nail Atelier

Website statis (HTML + CSS + JavaScript, tanpa build step) yang siap diperiksa dan dipublikasikan ke **GitHub Pages**.

## Status (baca dulu)

| Fitur | Status |
|---|---|
| Website utama, animasi GSAP, koleksi, proses, studio, signature, closing | Selesai |
| Service Menu + daftar harga | Selesai (**harga & durasi masih placeholder**) |
| Booking 5 langkah + pesan WhatsApp | Terhubung ke nomor WhatsApp studio (`62895630272922`). Menghasilkan **permintaan reservasi**; belum terkonfirmasi sampai studio membalas |
| Halaman Sign in (Customer / Admin), registrasi, lupa password | **Antarmuka selesai, mode PREVIEW**. Belum ada yang bisa login |
| Dashboard Customer & Admin | **Preview dengan data demo** (berlabel). Bukan sesi login asli |
| **Supabase** | **BELUM terhubung.** Skema SQL & kode integrasi sudah disiapkan, tetapi belum dijalankan/diuji |

Tidak ada akun asli, kredensial, atau rahasia di dalam project ini. Anon key / URL Supabase sengaja kosong.
Belum diuji di browser sungguhan oleh pembuat; lakukan pemeriksaan visual sebelum publish (lihat Checklist).

## Cara menjalankan secara lokal

Butuh koneksi internet (font Google dan pustaka GSAP/Supabase dimuat dari CDN).

```bash
cd BeautyStudioNails
python3 -m http.server 8080
# buka http://localhost:8080
```

Alternatif: buka `index.html` langsung di browser (sebaiknya lewat server lokal seperti di atas).

## Publikasi ke GitHub Pages

1. Buat repository baru di GitHub, lalu unggah **isi folder ini** (`index.html` harus berada di root repo).
2. Settings → Pages → Source: *Deploy from a branch* → Branch `main`, folder `/ (root)` → Save.
3. Alamat: `https://USERNAME.github.io/NAMA-REPO/` (semua path relatif, jadi aman untuk sub-path).
4. File `.nojekyll` sudah disertakan agar GitHub tidak memproses ulang file.

## Struktur project

```
index.html                 Struktur halaman (semua section, nav, overlay akun)
css/styles.css             Seluruh styling (palet, tipografi, layout, responsive, dashboard)
js/app.js                  CONFIG + data layanan, logika booking, akun/dashboard preview, animasi GSAP
assets/images/
  hero/                    hero-opening.webp, hero-story.webp
  collection/              7 foto koleksi
  artistry/                artistry-process.webp, artistry-client-pov.webp
  studio/                  studio-interior.webp, studio-products.webp
  signature/               signature-campaign.webp
assets/icons/favicon.svg   Ikon situs
standalone/index-standalone.html   Versi satu-file (semua gambar tertanam), identik dengan versi yang sudah dipratinjau
supabase/migrations/       0001 schema, 0002 RLS, 0003 fungsi, 0004 seed layanan (placeholder)
supabase/admin_setup.sql   Langkah promosi admin (dijalankan manual di SQL Editor)
scripts/setup-accounts.mjs Skrip lokal (opsional) untuk undang admin + buat akun demo customer
.nojekyll  .gitignore      Pengaturan GitHub Pages / mencegah commit .env
```

Pemetaan gambar: hero-opening → hero & bingkai penutup; hero-story → cerita brand; 7 foto `collection/` → galeri horizontal; artistry-process & artistry-client-pov → bagian Process; studio-interior & studio-products → Studio; signature-campaign → Signature.

Dependensi eksternal (CDN): Google Fonts (Cormorant Garamond, Manrope), GSAP 3.12.5 + ScrollTrigger (cdnjs), supabase-js 2.45.4 (jsDelivr). Font/pustaka belum disalin lokal karena tidak bisa diunduh saat ekspor; jika ingin offline/self-host, unduh dan ubah tag `<link>`/`<script>` di `index.html`.

## Yang perlu Anda isi / ganti (semua di bagian atas `js/app.js`)

- `CONFIG.whatsappNumber` — saat ini `62895630272922` (digit + kode negara). Jika dikosongkan, tombol kirim kembali nonaktif (mode preview).
- `CONFIG.instagram`, `CONFIG.email` — tautan footer (opsional).
- `MENU` — nama layanan, deskripsi, **harga, durasi** (semua placeholder). Setelah benar, ubah `pricesAreVerified:true`.
- `CONFIG.slots`, `closedWeekdays`, `maxAdvanceDays` — jam preferensi (placeholder, bukan ketersediaan real-time).
- `CONFIG.supabaseUrl` / `CONFIG.supabaseAnonKey` — **hanya** URL proyek dan **anon (public) key**. JANGAN pernah memasukkan *service role key*.

## Menghubungkan Supabase (nanti)

1. Buat/buka proyek Supabase; Authentication → Email → biarkan *Confirm email* aktif.
2. SQL Editor: jalankan `supabase/migrations/0001` → `0004` berurutan.
3. Authentication → URL Configuration: isi Site URL dengan alamat GitHub Pages Anda.
4. Isi `supabaseUrl` dan `supabaseAnonKey` di `js/app.js`.
5. Undang `admin@beautystudionails.com` lewat dashboard, lalu jalankan `supabase/admin_setup.sql`.
6. Uji akses sebagai customer dan admin (daftar uji ada di `supabase/README.md`) sebelum publik.

Keamanan ditegakkan di database (RLS + fungsi `create_booking`/`cancel_my_booking`), bukan di JavaScript. Anon key memang publik; service role key tidak boleh ada di repo.

## Checklist sebelum publikasi

- [ ] Scroll seluruh halaman di desktop, tablet, dan HP (hero, koleksi → proses, studio, closing).
- [ ] Coba Sign in (Customer/Admin), preview dashboard, Back to website, Exit preview.
- [ ] Coba alur booking sampai langkah Review.
- [ ] Ganti harga/durasi placeholder dan isi nomor WhatsApp.
- [ ] Pastikan tidak ada file `.env` atau kunci rahasia yang ikut ter-commit.
