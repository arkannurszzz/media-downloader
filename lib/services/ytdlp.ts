import YTDlpWrap from 'yt-dlp-wrap';
import path from 'path';
import fs from 'fs';

export interface YtDlpVideoData {
  title: string;
  thumbnail: string;
  url: string;
  duration?: number;
  uploader?: string;
  description?: string;
  formats?: {
    quality: string;
    url: string;
    fileSize?: number;
  }[];
}

// Initialize yt-dlp wrapper
let ytDlpWrap: YTDlpWrap | null = null;

async function getYtDlp(): Promise<YTDlpWrap> {
  if (ytDlpWrap) {
    return ytDlpWrap;
  }

  console.log('📦 [YT-DLP] Initializing yt-dlp...');

  // Binary will be downloaded to node_modules/.bin or temp directory
  const binaryPath = path.join(process.cwd(), 'yt-dlp');

  ytDlpWrap = new YTDlpWrap();

  // Check if yt-dlp binary exists, if not download it
  try {
    await ytDlpWrap.getVersion();
    console.log('✅ [YT-DLP] yt-dlp binary ready');
  } catch (error) {
    console.log('⏳ [YT-DLP] Downloading yt-dlp binary...');
    try {
      await YTDlpWrap.downloadFromGithub();
      console.log('✅ [YT-DLP] yt-dlp binary downloaded');
    } catch (downloadError) {
      console.error('❌ [YT-DLP] Failed to download binary:', downloadError);
      throw new Error('Failed to initialize yt-dlp. Please install it manually.');
    }
  }

  return ytDlpWrap;
}

export async function downloadWithYtDlp(url: string) {
  console.log('🔽 [YT-DLP] Starting download for:', url);

  try {
    const ytDlp = await getYtDlp();

    console.log('⏳ [YT-DLP] Fetching video info...');

    // Get video info
    const info: any = await ytDlp.getVideoInfo(url);

    console.log('📦 [YT-DLP] Video info received');
    console.log('📊 [YT-DLP] Title:', info.title);
    console.log('📊 [YT-DLP] Uploader:', info.uploader);

    // Check if we have formats available
    if (!info.url && (!info.formats || info.formats.length === 0)) {
      console.error('❌ [YT-DLP] No video URL or formats found');
      throw new Error('No downloadable video found');
    }

    // Try to get best format URL (avoid HLS manifests)
    let videoUrl = '';

    if (info.formats && info.formats.length > 0) {
      // Filter out HLS manifests (they're playlists, not downloadable videos)
      const nonHlsFormats = info.formats.filter(
        (f: any) => f.url && !f.url.includes('manifest') && !f.url.includes('.m3u8')
      );

      console.log('📊 [YT-DLP] Total formats:', info.formats.length);
      console.log('📊 [YT-DLP] Non-HLS formats:', nonHlsFormats.length);

      // Find best format (prefer video+audio, non-HLS)
      const videoAudioFormat = nonHlsFormats.find(
        (f: any) => f.vcodec !== 'none' && f.acodec !== 'none'
      );

      const videoOnlyFormat = nonHlsFormats.find(
        (f: any) => f.vcodec !== 'none'
      );

      const bestFormat = videoAudioFormat || videoOnlyFormat || nonHlsFormats[0];

      if (bestFormat) {
        videoUrl = bestFormat.url;
        console.log('📊 [YT-DLP] Selected format:', {
          format_id: bestFormat.format_id,
          ext: bestFormat.ext,
          resolution: bestFormat.resolution,
          isHLS: bestFormat.url.includes('manifest') || bestFormat.url.includes('.m3u8'),
        });
      }
    }

    // Fallback to info.url only if no formats found (and it's not HLS)
    if (!videoUrl && info.url && !info.url.includes('manifest') && !info.url.includes('.m3u8')) {
      videoUrl = info.url;
      console.log('📊 [YT-DLP] Using fallback URL from info.url');
    }

    if (!videoUrl) {
      console.error('❌ [YT-DLP] Could not extract video URL');
      throw new Error('Could not extract video URL');
    }

    console.log('✅ [YT-DLP] Got video URL');
    console.log('🔗 [YT-DLP] URL:', videoUrl.substring(0, 100) + '...');

    const platform = detectPlatformFromUrl(url);

    // For Twitter, return all quality formats
    const videoData: YtDlpVideoData = {
      title: info.title || 'Downloaded Video',
      thumbnail: info.thumbnail || '',
      url: videoUrl,
      duration: info.duration,
      uploader: info.uploader || info.channel || '',
      description: info.description || '',
    };

    // Extract all quality formats for Twitter, Instagram, Facebook
    if ((platform === 'twitter' || platform === 'instagram' || platform === 'facebook') &&
        info.formats && info.formats.length > 0) {
      const videoFormats = info.formats
        .filter((f: any) => f.vcodec && f.vcodec !== 'none' && f.url && !f.url.includes('.m3u8'))
        .sort((a: any, b: any) => {
          const heightA = a.height || 0;
          const heightB = b.height || 0;
          return heightB - heightA;
        });

      const uniqueFormats: any[] = [];
      const seenQualities = new Set<string>();

      videoFormats.forEach((format: any) => {
        const quality = format.height ? `${format.height}p` : 'unknown';
        if (!seenQualities.has(quality) && quality !== 'unknown') {
          seenQualities.add(quality);
          uniqueFormats.push({
            quality,
            url: format.url,
            fileSize: format.filesize || format.filesize_approx,
          });
        }
      });

      if (uniqueFormats.length > 0) {
        videoData.formats = uniqueFormats;
        console.log(`📊 [YT-DLP] ${platform.toUpperCase()} formats extracted:`, uniqueFormats.map(f => f.quality));
      }
    }

    return {
      success: true,
      platform: platform,
      data: videoData,
    };
  } catch (error: any) {
    console.error('❌ [YT-DLP] Error:', error.message);
    console.error('❌ [YT-DLP] Full error:', error);

    return {
      success: false,
      error: error.message || 'Failed to fetch video with yt-dlp',
    };
  }
}

// Helper function to detect platform from URL
function detectPlatformFromUrl(url: string): string {
  if (url.includes('youtube.com') || url.includes('youtu.be')) return 'youtube';
  if (url.includes('tiktok.com')) return 'tiktok';
  if (url.includes('instagram.com')) return 'instagram';
  if (url.includes('facebook.com')) return 'facebook';
  if (url.includes('twitter.com') || url.includes('x.com')) return 'twitter';
  return 'unknown';
}
