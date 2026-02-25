import axios from 'axios';

export interface FacebookVideoData {
  title: string;
  thumbnail: string;
  video: {
    sd: string;
    hd?: string;
  };
}

export async function getFacebookVideo(url: string) {
  console.log('👥 [FACEBOOK] Starting download for:', url);

  try {
    console.log('⏳ [FACEBOOK] Fetching page HTML...');
    const response = await axios.get(url, {
      headers: {
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
      },
    });

    console.log('📄 [FACEBOOK] HTML received, length:', response.data.length);
    const html = response.data;

    // Log a sample of the HTML for debugging
    console.log('📝 [FACEBOOK] HTML sample (first 500 chars):', html.substring(0, 500));

    // Try to extract video URLs from meta tags or embedded data
    console.log('🔍 [FACEBOOK] Searching for video URLs...');
    const sdVideoMatch = html.match(/"playable_url":"([^"]+)"/);
    const hdVideoMatch = html.match(/"playable_url_quality_hd":"([^"]+)"/);
    const thumbnailMatch = html.match(/<meta property="og:image" content="([^"]+)"/);
    const titleMatch = html.match(/<meta property="og:title" content="([^"]+)"/);

    console.log('📊 [FACEBOOK] Matches found:', {
      hasSD: !!sdVideoMatch,
      hasHD: !!hdVideoMatch,
      hasThumb: !!thumbnailMatch,
      hasTitle: !!titleMatch,
    });

    if (!sdVideoMatch) {
      console.error('❌ [FACEBOOK] No playable_url found!');
      console.log('💡 [FACEBOOK] Trying og:video meta tag...');

      const ogVideoMatch = html.match(/<meta property="og:video" content="([^"]+)"/);
      if (ogVideoMatch) {
        console.log('✅ [FACEBOOK] Found og:video:', ogVideoMatch[1].substring(0, 100) + '...');
      } else {
        console.error('❌ [FACEBOOK] No og:video found either!');
      }

      throw new Error('Could not extract video URL. The video might be private or unavailable.');
    }

    // Decode escaped characters
    const sdUrl = sdVideoMatch[1].replace(/\\/g, '');
    const hdUrl = hdVideoMatch ? hdVideoMatch[1].replace(/\\/g, '') : undefined;
    const thumbnail = thumbnailMatch ? thumbnailMatch[1] : '';
    const title = titleMatch ? titleMatch[1] : 'Facebook Video';

    console.log('✅ [FACEBOOK] Video URLs extracted!');
    console.log('🔗 [FACEBOOK] SD URL:', sdUrl.substring(0, 100) + '...');
    if (hdUrl) {
      console.log('🔗 [FACEBOOK] HD URL:', hdUrl.substring(0, 100) + '...');
    }
    console.log('📝 [FACEBOOK] Title:', title);

    const data: FacebookVideoData = {
      title: title,
      thumbnail: thumbnail,
      video: {
        sd: sdUrl,
        hd: hdUrl,
      },
    };

    return {
      success: true,
      platform: 'facebook' as const,
      data,
    };
  } catch (error: any) {
    console.error('❌ [FACEBOOK] Error:', error.message);
    console.error('❌ [FACEBOOK] Full error:', error);
    return {
      success: false,
      error: error.message || 'Failed to fetch Facebook video. The video might be private or unavailable.',
    };
  }
}
