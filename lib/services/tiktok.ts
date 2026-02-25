import { Downloader } from '@tobyg74/tiktok-api-dl';

export interface TikTokVideoData {
  title: string;
  author: string;
  thumbnail: string;
  video: {
    noWatermark: string;
    watermark: string;
  };
  music: string;
}

export async function getTikTokVideo(url: string) {
  console.log('🎵 [TIKTOK] Starting download for:', url);

  try {
    console.log('⏳ [TIKTOK] Calling TikTok API...');
    const result = await Downloader(url, {
      version: 'v3',
    });

    console.log('📦 [TIKTOK] API Response:', {
      status: result.status,
      hasResult: !!result.result,
    });

    if (result.status !== 'success') {
      console.error('❌ [TIKTOK] API returned non-success status:', result.status);
      throw new Error('Failed to fetch TikTok video');
    }

    // Type assertion to work around incorrect type definitions
    const resultData = result.result as any;

    console.log('📊 [TIKTOK] Video details:', {
      author: resultData?.author?.nickname,
      hasVideo: !!resultData?.video,
      hasMusic: !!resultData?.music,
      hasWatermark: !!resultData?.videoWatermark,
    });

    // Check if video URL exists
    if (!resultData?.video && !resultData?.videoWatermark) {
      console.error('❌ [TIKTOK] No video URL in response!');
      console.log('📦 [TIKTOK] Full result:', JSON.stringify(resultData, null, 2));
      throw new Error('TikTok video URL not found. The video might be region-locked or private.');
    }

    const data: TikTokVideoData = {
      title: resultData?.desc || 'TikTok Video',
      author: resultData?.author?.nickname || 'Unknown',
      thumbnail: resultData?.cover || '',
      video: {
        noWatermark: resultData?.video || resultData?.videoWatermark || '',
        watermark: resultData?.videoWatermark || resultData?.video || '',
      },
      music: resultData?.music || '',
    };

    console.log('✅ [TIKTOK] Success!');
    console.log('🔗 [TIKTOK] Video URL (no watermark):', data.video.noWatermark?.substring(0, 100) + '...');
    console.log('🔗 [TIKTOK] Music URL:', data.music?.substring(0, 100) + '...');

    return {
      success: true,
      platform: 'tiktok' as const,
      data,
    };
  } catch (error: any) {
    console.error('❌ [TIKTOK] Error:', error.message);
    console.error('❌ [TIKTOK] Full error:', error);
    return {
      success: false,
      error: error.message || 'Failed to fetch TikTok video',
    };
  }
}
