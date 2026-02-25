import YTDlpWrap from 'yt-dlp-wrap';
import path from 'path';

export interface TwitterVideoData {
  title: string;
  thumbnail: string;
  author: string;
  formats: {
    quality: string;
    url: string;
    fileSize?: number;
  }[];
}

export async function getTwitterVideo(url: string) {
  console.log('🐦 [TWITTER] Starting download for:', url);

  try {
    const ytDlpPath = path.join(process.cwd(), 'yt-dlp.exe');
    const ytDlpWrap = new YTDlpWrap(ytDlpPath);

    console.log('✅ [TWITTER] Fetching video info...');

    // Get video info
    const info: any = await ytDlpWrap.getVideoInfo(url);

    console.log('📊 [TWITTER] Video info received:', {
      title: info.title,
      author: info.uploader,
      totalFormats: info.formats?.length || 0,
    });

    // Filter video formats
    const videoFormats = info.formats
      ?.filter((format: any) => format.vcodec && format.vcodec !== 'none')
      .sort((a: any, b: any) => {
        // Sort by height (resolution)
        const heightA = a.height || 0;
        const heightB = b.height || 0;
        return heightB - heightA;
      }) || [];

    console.log('🎥 [TWITTER] Video formats found:', videoFormats.length);

    if (videoFormats.length === 0) {
      console.error('❌ [TWITTER] No video formats found');
      throw new Error('No downloadable video found in this tweet');
    }

    // Get unique quality formats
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

    const data: TwitterVideoData = {
      title: info.title || 'Twitter Video',
      thumbnail: info.thumbnail || '',
      author: info.uploader || 'Unknown',
      formats: uniqueFormats,
    };

    console.log('✅ [TWITTER] Success! Formats available:', data.formats.map(f => f.quality));

    return {
      success: true,
      platform: 'twitter' as const,
      data,
    };
  } catch (error: any) {
    console.error('❌ [TWITTER] Error:', error.message);
    console.error('❌ [TWITTER] Full error:', error);
    return {
      success: false,
      error: error.message || 'Failed to fetch Twitter/X video. The tweet might be private or unavailable.',
    };
  }
}
