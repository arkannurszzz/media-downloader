import { NextRequest, NextResponse } from 'next/server';
import YTDlpWrap from 'yt-dlp-wrap';
import path from 'path';
import fs from 'fs';
import { randomBytes } from 'crypto';

// Function to sanitize filename
function sanitizeFilename(filename: string): string {
  return filename
    .replace(/[\u{1F600}-\u{1F64F}]/gu, '')
    .replace(/[\u{1F300}-\u{1F5FF}]/gu, '')
    .replace(/[\u{1F680}-\u{1F6FF}]/gu, '')
    .replace(/[\u{1F1E0}-\u{1F1FF}]/gu, '')
    .replace(/[\u{2600}-\u{26FF}]/gu, '')
    .replace(/[\u{2700}-\u{27BF}]/gu, '')
    .replace(/[\u{FE00}-\u{FE0F}]/gu, '')
    .replace(/[\u{1F900}-\u{1F9FF}]/gu, '')
    .replace(/[\u{1FA00}-\u{1FA6F}]/gu, '')
    .replace(/[\u{1FA70}-\u{1FAFF}]/gu, '')
    .replace(/[^\x00-\x7F]/g, '')
    .replace(/[<>:"/\\|?*]/g, '')
    .replace(/\s+/g, '_')
    .replace(/_+/g, '_')
    .trim();
}

export async function POST(request: NextRequest) {
  console.log('🔀 [MERGE] Merge request received');

  let tempFile: string | null = null;

  try {
    const body = await request.json();
    const { url, quality, filename } = body;

    console.log('📋 [MERGE] Params:', { url: url?.substring(0, 100) + '...', quality, filename });

    if (!url) {
      return NextResponse.json(
        { success: false, error: 'URL is required' },
        { status: 400 }
      );
    }

    const ytDlpPath = path.join(process.cwd(), 'yt-dlp.exe');
    const ytDlpWrap = new YTDlpWrap(ytDlpPath);

    // Generate temporary filename
    const tempDir = path.join(process.cwd(), 'temp');
    if (!fs.existsSync(tempDir)) {
      fs.mkdirSync(tempDir, { recursive: true });
    }

    const randomId = randomBytes(8).toString('hex');
    const sanitized = sanitizeFilename(filename || 'video');
    tempFile = path.join(tempDir, `${randomId}_${sanitized}.mp4`);

    console.log('⏳ [MERGE] Downloading and merging video...');
    console.log('📁 [MERGE] Temp file:', tempFile);

    // Download with yt-dlp and merge best video+audio
    // Format selection: best video + best audio, merge with ffmpeg
    const formatSelector = quality
      ? `bestvideo[height<=${quality.replace('p', '')}]+bestaudio/best[height<=${quality.replace('p', '')}]`
      : 'bestvideo+bestaudio/best';

    await ytDlpWrap.execPromise([
      url,
      '-f', formatSelector,
      '--merge-output-format', 'mp4',
      '-o', tempFile,
      '--no-playlist',
      '--no-warnings',
    ]);

    console.log('✅ [MERGE] Video merged successfully');

    // Check if file exists
    if (!fs.existsSync(tempFile)) {
      throw new Error('Failed to create merged video file');
    }

    const stats = fs.statSync(tempFile);
    console.log('📊 [MERGE] File size:', (stats.size / (1024 * 1024)).toFixed(2), 'MB');

    // Read file and stream to client
    const fileBuffer = fs.readFileSync(tempFile);

    // Clean up temp file after reading
    fs.unlinkSync(tempFile);
    tempFile = null;

    console.log('✅ [MERGE] Streaming merged video to client');

    return new NextResponse(fileBuffer, {
      headers: {
        'Content-Type': 'video/mp4',
        'Content-Disposition': `attachment; filename="${sanitized}.mp4"`,
        'Content-Length': stats.size.toString(),
        'Cache-Control': 'no-cache',
      },
    });
  } catch (error: any) {
    console.error('❌ [MERGE] Error:', error.message);
    console.error('❌ [MERGE] Full error:', error);

    // Clean up temp file if exists
    if (tempFile && fs.existsSync(tempFile)) {
      try {
        fs.unlinkSync(tempFile);
      } catch (cleanupError) {
        console.error('❌ [MERGE] Cleanup error:', cleanupError);
      }
    }

    return NextResponse.json(
      { success: false, error: 'Failed to merge video: ' + error.message },
      { status: 500 }
    );
  }
}
