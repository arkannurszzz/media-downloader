import YTDlpWrap from 'yt-dlp-wrap';
import path from 'path';

export interface AudioData {
  title: string;
  url: string;
  fileSize?: number;
}

export async function extractAudio(videoUrl: string) {
  console.log('🎵 [AUDIO] Starting audio extraction for:', videoUrl);

  try {
    const ytDlpPath = path.join(process.cwd(), 'yt-dlp.exe');
    const ytDlpWrap = new YTDlpWrap(ytDlpPath);

    console.log('✅ [AUDIO] Fetching audio info...');

    // Get video info
    const info: any = await ytDlpWrap.getVideoInfo(videoUrl);

    console.log('📊 [AUDIO] Video info received:', {
      title: info.title,
      totalFormats: info.formats?.length || 0,
    });

    // Get best audio format
    const audioFormats = info.formats
      ?.filter((format: any) =>
        format.acodec && format.acodec !== 'none' &&
        (!format.vcodec || format.vcodec === 'none')
      )
      .sort((a: any, b: any) => {
        // Sort by audio bitrate (higher is better)
        const bitrateA = a.abr || a.tbr || 0;
        const bitrateB = b.abr || b.tbr || 0;
        return bitrateB - bitrateA;
      }) || [];

    console.log('🎵 [AUDIO] Audio-only formats found:', audioFormats.length);

    // If no audio-only format, try to get audio from video formats
    let bestAudio = audioFormats[0];

    if (!bestAudio) {
      console.log('⚠️ [AUDIO] No audio-only format, trying video formats with audio...');
      const videoWithAudio = info.formats
        ?.filter((format: any) => format.acodec && format.acodec !== 'none')
        .sort((a: any, b: any) => {
          const bitrateA = a.abr || a.tbr || 0;
          const bitrateB = b.abr || b.tbr || 0;
          return bitrateB - bitrateA;
        })[0];

      bestAudio = videoWithAudio;
    }

    if (!bestAudio) {
      console.error('❌ [AUDIO] No audio format found');
      throw new Error('No audio available for this video');
    }

    const data: AudioData = {
      title: info.title || 'Audio',
      url: bestAudio.url,
      fileSize: bestAudio.filesize || bestAudio.filesize_approx,
    };

    console.log('✅ [AUDIO] Success! Audio URL extracted');

    return {
      success: true,
      data,
    };
  } catch (error: any) {
    console.error('❌ [AUDIO] Error:', error.message);
    console.error('❌ [AUDIO] Full error:', error);
    return {
      success: false,
      error: error.message || 'Failed to extract audio from video',
    };
  }
}
