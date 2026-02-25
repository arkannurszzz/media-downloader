import { useState } from 'react';
import DownloadButton from '../ui/DownloadButton';

interface FacebookVideo {
  sd: string;
  hd?: string;
}

interface FacebookDownloadsProps {
  title: string;
  video: FacebookVideo;
}

export default function FacebookDownloads({ title, video }: FacebookDownloadsProps) {
  const [audioUrl, setAudioUrl] = useState<string | null>(null);
  const [loadingAudio, setLoadingAudio] = useState(false);

  const extractAudio = async () => {
    setLoadingAudio(true);
    try {
      const videoUrl = video.hd || video.sd;
      const response = await fetch('/api/audio', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ url: videoUrl }),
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

      {/* HD Quality */}
      {video.hd && (
        <DownloadButton
          href={`/api/proxy?url=${encodeURIComponent(video.hd)}&filename=${encodeURIComponent(
            title + '_HD.mp4'
          )}`}
          filename={`${title}_HD.mp4`}
          label="Download HD Quality"
          icon="📹"
          color="blue"
        />
      )}

      {/* SD Quality */}
      <DownloadButton
        href={`/api/proxy?url=${encodeURIComponent(video.sd)}&filename=${encodeURIComponent(
          title + '_SD.mp4'
        )}`}
        filename={`${title}_SD.mp4`}
        label="Download SD Quality"
        icon="📹"
        color="blue"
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
