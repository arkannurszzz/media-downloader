import { NextRequest, NextResponse } from 'next/server';
import { detectPlatform, validateUrl } from '@/lib/services/detector';
import { downloadWithYtDlp } from '@/lib/services/ytdlp';
import { downloadWithUniversal } from '@/lib/services/universal';
import { downloadWithTikWM } from '@/lib/services/tikwm';
// Keep old services as fallback
import { getYoutubeVideo } from '@/lib/services/youtube';
import { getTikTokVideo } from '@/lib/services/tiktok';
import { getInstagramVideo } from '@/lib/services/instagram';
import { getFacebookVideo } from '@/lib/services/facebook';
import { getTwitterVideo } from '@/lib/services/twitter';

export async function POST(request: NextRequest) {
  console.log('\n🚀 [API] ========== NEW REQUEST ==========');

  try {
    const body = await request.json();
    const { url } = body;

    console.log('📥 [API] Request URL:', url);

    // Validasi input
    if (!url) {
      console.error('❌ [API] No URL provided');
      return NextResponse.json(
        { success: false, error: 'URL is required' },
        { status: 400 }
      );
    }

    // Validasi format URL
    if (!validateUrl(url)) {
      console.error('❌ [API] Invalid URL format');
      return NextResponse.json(
        { success: false, error: 'Invalid URL format' },
        { status: 400 }
      );
    }

    // Detect platform
    const platform = detectPlatform(url);
    console.log('🔍 [API] Platform detected:', platform || 'UNKNOWN');

    let result: any;

    // For TikTok, use TikWM API first (specialized for TikTok)
    if (platform === 'tiktok') {
      console.log('🎵 [API] Using TikWM API for TikTok');
      result = await downloadWithTikWM(url);

      // If TikWM fails, try yt-dlp
      if (!result.success) {
        console.log('⚠️ [API] TikWM failed, trying yt-dlp...');
        result = await downloadWithYtDlp(url);
      }

      // If both fail, try old TikTok service
      if (!result.success) {
        console.log('⚠️ [API] yt-dlp failed, trying old TikTok service...');
        result = await getTikTokVideo(url);
      }
    } else {
      // For other platforms, use yt-dlp first
      console.log('🔽 [API] Using yt-dlp (universal downloader)');
      result = await downloadWithYtDlp(url);

      // If yt-dlp fails, try Universal Downloader API
      if (!result.success) {
        console.log('⚠️ [API] yt-dlp failed, trying Universal Downloader API...');
        result = await downloadWithUniversal(url);
      }

      // If both fail, try platform-specific fallback
      if (!result.success && platform) {
        console.log('⚠️ [API] All APIs failed, trying platform-specific service...');

        switch (platform) {
          case 'youtube':
            result = await getYoutubeVideo(url);
            break;

          case 'instagram':
            result = await getInstagramVideo(url);
            break;

          case 'facebook':
            result = await getFacebookVideo(url);
            break;

          case 'twitter':
            result = await getTwitterVideo(url);
            break;

          default:
            // Keep error if no fallback available
            break;
        }
      }
    }

    // Return result
    if (result.success) {
      console.log('✅ [API] Request successful!');
      console.log('🎉 [API] ========== REQUEST COMPLETE ==========\n');
      return NextResponse.json(result);
    } else {
      console.error('❌ [API] Request failed:', result.error);
      console.log('🔚 [API] ========== REQUEST COMPLETE ==========\n');
      return NextResponse.json(result, { status: 400 });
    }
  } catch (error: any) {
    console.error('❌ [API] Unexpected error:', error.message);
    console.error('❌ [API] Full error:', error);
    console.log('🔚 [API] ========== REQUEST COMPLETE ==========\n');
    return NextResponse.json(
      { success: false, error: error.message || 'Internal server error' },
      { status: 500 }
    );
  }
}
