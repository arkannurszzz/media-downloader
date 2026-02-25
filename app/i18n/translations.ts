export const translations = {
  en: {
    // Header
    title: 'Universal Video Downloader',
    subtitle: 'Download videos from YouTube, TikTok, Instagram, Facebook, Twitter/X, and more',

    // Input
    inputLabel: 'Video URL',
    inputPlaceholder: 'Paste video URL here (e.g., https://youtube.com/watch?v=...)',
    downloadButton: 'Get Download Link',
    processing: 'Processing...',

    // Supported platforms
    supported: 'Supported',

    // Download options
    downloadOptions: '📥 Download Options:',
    availableQualities: '📥 Available Qualities:',
    videoOnly: 'Video Only',
    audioOnly: 'Audio Only',
    videoAudio: 'Video + Audio',
    videoAudioMerged: 'Video + Audio Merged',

    // Buttons
    extractAudio: '🎵 Extract Audio Only',
    extractingAudio: '⏳ Extracting Audio...',
    downloadAudio: 'Download Audio Only',
    downloadMusic: 'Download Music',
    mergingVideo: '⏳ Merging Video + Audio...',

    // Video info
    duration: 'Duration',
    uploader: 'Uploader',
    author: 'Author',

    // Quality
    quality: 'Quality',

    // Error messages
    error: 'Error',
    errorGeneric: 'An error occurred. Please try again.',
    errorInvalidUrl: 'Invalid URL. Please check and try again.',
    errorVideoUnavailable: 'Video unavailable. It might be private, age-restricted, or deleted.',
    errorNetworkError: 'Network error. Please check your connection.',
    errorMergeingFailed: 'Failed to merge and download video. Please try again.',

    // Success messages
    successDownloading: 'Downloading...',

    // History
    history: 'Download History',
    clearHistory: 'Clear History',
    downloadAgain: 'Download Again',
    noHistory: 'No download history yet',

    // Language
    language: 'Language',

    // Notes
    mergeNote: '💡 Download both files, then merge using video editing software',
  },

  id: {
    // Header
    title: 'Download Video Universal',
    subtitle: 'Download video dari YouTube, TikTok, Instagram, Facebook, Twitter/X, dan lainnya',

    // Input
    inputLabel: 'URL Video',
    inputPlaceholder: 'Tempel URL video di sini (contoh: https://youtube.com/watch?v=...)',
    downloadButton: 'Dapatkan Link Download',
    processing: 'Memproses...',

    // Supported platforms
    supported: 'Didukung',

    // Download options
    downloadOptions: '📥 Pilihan Download:',
    availableQualities: '📥 Kualitas Tersedia:',
    videoOnly: 'Video Saja',
    audioOnly: 'Audio Saja',
    videoAudio: 'Video + Audio',
    videoAudioMerged: 'Video + Audio Digabung',

    // Buttons
    extractAudio: '🎵 Ekstrak Audio Saja',
    extractingAudio: '⏳ Mengekstrak Audio...',
    downloadAudio: 'Download Audio Saja',
    downloadMusic: 'Download Musik',
    mergingVideo: '⏳ Menggabungkan Video + Audio...',

    // Video info
    duration: 'Durasi',
    uploader: 'Pengunggah',
    author: 'Pembuat',

    // Quality
    quality: 'Kualitas',

    // Error messages
    error: 'Error',
    errorGeneric: 'Terjadi kesalahan. Silakan coba lagi.',
    errorInvalidUrl: 'URL tidak valid. Silakan periksa dan coba lagi.',
    errorVideoUnavailable: 'Video tidak tersedia. Mungkin privat, dibatasi usia, atau telah dihapus.',
    errorNetworkError: 'Error jaringan. Silakan periksa koneksi Anda.',
    errorMergeingFailed: 'Gagal menggabungkan dan mendownload video. Silakan coba lagi.',

    // Success messages
    successDownloading: 'Mendownload...',

    // History
    history: 'Riwayat Download',
    clearHistory: 'Hapus Riwayat',
    downloadAgain: 'Download Lagi',
    noHistory: 'Belum ada riwayat download',

    // Language
    language: 'Bahasa',

    // Notes
    mergeNote: '💡 Download kedua file, lalu gabungkan menggunakan software edit video',
  },
};

export type Language = keyof typeof translations;
export type TranslationKey = keyof typeof translations.en;
