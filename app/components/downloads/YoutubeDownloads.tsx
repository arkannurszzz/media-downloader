import { useState } from 'react';
import DownloadButton from '../ui/DownloadButton';
import { formatFileSize } from '@/app/utils/formatFileSize';

interface Format {
  quality: string;
  container: string;
  url: string;
  fileSize?: number;
  hasAudio: boolean;
  hasVideo: boolean;
  audioUrl?: string;
  audioFileSize?: number;
}

interface YoutubeDownloadsProps {
  title: string;
  formats: Format[];
  originalUrl?: string;
}

type CompressionLevel = 'none' | 'low' | 'medium' | 'high';

export default function YoutubeDownloads({ title, formats, originalUrl }: YoutubeDownloadsProps) {
  const [mergingQuality, setMergingQuality] = useState<string | null>(null);
  const [compressionLevel, setCompressionLevel] = useState<CompressionLevel>('none');
  const [compressingQuality, setCompressingQuality] = useState<string | null>(null);

  const downloadMerged = async (quality: string) => {
    if (!originalUrl) {
      alert('Original URL not available for merging');
      return;
    }

    setMergingQuality(quality);
    try {
      const response = await fetch('/api/merge', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          url: originalUrl,
          quality: quality,
          filename: `${title}_${quality}_merged`,
        }),
      });

      if (!response.ok) {
        throw new Error('Failed to merge video');
      }

      // Download the merged video
      const blob = await response.blob();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `${title}_${quality}_merged.mp4`;
      document.body.appendChild(a);
      a.click();
      window.URL.revokeObjectURL(url);
      document.body.removeChild(a);
    } catch (error) {
      console.error('Failed to download merged video:', error);
      alert('Failed to merge and download video. Please try again.');
    } finally {
      setMergingQuality(null);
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
      const originalSize = response.headers.get('X-Original-Size');
      const compressedSize = response.headers.get('X-Compressed-Size');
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
    <div className="space-y-3">
      <h3 className="font-semibold text-gray-700 mb-3">📥 Available Qualities:</h3>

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
                name="compression"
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
                name="compression"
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
                name="compression"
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
                name="compression"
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

      {formats.map((format, idx) => (
        <div key={idx} className="space-y-2">
          {/* Combined format (360p and below) - single button */}
          {format.hasAudio && format.hasVideo && (
            <div className="space-y-2">
              <DownloadButton
                href={`/api/proxy?url=${encodeURIComponent(format.url)}&filename=${encodeURIComponent(
                  title + '_' + format.quality + '.' + format.container
                )}`}
                filename={`${title}_${format.quality}.${format.container}`}
                label={`${format.quality} (Video + Audio)${formatFileSize(format.fileSize)}`}
                icon="📹"
                color="green"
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
          )}

          {/* High quality format (720p+) - video only + merge option */}
          {!format.hasAudio && format.hasVideo && format.audioUrl && (
            <div className="border-l-4 border-blue-500 pl-3 space-y-2 bg-blue-50 py-2 rounded">
              <p className="text-sm font-medium text-gray-700">
                {format.quality} Quality:
              </p>
              <div className="space-y-2">
                {/* Video Only Download */}
                <DownloadButton
                  href={`/api/proxy?url=${encodeURIComponent(format.url)}&filename=${encodeURIComponent(
                    title + '_' + format.quality + '_video.' + format.container
                  )}`}
                  filename={`${title}_${format.quality}_video.${format.container}`}
                  label={`${format.quality} (Video Only)${formatFileSize(format.fileSize)}`}
                  icon="🎬"
                  color="blue"
                />

                {/* Merged Download (Video + Audio) */}
                {originalUrl && (
                  <button
                    onClick={() => downloadMerged(format.quality)}
                    disabled={mergingQuality !== null}
                    className="w-full bg-green-500 hover:bg-green-600 text-white px-4 py-3 rounded-lg font-medium transition disabled:bg-gray-300 disabled:cursor-not-allowed"
                  >
                    {mergingQuality === format.quality
                      ? '⏳ Merging Video + Audio...'
                      : `🎥 ${format.quality} (Video + Audio Merged)`}
                  </button>
                )}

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

                {/* Audio Only Download */}
                <DownloadButton
                  href={`/api/proxy?url=${encodeURIComponent(format.audioUrl)}&filename=${encodeURIComponent(
                    title + '_' + format.quality + '_audio.webm'
                  )}`}
                  filename={`${title}_${format.quality}_audio.webm`}
                  label={`Audio Only${formatFileSize(format.audioFileSize)}`}
                  icon="🎵"
                  color="purple"
                />
              </div>
            </div>
          )}
        </div>
      ))}
    </div>
  );
}
