import { useState } from 'react';
import DownloadButton from '../ui/DownloadButton';
import { formatFileSize } from '@/app/utils/formatFileSize';

interface Format {
  quality: string;
  url: string;
  fileSize?: number;
}

interface InstagramDownloadsNewProps {
  title: string;
  formats: Format[];
  duration?: number;
  uploader?: string;
  originalUrl?: string; // Original Instagram URL for audio extraction
}

type CompressionLevel = 'none' | 'low' | 'medium' | 'high';

// Helper function to format duration
function formatDuration(seconds?: number): string {
  if (!seconds) return '';
  const mins = Math.floor(seconds / 60);
  const secs = Math.floor(seconds % 60);
  return `${mins}:${secs.toString().padStart(2, '0')}`;
}

export default function InstagramDownloadsNew({ title, formats, duration, uploader, originalUrl }: InstagramDownloadsNewProps) {
  const [audioUrl, setAudioUrl] = useState<string | null>(null);
  const [loadingAudio, setLoadingAudio] = useState(false);
  const [compressionLevel, setCompressionLevel] = useState<CompressionLevel>('none');
  const [compressingQuality, setCompressingQuality] = useState<string | null>(null);

  const extractAudio = async () => {
    setLoadingAudio(true);
    try {
      // Use original Instagram URL for audio extraction, not direct video URL
      const urlForAudio = originalUrl || formats[0].url;
      const response = await fetch('/api/audio', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ url: urlForAudio }),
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

  const downloadCompressed = async (quality: string, level: CompressionLevel) => {
    if (!originalUrl || level === 'none') {
      return;
    }

    setCompressingQuality(quality);
    try {
      const response = await fetch('/api/compress', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          url: originalUrl,
          quality: quality,
          filename: `${title}_${quality}`,
          compressionLevel: level,
        }),
      });

      if (!response.ok) {
        throw new Error('Failed to compress video');
      }

      // Get size reduction info from headers
      const reduction = response.headers.get('X-Reduction-Percent');

      // Download the compressed video
      const blob = await response.blob();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `${title}_${quality}_compressed.mp4`;
      document.body.appendChild(a);
      a.click();
      window.URL.revokeObjectURL(url);
      document.body.removeChild(a);

      // Show success message with size info
      if (reduction) {
        alert(`Video compressed successfully! Size reduced by ${reduction}%`);
      }
    } catch (error) {
      console.error('Failed to compress video:', error);
      alert('Failed to compress and download video. Please try again.');
    } finally {
      setCompressingQuality(null);
    }
  };

  return (
    <div className="space-y-2">
      {/* Video Info */}
      {(duration || uploader) && (
        <div className="bg-gray-50 p-3 rounded-lg mb-3">
          <div className="flex items-center gap-4 text-sm text-gray-600">
            {uploader && <span>👤 {uploader}</span>}
            {duration && <span>⏱️ {formatDuration(duration)}</span>}
          </div>
        </div>
      )}

      <h3 className="font-semibold text-gray-700 mb-3">📥 Download Options:</h3>

      {/* Compression Options */}
      {originalUrl && (
        <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4 mb-4">
          <h4 className="font-semibold text-gray-700 mb-2">🗜️ Compression Options:</h4>
          <p className="text-sm text-gray-600 mb-3">
            Compress video to reduce file size (great for sharing!)
          </p>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
            <label className="flex items-center space-x-2 cursor-pointer">
              <input
                type="radio"
                name="compression-ig"
                value="none"
                checked={compressionLevel === 'none'}
                onChange={(e) => setCompressionLevel(e.target.value as CompressionLevel)}
                className="w-4 h-4"
              />
              <span className="text-sm">None</span>
            </label>
            <label className="flex items-center space-x-2 cursor-pointer">
              <input
                type="radio"
                name="compression-ig"
                value="low"
                checked={compressionLevel === 'low'}
                onChange={(e) => setCompressionLevel(e.target.value as CompressionLevel)}
                className="w-4 h-4"
              />
              <span className="text-sm">Low (Best Quality)</span>
            </label>
            <label className="flex items-center space-x-2 cursor-pointer">
              <input
                type="radio"
                name="compression-ig"
                value="medium"
                checked={compressionLevel === 'medium'}
                onChange={(e) => setCompressionLevel(e.target.value as CompressionLevel)}
                className="w-4 h-4"
              />
              <span className="text-sm">Medium (Balanced)</span>
            </label>
            <label className="flex items-center space-x-2 cursor-pointer">
              <input
                type="radio"
                name="compression-ig"
                value="high"
                checked={compressionLevel === 'high'}
                onChange={(e) => setCompressionLevel(e.target.value as CompressionLevel)}
                className="w-4 h-4"
              />
              <span className="text-sm">High (Smaller Size)</span>
            </label>
          </div>
          {compressionLevel !== 'none' && (
            <p className="text-xs text-gray-500 mt-2">
              ℹ️ {compressionLevel === 'low' && 'CRF 23 - Excellent quality, ~30% smaller'}
              {compressionLevel === 'medium' && 'CRF 28 - Good quality, ~50% smaller'}
              {compressionLevel === 'high' && 'CRF 32 - Decent quality, ~65% smaller'}
            </p>
          )}
        </div>
      )}

      {/* Video Qualities */}
      {formats.map((format, idx) => (
        <div key={idx} className="space-y-2">
          <DownloadButton
            href={`/api/proxy?url=${encodeURIComponent(format.url)}&filename=${encodeURIComponent(
              title + '_' + format.quality + '.mp4'
            )}`}
            filename={`${title}_${format.quality}.mp4`}
            label={`Download ${format.quality}${formatFileSize(format.fileSize)}`}
            icon="📹"
            color="pink"
          />

          {/* Compressed Download */}
          {compressionLevel !== 'none' && originalUrl && (
            <button
              onClick={() => downloadCompressed(format.quality, compressionLevel)}
              disabled={compressingQuality !== null}
              className="w-full bg-yellow-500 hover:bg-yellow-600 text-white px-4 py-3 rounded-lg font-medium transition disabled:bg-gray-300 disabled:cursor-not-allowed"
            >
              {compressingQuality === format.quality
                ? '⏳ Compressing...'
                : `🗜️ ${format.quality} (Compressed - ${compressionLevel})`}
            </button>
          )}
        </div>
      ))}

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
