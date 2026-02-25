import { NextRequest, NextResponse } from 'next/server';
import YTDlpWrap from 'yt-dlp-wrap';
import path from 'path';

export async function POST(request: NextRequest) {
  console.log('📃 [PLAYLIST] Playlist request received');

  try {
    const body = await request.json();
    const { url } = body;

    console.log('📋 [PLAYLIST] URL:', url);

    if (!url) {
      return NextResponse.json(
        { success: false, error: 'URL is required' },
        { status: 400 }
      );
    }

    // Check if URL contains playlist indicator
    if (!url.includes('list=') && !url.includes('/playlist?')) {
      return NextResponse.json(
        { success: false, error: 'This is not a playlist URL' },
        { status: 400 }
      );
    }

    const ytDlpPath = path.join(process.cwd(), 'yt-dlp.exe');
    const ytDlpWrap = new YTDlpWrap(ytDlpPath);

    console.log('⏳ [PLAYLIST] Fetching playlist info...');

    // Get playlist info
    const playlistInfo: any = await ytDlpWrap.execPromise([
      url,
      '--flat-playlist',
      '--dump-json',
      '--no-warnings',
    ]);

    // Parse the output - each line is a JSON object for a video
    const lines = playlistInfo.split('\n').filter((line: string) => line.trim());
    const videos = lines.map((line: string) => {
      try {
        const video = JSON.parse(line);
        return {
          id: video.id,
          title: video.title,
          url: video.url || `https://www.youtube.com/watch?v=${video.id}`,
          duration: video.duration,
          thumbnail: video.thumbnail || video.thumbnails?.[0]?.url,
        };
      } catch (e) {
        console.error('Failed to parse video:', e);
        return null;
      }
    }).filter((v: any) => v !== null);

    console.log(`✅ [PLAYLIST] Found ${videos.length} videos`);

    return NextResponse.json({
      success: true,
      data: {
        title: videos[0]?.title ? 'YouTube Playlist' : 'Unknown Playlist',
        videoCount: videos.length,
        videos,
      },
    });
  } catch (error: any) {
    console.error('❌ [PLAYLIST] Error:', error.message);
    console.error('❌ [PLAYLIST] Full error:', error);

    return NextResponse.json(
      { success: false, error: 'Failed to fetch playlist: ' + error.message },
      { status: 500 }
    );
  }
}
