# KetikLaga

Website latihan mengetik cepat berbahasa Indonesia. Situs statis: tidak perlu build, server, atau database.

## Coba di komputer
Buka `index.html`, atau jalankan `python3 -m http.server 8000` lalu buka http://localhost:8000

## Deploy (pilih salah satu)
- **Netlify**: buka https://app.netlify.com/drop lalu seret folder `ketiklaga`.
- **Vercel**: jalankan `npx vercel --prod` di dalam folder ini (Framework: Other).
- **GitHub Pages**: unggah isi folder ke repositori, lalu Settings > Pages > Deploy from a branch > `main` / root.
- **Hosting cPanel**: unggah isi folder ke `public_html`.

## Struktur
| File | Isi |
|---|---|
| `index.html` | Halaman dan ilustrasi |
| `style.css` | Tampilan |
| `data.js` | Daftar kata, target level, cerita, teks (ubah di sini) |
| `fight.js` | Animasi duel stickman |
| `app.js` | Aturan game, level, XP, lencana |

## Catatan
- KPM = (ketukan benar / 5) per menit.
- Progres disimpan di `localStorage` browser pemain; tidak ada akun atau peringkat online.
- Font dimuat dari Google Fonts, dengan font sistem sebagai cadangan.
