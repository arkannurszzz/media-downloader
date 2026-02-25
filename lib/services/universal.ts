import axios from 'axios';

export interface UniversalVideoData {
  title: string;
  thumbnail: string;
  url: string;
  audioUrl?: string;
  quality?: string;
}

const API_BASE = 'https://universaldownloaderapi.vercel.app';

export async function downloadWithUniversal(url: string) {
  console.log('🌐 [UNIVERSAL] Starting download for:', url);

  try {
    const platform = detectPlatformFromUrl(url);
    console.log('🔍 [UNIVERSAL] Platform detected:', platform);

    let endpoint = '';

    // Select endpoint based on platform
    switch (platform) {
      case 'instagram':
      case 'facebook':
        endpoint = '/api/meta/download';
        break;
      case 'tiktok':
        endpoint = '/api/tiktok/download';
        break;
      case 'youtube':
        endpoint = '/api/youtube/download';
        break;
      case 'twitter':
        endpoint = '/api/twitter/download';
        break;
      default:
        throw new Error(`Platform ${platform} is not supported`);
    }

    console.log('⏳ [UNIVERSAL] Calling Universal Downloader API...');
    console.log('🔗 [UNIVERSAL] Endpoint:', API_BASE + endpoint);

    const response = await axios.get(`${API_BASE}${endpoint}`, {
      params: { url },
      timeout: 30000,
    });

    console.log('📦 [UNIVERSAL] API Response received');
    console.log('📊 [UNIVERSAL] Response data:', response.data);

    const data = response.data;

    // Check if request was successful
    if (!data.success || !data.data || data.data.status === false) {
      console.error('❌ [UNIVERSAL] API returned error');
      throw new Error(data.data?.msg || data.error || data.message || 'Failed to fetch video from Universal API');
    }

    // Extract video URL based on platform response format
    let videoUrl = '';
    let thumbnail = '';
    let title = '';

    // Handle array response (Instagram/Facebook returns data.data.data array)
    if (Array.isArray(data.data.data) && data.data.data.length > 0) {
      const firstItem = data.data.data[0];
      videoUrl = firstItem.url || firstItem.downloadUrl;
      thumbnail = firstItem.thumbnail || '';
      title = firstItem.title || extractTitleFromUrl(url);

      console.log('✅ [UNIVERSAL] Found data in array format');
    } else if (platform === 'tiktok') {
      videoUrl = data.data?.video?.noWatermark || data.data?.video?.watermark || data.data?.downloadUrl || data.data?.url;
      thumbnail = data.data?.thumbnail || data.data?.cover;
      title = data.data?.title || data.data?.desc || extractTitleFromUrl(url);
    } else if (platform === 'instagram' || platform === 'facebook') {
      videoUrl = data.data?.video || data.data?.downloadUrl || data.data?.url;
      thumbnail = data.data?.thumbnail || data.data?.image;
      title = data.data?.title || extractTitleFromUrl(url);
    } else if (platform === 'youtube') {
      videoUrl = data.data?.downloadUrl || data.data?.url;
      thumbnail = data.data?.thumbnail;
      title = data.data?.title || extractTitleFromUrl(url);
    } else {
      videoUrl = data.data?.downloadUrl || data.data?.url;
      thumbnail = data.data?.thumbnail || '';
      title = data.data?.title || extractTitleFromUrl(url);
    }

    if (!videoUrl) {
      console.error('❌ [UNIVERSAL] No video URL in response!');
      console.log('📊 [UNIVERSAL] Full response data:', JSON.stringify(data, null, 2));
      throw new Error('Video URL not found in response');
    }

    console.log('✅ [UNIVERSAL] Got video URL');
    console.log('🔗 [UNIVERSAL] URL:', videoUrl.substring(0, 100) + '...');
    console.log('📝 [UNIVERSAL] Title:', title);

    const videoData: UniversalVideoData = {
      title: title,
      thumbnail: thumbnail,
      url: videoUrl,
      quality: 'best',
    };

    return {
      success: true,
      platform: platform,
      data: videoData,
    };
  } catch (error: any) {
    console.error('❌ [UNIVERSAL] Error:', error.message);
    console.error('❌ [UNIVERSAL] Full error:', error);

    if (error.response) {
      console.error('📊 [UNIVERSAL] Response status:', error.response.status);
      console.error('📊 [UNIVERSAL] Response data:', error.response.data);
    }

    return {
      success: false,
      error: error.message || 'Failed to fetch video',
    };
  }
}

// Helper function to extract title from URL
function extractTitleFromUrl(url: string): string {
  try {
    const urlObj = new URL(url);
    const pathParts = urlObj.pathname.split('/').filter(Boolean);
    return pathParts[pathParts.length - 1] || 'Downloaded Video';
  } catch {
    return 'Downloaded Video';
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
