export type Platform = 'youtube' | 'tiktok' | 'instagram' | 'facebook' | 'twitter' | null;

export function detectPlatform(url: string): Platform {
  const lowercaseUrl = url.toLowerCase();

  // YouTube
  if (lowercaseUrl.includes('youtube.com') || lowercaseUrl.includes('youtu.be')) {
    return 'youtube';
  }

  // TikTok
  if (lowercaseUrl.includes('tiktok.com') || lowercaseUrl.includes('vt.tiktok.com')) {
    return 'tiktok';
  }

  // Instagram
  if (lowercaseUrl.includes('instagram.com')) {
    return 'instagram';
  }

  // Facebook
  if (lowercaseUrl.includes('facebook.com') || lowercaseUrl.includes('fb.watch')) {
    return 'facebook';
  }

  // Twitter/X
  if (lowercaseUrl.includes('twitter.com') || lowercaseUrl.includes('x.com')) {
    return 'twitter';
  }

  return null;
}

export function validateUrl(url: string): boolean {
  try {
    new URL(url);
    return true;
  } catch {
    return false;
  }
}
