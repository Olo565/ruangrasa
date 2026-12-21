# Design System RuangRasa

Status: fondasi token diterapkan pada 21 Desember 2026. Migrasi seluruh aturan komponen belum selesai.

## Warna

Token utama mengikuti identitas yang ditentukan:

| Token | Nilai | Penggunaan |
|---|---|---|
| `--rr-sage` / `--rr-secondary` | `#82977A` | aksen, indikator, pilihan |
| `--rr-cream` / `--rr-background` | `#F7F4EC` | latar aplikasi |
| `--rr-forest` / `--rr-primary` | `#344638` | aksi utama, heading/link utama |
| `--rr-forest-deep` / `--rr-primary-hover` | `#27362B` | hover/active utama |
| `--rr-paper` / `--rr-surface` | `#FFFDF8` | permukaan kartu/form |
| `--rr-ink` / `--rr-text` | `#26332A` | teks isi |
| `--rr-muted` / `--rr-text-muted` | `#5B6A5F` | teks sekunder |
| `--rr-line` / `--rr-border` | `#E2DDCE` | garis dan pembatas |
| `--rr-sage-soft` | `#E6ECE0` | permukaan aksen lembut |

Token status: `--rr-success`, `--rr-success-soft`, `--rr-warning`, `--rr-warning-soft`, `--rr-danger`, `--rr-danger-soft`, `--rr-focus`, dan `--rr-overlay`. Status perlu dipakai secara semantik dan tetap menguji kontras pada setiap pasangan.

Variabel Bootstrap lama (`--background`, `--surface`, `--text-primary`, `--text-muted`, `--border`, `--accent`) menjadi alias kompatibilitas ke token `--rr-*` agar stylesheet fitur tidak langsung rusak.

## Tipografi

- Body/UI: `--rr-sans` memakai system font stack, tanpa unduhan font eksternal.
- Heading/editorial: `--rr-serif` memakai serif sistem yang tersedia, fallback sampai Georgia.
- Line-height body dasar 1.55–1.6; heading global 1.2.
- Gunakan kelas ukuran Bootstrap yang sudah dipakai halaman. Hindari ukuran custom per komponen tanpa alasan.
- Font display tidak relevan untuk font sistem lokal; tidak ada webfont yang perlu dipreload.

## Spacing, radius, dan shadow

Gunakan skala jarak Bootstrap (`.25rem`, `.5rem`, `.75rem`, `1rem`, `1.5rem`, `2rem`) dan gap grid yang sudah tersedia. Token radius: `--rr-radius-sm: 10px`, `--rr-radius-md: 14px`, `--rr-radius-lg: 20px`, `--rr-radius-xl: 28px`. Shadow ringan: `--rr-shadow-sm`, `--rr-shadow-md`; hindari shadow dekoratif tebal.

## Komponen

- Primary button: forest dengan teks cream, hover forest-deep.
- Secondary/soft: sage-soft dengan teks forest.
- Danger: danger-soft dengan teks danger.
- Panel/card: paper, border line, radius sesuai konteks; jangan mengasumsikan semua kartu harus punya hover lift.
- Form: label terlihat, focus ring kontras, pesan validasi tetap terlihat.
- Navigasi: active state memakai forest; mobile bottom navigation menghormati safe area perangkat.
- Focus: `:focus-visible` memakai forest dengan outline 3px dan offset 3px.

## Breakpoint

Breakpoint yang sudah lazim dalam source: 576px, 768px, 992px, dan 1200px (konvensi Bootstrap). Viewport audit target: 320, 360, 375, 390, 414, 430, 768, 1024, 1280, 1440, dan 1920px. Pengujian nyata semua ukuran belum dijalankan.

## Motion

Gunakan `transform` dan `opacity` untuk feedback ringan; hindari animasi kontinu kecuali memberi informasi status. Token waktu: `--rr-motion-fast: 140ms`, `--rr-motion-base: 200ms`, `--rr-motion-slow: 320ms`. Global `prefers-reduced-motion: reduce` meminimalkan animation/transition. Motion audit di browser masih perlu dilakukan.

## Catatan

`public/css/app.css`, `experience.css`, dan `exploration.css` memuat beberapa warna komponen yang masih ditulis langsung. Token sudah menjadi acuan baru, tetapi penyatuan semua selector belum selesai dan harus dilakukan bertahap agar state permainan serta feedback tidak berubah secara tidak sengaja.
