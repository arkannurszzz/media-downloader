# Media Sosial Downloader

Universal video downloader untuk berbagai platform media sosial seperti YouTube, TikTok, Instagram, Facebook, dan lainnya.

## 🚀 Fitur

✅ **YouTube** - Download video dengan berbagai kualitas
✅ **TikTok** - Download video tanpa watermark + audio
🔜 **Instagram** - Coming soon
🔜 **Facebook** - Coming soon
🔜 **Twitter/X** - Coming soon

## 📁 Struktur Project

```
medsos-downloader/
├── app/
│   ├── api/
│   │   └── download/
│   │       └── route.ts          # API endpoint untuk download
│   ├── components/
│   │   └── Downloader.tsx        # UI component utama
│   ├── globals.css               # Global styles + animations
│   ├── layout.tsx                # Root layout
│   └── page.tsx                  # Homepage
├── lib/
│   └── services/
│       ├── detector.ts           # Auto-detect platform dari URL
│       ├── youtube.ts            # YouTube downloader service
│       ├── tiktok.ts             # TikTok downloader service
│       └── instagram.ts          # Instagram placeholder
├── package.json
└── tsconfig.json
```

## 🛠️ Tech Stack

- **Frontend**: Next.js 16 + React 19 + TypeScript
- **Styling**: Tailwind CSS 4
- **Backend**: Next.js API Routes (serverless)
- **Libraries**:
  - `ytdl-core` - YouTube downloader
  - `@tobyg74/tiktok-api-dl` - TikTok downloader
  - `axios` - HTTP client

## 🎯 Cara Menggunakan

### 1. Development

```bash
npm run dev
```

Buka browser di `http://localhost:3000`

### 2. Build untuk Production

```bash
npm run build
npm start
```

### 3. Cara Pakai Aplikasi

1. Buka aplikasi di browser
2. Paste URL video dari platform yang didukung
3. Klik "Get Download Link"
4. Pilih kualitas yang diinginkan
5. Klik tombol download

## 📝 Contoh URL yang Didukung

**YouTube:**
```
https://www.youtube.com/watch?v=dQw4w9WgXcQ
https://youtu.be/dQw4w9WgXcQ
```

**TikTok:**
```
https://www.tiktok.com/@username/video/1234567890
https://vt.tiktok.com/xxxxx
```

## 🔧 API Endpoint

### POST /api/download

**Request:**
```json
{
  "url": "https://youtube.com/watch?v=..."
}
```

**Response (Success):**
```json
{
  "success": true,
  "platform": "youtube",
  "data": {
    "title": "Video Title",
    "thumbnail": "https://...",
    "author": "Channel Name",
    "formats": [
      {
        "quality": "720p",
        "container": "mp4",
        "url": "https://..."
      }
    ]
  }
}
```

**Response (Error):**
```json
{
  "success": false,
  "error": "Error message"
}
```

## 🚀 Deploy

### Vercel (Recommended)

```bash
npm install -g vercel
vercel
```

### Netlify

```bash
npm run build
# Upload folder .next ke Netlify
```

### Railway/Render

- Connect repository
- Set build command: `npm run build`
- Set start command: `npm start`

## ⚙️ Konfigurasi

Tidak ada konfigurasi khusus yang diperlukan. Semua dependencies sudah terinstall.

## 🔐 Catatan Keamanan & Legal

⚠️ **PENTING:**
- Aplikasi ini hanya untuk **educational purposes**
- Hormati **copyright** dan **terms of service** dari setiap platform
- Jangan download konten tanpa izin dari pemiliknya
- Beberapa platform melarang downloading konten mereka
- Gunakan dengan bijak dan bertanggung jawab

## 🛠️ Troubleshooting

### Error: "Failed to fetch video"
- Pastikan URL valid dan benar
- Cek koneksi internet
- Beberapa video mungkin di-protect atau private

### Error: "Invalid URL"
- Pastikan format URL sesuai dengan platform
- Copy URL langsung dari browser

### YouTube Video Error
- Library ytdl-core kadang perlu update
- Beberapa video age-restricted tidak bisa di-download

## 📚 Tambah Platform Baru

Untuk menambah support platform baru:

1. Buat service baru di `lib/services/namaplatform.ts`
2. Export function `getNamaPlatformVideo(url: string)`
3. Update `detector.ts` untuk mengenali URL platform
4. Update `app/api/download/route.ts` untuk routing
5. Update UI di `Downloader.tsx` untuk tampilkan hasil

## 🤝 Contributing

Silakan buat pull request atau issue untuk improvement!

## 📄 License

MIT License - Gunakan dengan bebas tapi bertanggung jawab!

---

**Dibuat dengan ❤️ menggunakan Next.js & TypeScript**
