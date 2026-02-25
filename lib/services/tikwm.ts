import axios from 'axios';

export interface TikWMVideoData {
  title: string;
  author: string;
  thumbnail: string;
  video: {
    noWatermark: string;
    watermark: string;
    hdplay?: string;
  };
  music: string;
  duration?: number;
}

const TIKWM_API = 'https://tikwm.com/api/';

export async function downloadWithTikWM(url: string) {
  console.log('🎵 [TIKWM] Starting download for:', url);

  try {
    console.log('⏳ [TIKWM] Calling TikWM API...');
    console.log('🔗 [TIKWM] Endpoint:', TIKWM_API);

    const response = await axios.post(
      TIKWM_API,
      {
        url: url,
        hd: 1, // Request HD quality
      },
      {
        headers: {
          'Accept': 'application/json',
          'Content-Type': 'application/json',
          'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36',
        },
        timeout: 30000,
      }
    );

    console.log('📦 [TIKWM] API Response received');
    console.log('📊 [TIKWM] Response status:', response.status);
    console.log('📊 [TIKWM] Response code:', response.data.code);
    console.log('📊 [TIKWM] Response message:', response.data.msg);

    const data = response.data;

    // Check if request was successful
    if (data.code !== 0 && data.code !== '0') {
      console.error('❌ [TIKWM] API returned error code:', data.code);
      console.error('❌ [TIKWM] Error message:', data.msg);
      throw new Error(data.msg || 'Failed to fetch video from TikWM API');
    }

    if (!data.data) {
      console.error('❌ [TIKWM] No data in response!');
      throw new Error('No video data returned from TikWM API');
    }

    console.log('📊 [TIKWM] Video details:', {
      id: data.data.id,
      title: data.data.title?.substring(0, 50) + '...',
      hasPlay: !!data.data.play,
      hasHdplay: !!data.data.hdplay,
      hasWmplay: !!data.data.wmplay,
      hasMusic: !!data.data.music,
    });

    // Extract video URLs
    const videoNoWatermark = data.data.hdplay || data.data.play || '';
    const videoWatermark = data.data.wmplay || data.data.play || '';
    const musicUrl = data.data.music || '';

    if (!videoNoWatermark && !videoWatermark) {
      console.error('❌ [TIKWM] No video URL in response!');
      console.log('📊 [TIKWM] Full data:', JSON.stringify(data.data, null, 2));
      throw new Error('Video URL not found in TikWM response');
    }

    console.log('✅ [TIKWM] Got video URLs!');
    console.log('🔗 [TIKWM] No watermark URL:', videoNoWatermark.substring(0, 100) + '...');
    console.log('🔗 [TIKWM] Watermark URL:', videoWatermark.substring(0, 100) + '...');
    console.log('🎵 [TIKWM] Music URL:', musicUrl.substring(0, 100) + '...');

    const videoData: TikWMVideoData = {
      title: data.data.title || 'TikTok Video',
      author: data.data.author?.nickname || data.data.author?.unique_id || 'Unknown',
      thumbnail: data.data.cover || data.data.origin_cover || '',
      video: {
        noWatermark: videoNoWatermark,
        watermark: videoWatermark,
        hdplay: data.data.hdplay || '',
      },
      music: musicUrl,
      duration: data.data.duration,
    };

    console.log('✅ [TIKWM] Success!');

    return {
      success: true,
      platform: 'tiktok' as const,
      data: videoData,
    };
  } catch (error: any) {
    console.error('❌ [TIKWM] Error:', error.message);
    console.error('❌ [TIKWM] Full error:', error);

    if (error.response) {
      console.error('📊 [TIKWM] Response status:', error.response.status);
      console.error('📊 [TIKWM] Response data:', error.response.data);
    }

    return {
      success: false,
      error: error.message || 'Failed to fetch video from TikWM',
    };
  }
}
