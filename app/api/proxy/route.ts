import { NextRequest, NextResponse } from 'next/server';
import axios from 'axios';

// Function to sanitize filename by removing emojis and special characters
function sanitizeFilename(filename: string): string {
  return filename
    // Remove emojis (most common ranges)
    .replace(/[\u{1F600}-\u{1F64F}]/gu, '') // Emoticons
    .replace(/[\u{1F300}-\u{1F5FF}]/gu, '') // Misc Symbols and Pictographs
    .replace(/[\u{1F680}-\u{1F6FF}]/gu, '') // Transport and Map
    .replace(/[\u{1F1E0}-\u{1F1FF}]/gu, '') // Flags
    .replace(/[\u{2600}-\u{26FF}]/gu, '')   // Misc symbols
    .replace(/[\u{2700}-\u{27BF}]/gu, '')   // Dingbats
    .replace(/[\u{FE00}-\u{FE0F}]/gu, '')   // Variation Selectors
    .replace(/[\u{1F900}-\u{1F9FF}]/gu, '') // Supplemental Symbols and Pictographs
    .replace(/[\u{1FA00}-\u{1FA6F}]/gu, '') // Chess Symbols
    .replace(/[\u{1FA70}-\u{1FAFF}]/gu, '') // Symbols and Pictographs Extended-A
    // Remove other problematic characters
    .replace(/[^\x00-\x7F]/g, '')           // Remove non-ASCII
    .replace(/[<>:"/\\|?*]/g, '')           // Remove invalid filename characters
    .replace(/\s+/g, '_')                   // Replace spaces with underscores
    .replace(/_+/g, '_')                    // Remove duplicate underscores
    .trim();
}

export async function GET(request: NextRequest) {
  console.log('🔄 [PROXY] Proxy request received');

  try {
    const { searchParams } = new URL(request.url);
    const url = searchParams.get('url');
    const rawFilename = searchParams.get('filename') || 'download';
    const filename = sanitizeFilename(rawFilename);

    console.log('📋 [PROXY] Params:', { url: url?.substring(0, 100) + '...', rawFilename, sanitizedFilename: filename });

    if (!url) {
      console.error('❌ [PROXY] No URL parameter provided');
      return NextResponse.json(
        { success: false, error: 'URL parameter is required' },
        { status: 400 }
      );
    }

    console.log('⏳ [PROXY] Fetching video from external URL...');

    // Fetch the video from the external URL
    const response = await axios({
      method: 'GET',
      url: url,
      responseType: 'stream',
      headers: {
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36',
        'Referer': 'https://www.tiktok.com/',
      },
      timeout: 30000, // 30 seconds timeout
      maxRedirects: 5,
    });

    console.log('✅ [PROXY] Video fetched successfully');
    console.log('📊 [PROXY] Response headers:', {
      contentType: response.headers['content-type'],
      contentLength: response.headers['content-length'],
      status: response.status,
    });

    // Determine content type
    const contentType = response.headers['content-type'] || 'video/mp4';

    // Create a ReadableStream from axios response
    const stream = response.data;

    console.log('🎬 [PROXY] Streaming video to client...');

    // Return the stream with proper headers for download
    return new NextResponse(stream, {
      headers: {
        'Content-Type': contentType,
        'Content-Disposition': `attachment; filename="${filename}"`,
        'Cache-Control': 'no-cache',
      },
    });
  } catch (error: any) {
    console.error('❌ [PROXY] Error:', error.message);
    console.error('❌ [PROXY] Full error:', error);

    if (error.response) {
      console.error('📊 [PROXY] Response status:', error.response.status);
      console.error('📊 [PROXY] Response data:', error.response.data);
    }

    return NextResponse.json(
      { success: false, error: 'Failed to download video: ' + error.message },
      { status: 500 }
    );
  }
}
