export interface UrlValidationResult {
  isValid: boolean;
  platform?: 'youtube' | 'tiktok' | 'instagram' | 'facebook' | 'twitter' | 'unknown';
  error?: string;
  isPlaylist?: boolean;
}

const platformPatterns = {
  youtube: [
    /^(https?:\/\/)?(www\.)?(youtube\.com|youtu\.be)\/.+$/i,
    /^(https?:\/\/)?(www\.)?youtube\.com\/watch\?v=.+$/i,
    /^(https?:\/\/)?(www\.)?youtu\.be\/.+$/i,
  ],
  tiktok: [
    /^(https?:\/\/)?(www\.)?(tiktok\.com|vm\.tiktok\.com)\/.+$/i,
  ],
  instagram: [
    /^(https?:\/\/)?(www\.)?instagram\.com\/(p|reel|tv)\/.+$/i,
  ],
  facebook: [
    /^(https?:\/\/)?(www\.)?(facebook\.com|fb\.watch)\/.+$/i,
  ],
  twitter: [
    /^(https?:\/\/)?(www\.)?(twitter\.com|x\.com)\/.+\/status\/.+$/i,
  ],
};

export function validateUrl(url: string): UrlValidationResult {
  // Trim whitespace
  const trimmedUrl = url.trim();

  // Check if empty
  if (!trimmedUrl) {
    return {
      isValid: false,
      error: 'URL cannot be empty',
    };
  }

  // Check if it's a valid URL format
  try {
    // If no protocol, add https://
    const urlToValidate = trimmedUrl.startsWith('http') ? trimmedUrl : `https://${trimmedUrl}`;
    new URL(urlToValidate);
  } catch {
    return {
      isValid: false,
      error: 'Invalid URL format',
    };
  }

  // Detect platform
  for (const [platform, patterns] of Object.entries(platformPatterns)) {
    for (const pattern of patterns) {
      if (pattern.test(trimmedUrl)) {
        // Check if YouTube URL is a playlist
        let isPlaylist = false;
        if (platform === 'youtube') {
          isPlaylist = trimmedUrl.includes('list=') || trimmedUrl.includes('/playlist?');
        }

        return {
          isValid: true,
          platform: platform as UrlValidationResult['platform'],
          isPlaylist,
        };
      }
    }
  }

  // URL is valid format but platform not supported
  return {
    isValid: false,
    platform: 'unknown',
    error: 'Platform not supported. Supported: YouTube, TikTok, Instagram, Facebook, Twitter/X',
  };
}

export function getPlatformFromUrl(url: string): string | null {
  const result = validateUrl(url);
  return result.platform || null;
}

export function isPlatformSupported(url: string): boolean {
  const result = validateUrl(url);
  return result.isValid && result.platform !== 'unknown';
}
