import axios from 'axios';

export interface InstagramVideoData {
  title: string;
  thumbnail: string;
  video: string;
  author?: string;
}

export async function getInstagramVideo(url: string) {
  console.log('📸 [INSTAGRAM] Starting download for:', url);

  try {
    console.log('⏳ [INSTAGRAM] Fetching page HTML...');
    const response = await axios.get(url, {
      headers: {
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
      },
    });

    console.log('📄 [INSTAGRAM] HTML received, length:', response.data.length);
    const html = response.data;

    // Log a sample of the HTML for debugging
    console.log('📝 [INSTAGRAM] HTML sample (first 500 chars):', html.substring(0, 500));

    // Try to extract video URL from meta tags
    console.log('🔍 [INSTAGRAM] Searching for og:video meta tag...');
    const videoUrlMatch = html.match(/<meta property="og:video" content="([^"]+)"/);
    const imageUrlMatch = html.match(/<meta property="og:image" content="([^"]+)"/);
    const titleMatch = html.match(/<meta property="og:title" content="([^"]+)"/);

    console.log('📊 [INSTAGRAM] Meta tags found:', {
      hasVideo: !!videoUrlMatch,
      hasImage: !!imageUrlMatch,
      hasTitle: !!titleMatch,
    });

    if (!videoUrlMatch) {
      console.error('❌ [INSTAGRAM] No og:video meta tag found!');
      console.log('💡 [INSTAGRAM] Trying alternative methods...');

      // Try to find video in JSON data
      const jsonMatch = html.match(/<script type="application\/ld\+json">(.+?)<\/script>/);
      if (jsonMatch) {
        console.log('📦 [INSTAGRAM] Found JSON-LD data');
        try {
          const jsonData = JSON.parse(jsonMatch[1]);
          console.log('📊 [INSTAGRAM] JSON data:', jsonData);
        } catch (e) {
          console.error('❌ [INSTAGRAM] Failed to parse JSON:', e);
        }
      }

      throw new Error('Could not extract video URL. This might be a photo post or the post is private.');
    }

    const videoUrl = videoUrlMatch[1];
    const thumbnail = imageUrlMatch ? imageUrlMatch[1] : '';
    const title = titleMatch ? titleMatch[1] : 'Instagram Video';

    console.log('✅ [INSTAGRAM] Video extracted!');
    console.log('🔗 [INSTAGRAM] Video URL:', videoUrl.substring(0, 100) + '...');
    console.log('📝 [INSTAGRAM] Title:', title);

    const data: InstagramVideoData = {
      title: title,
      thumbnail: thumbnail,
      video: videoUrl,
    };

    return {
      success: true,
      platform: 'instagram' as const,
      data,
    };
  } catch (error: any) {
    console.error('❌ [INSTAGRAM] Error:', error.message);
    console.error('❌ [INSTAGRAM] Full error:', error);
    return {
      success: false,
      error: error.message || 'Failed to fetch Instagram video. The post might be private or not a video.',
    };
  }
}
