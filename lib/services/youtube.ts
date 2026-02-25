import YTDlpWrap from 'yt-dlp-wrap';
import path from 'path';

export interface YoutubeVideoData {
  title: string;
  duration: number;
  thumbnail: string;
  author: string;
  formats: {
    quality: string;
    container: string;
    hasAudio: boolean;
    hasVideo: boolean;
    url: string;
    fileSize?: number; // in bytes
    audioUrl?: string; // For high-quality video that needs separate audio
    audioFileSize?: number; // File size of audio track
  }[];
}

// Initialize yt-dlp wrapper
let ytDlpWrap: YTDlpWrap | null = null;

async function getYtDlp(): Promise<YTDlpWrap> {
  if (ytDlpWrap) {
    return ytDlpWrap;
  }

  console.log('📦 [YT-DLP] Initializing yt-dlp for YouTube...');
  const ytDlpPath = path.join(process.cwd(), 'yt-dlp.exe');
  ytDlpWrap = new YTDlpWrap(ytDlpPath);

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

export async function getYoutubeVideo(url: string) {
  console.log('🎬 [YOUTUBE] Starting download for:', url);

  try {
    const ytDlp = await getYtDlp();

    console.log('⏳ [YOUTUBE] Fetching video info...');

    // Get video info
    const info: any = await ytDlp.getVideoInfo(url);

    console.log('📊 [YOUTUBE] Video info received:', {
      title: info.title,
      author: info.uploader || info.channel,
      totalFormats: info.formats?.length || 0,
    });

    if (!info.formats || info.formats.length === 0) {
      throw new Error('No formats available for this video');
    }

    // Filter video formats (exclude audio-only and m3u8)
    const videoFormats = info.formats.filter(
      (f: any) =>
        f.vcodec &&
        f.vcodec !== 'none' &&
        f.url &&
        !f.url.includes('.m3u8') &&
        !f.url.includes('manifest')
    );

    // Filter audio-only formats
    const audioFormats = info.formats.filter(
      (f: any) =>
        f.acodec &&
        f.acodec !== 'none' &&
        (!f.vcodec || f.vcodec === 'none') &&
        f.url &&
        !f.url.includes('.m3u8')
    );

    console.log('🎥 [YOUTUBE] Formats found:', {
      total: info.formats.length,
      video: videoFormats.length,
      audio: audioFormats.length,
    });

    // Get best audio format
    const bestAudio = audioFormats.length > 0
      ? audioFormats.sort((a: any, b: any) => {
          const bitrateA = a.abr || a.tbr || 0;
          const bitrateB = b.abr || b.tbr || 0;
          return bitrateB - bitrateA;
        })[0]
      : null;

    // Organize formats by quality
    const allFormats: any[] = [];
    const seenQualities = new Set<string>();

    // Sort video formats by quality (highest first)
    videoFormats.sort((a: any, b: any) => {
      const heightA = a.height || 0;
      const heightB = b.height || 0;
      return heightB - heightA;
    });

    videoFormats.forEach((format: any) => {
      const quality = format.height ? `${format.height}p` : 'unknown';

      if (quality !== 'unknown' && !seenQualities.has(quality)) {
        seenQualities.add(quality);

        // Check if this format has both video and audio
        const hasAudio = format.acodec && format.acodec !== 'none';

        allFormats.push({
          quality,
          container: format.ext || 'mp4',
          hasAudio,
          hasVideo: true,
          url: format.url,
          fileSize: format.filesize || format.filesize_approx,
          // For video-only formats, include best audio URL
          audioUrl: !hasAudio && bestAudio ? bestAudio.url : undefined,
          audioFileSize: !hasAudio && bestAudio ? (bestAudio.filesize || bestAudio.filesize_approx) : undefined,
        });
      }
    });

    if (allFormats.length === 0) {
      console.error('❌ [YOUTUBE] No downloadable formats found');
      throw new Error('No downloadable formats found for this video');
    }

    const data: YoutubeVideoData = {
      title: info.title || 'YouTube Video',
      duration: info.duration || 0,
      thumbnail: info.thumbnail || '',
      author: info.uploader || info.channel || 'Unknown',
      formats: allFormats,
    };

    console.log('✅ [YOUTUBE] Success! Formats available:', data.formats.map(f => `${f.quality} (${f.hasAudio ? 'video+audio' : 'video-only'})`));

    return {
      success: true,
      platform: 'youtube' as const,
      data,
    };
  } catch (error: any) {
    console.error('❌ [YOUTUBE] Error:', error.message);
    console.error('❌ [YOUTUBE] Full error:', error);
    return {
      success: false,
      error: error.message || 'Failed to fetch YouTube video. The video might be private, age-restricted, or unavailable.',
    };
  }
}
