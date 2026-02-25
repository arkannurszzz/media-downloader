import { useState } from 'react';
import DownloadButton from '../ui/DownloadButton';
import { formatFileSize } from '@/app/utils/formatFileSize';

interface InstagramDownloadsProps {
  title: string;
  video: string;
}

export default function InstagramDownloads({ title, video }: InstagramDownloadsProps) {
  const [audioUrl, setAudioUrl] = useState<string | null>(null);
  const [loadingAudio, setLoadingAudio] = useState(false);

  const extractAudio = async () => {
    setLoadingAudio(true);
    try {
      const response = await fetch('/api/audio', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ url: video }),
      });
      const data = await response.json();
      if (data.success && data.data?.url) {
        setAudioUrl(data.data.url);
      }
    } catch (error) {
      console.error('Failed to extract audio:', error);
    } finally {
      setLoadingAudio(false);
    }
  };

  return (
    <div className="space-y-2">
      <h3 className="font-semibold text-gray-700 mb-3">📥 Download Options:</h3>

      {/* Video Download */}
      <DownloadButton
        href={`/api/proxy?url=${encodeURIComponent(video)}&filename=${encodeURIComponent(
          title + '.mp4'
        )}`}
        filename={`${title}.mp4`}
        label="Download Video"
        icon="📹"
        color="pink"
      />

      {/* Audio Extract Button */}
      {!audioUrl && (
        <button
          onClick={extractAudio}
          disabled={loadingAudio}
          className="w-full bg-purple-500 hover:bg-purple-600 text-white px-4 py-3 rounded-lg font-medium transition disabled:bg-gray-300"
        >
          {loadingAudio ? '⏳ Extracting Audio...' : '🎵 Extract Audio Only'}
        </button>
      )}

      {/* Audio Download */}
      {audioUrl && (
        <DownloadButton
          href={`/api/proxy?url=${encodeURIComponent(audioUrl)}&filename=${encodeURIComponent(
            title + '.mp3'
          )}`}
          filename={`${title}.mp3`}
          label="Download Audio Only"
          icon="🎵"
          color="purple"
        />
      )}
    </div>
  );
}
