import { NextRequest, NextResponse } from 'next/server';
import YTDlpWrap from 'yt-dlp-wrap';
import path from 'path';
import fs from 'fs';
import { randomBytes } from 'crypto';
import { exec } from 'child_process';
import { promisify } from 'util';

const execPromise = promisify(exec);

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
  console.log('🗜️ [COMPRESS] Compression request received');

  let tempInput: string | null = null;
  let tempOutput: string | null = null;

  try {
    const body = await request.json();
    const { url, quality, filename, compressionLevel = 'medium' } = body;

    console.log('📋 [COMPRESS] Params:', {
      url: url?.substring(0, 100) + '...',
      quality,
      filename,
      compressionLevel
    });

    if (!url) {
      return NextResponse.json(
        { success: false, error: 'URL is required' },
        { status: 400 }
      );
    }

    const ytDlpPath = path.join(process.cwd(), 'yt-dlp.exe');
    const ytDlpWrap = new YTDlpWrap(ytDlpPath);

    // Create temp directory
    const tempDir = path.join(process.cwd(), 'temp');
    if (!fs.existsSync(tempDir)) {
      fs.mkdirSync(tempDir, { recursive: true });
    }

    const randomId = randomBytes(8).toString('hex');
    const sanitized = sanitizeFilename(filename || 'video');
    tempInput = path.join(tempDir, `${randomId}_input.mp4`);
    tempOutput = path.join(tempDir, `${randomId}_${sanitized}_compressed.mp4`);

    console.log('⏳ [COMPRESS] Downloading original video...');

    // Download video first
    const formatSelector = quality
      ? `bestvideo[height<=${quality.replace('p', '')}]+bestaudio/best[height<=${quality.replace('p', '')}]`
      : 'bestvideo+bestaudio/best';

    await ytDlpWrap.execPromise([
      url,
      '-f', formatSelector,
      '--merge-output-format', 'mp4',
      '-o', tempInput,
      '--no-playlist',
      '--no-warnings',
    ]);

    console.log('✅ [COMPRESS] Original video downloaded');

    // Get original file size
    const originalStats = fs.statSync(tempInput);
    const originalSizeMB = (originalStats.size / (1024 * 1024)).toFixed(2);
    console.log('📊 [COMPRESS] Original size:', originalSizeMB, 'MB');

    // Compression settings based on level
    let crf = '28'; // Default medium
    let preset = 'medium';

    switch (compressionLevel) {
      case 'low': // Less compression, better quality
        crf = '23';
        preset = 'slow';
        break;
      case 'medium': // Balanced
        crf = '28';
        preset = 'medium';
        break;
      case 'high': // More compression, smaller file
        crf = '32';
        preset = 'fast';
        break;
    }

    console.log('🗜️ [COMPRESS] Compressing video with CRF:', crf);

    // Compress using ffmpeg
    const ffmpegPath = 'ffmpeg'; // Assumes ffmpeg is in PATH
    const compressCommand = `"${ffmpegPath}" -i "${tempInput}" -c:v libx264 -crf ${crf} -preset ${preset} -c:a aac -b:a 128k "${tempOutput}" -y`;

    await execPromise(compressCommand);

    console.log('✅ [COMPRESS] Video compressed successfully');

    // Check if compressed file exists
    if (!fs.existsSync(tempOutput)) {
      throw new Error('Failed to create compressed video file');
    }

    const compressedStats = fs.statSync(tempOutput);
    const compressedSizeMB = (compressedStats.size / (1024 * 1024)).toFixed(2);
    const reduction = ((1 - compressedStats.size / originalStats.size) * 100).toFixed(1);

    console.log('📊 [COMPRESS] Compressed size:', compressedSizeMB, 'MB');
    console.log('📊 [COMPRESS] Size reduction:', reduction, '%');

    // Read compressed file and stream to client
    const fileBuffer = fs.readFileSync(tempOutput);

    // Clean up temp files
    fs.unlinkSync(tempInput);
    fs.unlinkSync(tempOutput);
    tempInput = null;
    tempOutput = null;

    console.log('✅ [COMPRESS] Streaming compressed video to client');

    return new NextResponse(fileBuffer, {
      headers: {
        'Content-Type': 'video/mp4',
        'Content-Disposition': `attachment; filename="${sanitized}_compressed.mp4"`,
        'Content-Length': compressedStats.size.toString(),
        'X-Original-Size': originalStats.size.toString(),
        'X-Compressed-Size': compressedStats.size.toString(),
        'X-Reduction-Percent': reduction,
        'Cache-Control': 'no-cache',
      },
    });
  } catch (error: any) {
    console.error('❌ [COMPRESS] Error:', error.message);
    console.error('❌ [COMPRESS] Full error:', error);

    // Clean up temp files if exists
    if (tempInput && fs.existsSync(tempInput)) {
      try {
        fs.unlinkSync(tempInput);
      } catch (cleanupError) {
        console.error('❌ [COMPRESS] Cleanup error:', cleanupError);
      }
    }
    if (tempOutput && fs.existsSync(tempOutput)) {
      try {
        fs.unlinkSync(tempOutput);
      } catch (cleanupError) {
        console.error('❌ [COMPRESS] Cleanup error:', cleanupError);
      }
    }

    return NextResponse.json(
      { success: false, error: 'Failed to compress video: ' + error.message },
      { status: 500 }
    );
  }
}
