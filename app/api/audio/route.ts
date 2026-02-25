import { NextRequest, NextResponse } from 'next/server';
import { extractAudio } from '@/lib/services/audio';

export async function POST(request: NextRequest) {
  console.log('\n🎵 [AUDIO API] ========== NEW AUDIO EXTRACTION REQUEST ==========');

  try {
    const body = await request.json();
    const { url } = body;

    console.log('📥 [AUDIO API] Request URL:', url);

    if (!url) {
      console.error('❌ [AUDIO API] No URL provided');
      return NextResponse.json(
        { success: false, error: 'URL is required' },
        { status: 400 }
      );
    }

    const result = await extractAudio(url);

    if (result.success) {
      console.log('✅ [AUDIO API] Audio extraction successful!');
      console.log('🎉 [AUDIO API] ========== REQUEST COMPLETE ==========\n');
      return NextResponse.json(result);
    } else {
      console.error('❌ [AUDIO API] Audio extraction failed:', result.error);
      console.log('🔚 [AUDIO API] ========== REQUEST COMPLETE ==========\n');
      return NextResponse.json(result, { status: 400 });
    }
  } catch (error: any) {
    console.error('❌ [AUDIO API] Unexpected error:', error.message);
    console.error('❌ [AUDIO API] Full error:', error);
    console.log('🔚 [AUDIO API] ========== REQUEST COMPLETE ==========\n');
    return NextResponse.json(
      { success: false, error: error.message || 'Internal server error' },
      { status: 500 }
    );
  }
}
