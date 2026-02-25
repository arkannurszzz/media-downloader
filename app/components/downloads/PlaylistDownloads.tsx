import { useState } from 'react';

interface PlaylistVideo {
  id: string;
  title: string;
  url: string;
  duration?: number;
  thumbnail?: string;
}

interface PlaylistDownloadsProps {
  videos: PlaylistVideo[];
  playlistTitle: string;
}

// Helper function to format duration
function formatDuration(seconds?: number): string {
  if (!seconds) return '';
  const mins = Math.floor(seconds / 60);
  const secs = Math.floor(seconds % 60);
  return `${mins}:${secs.toString().padStart(2, '0')}`;
}

export default function PlaylistDownloads({ videos, playlistTitle }: PlaylistDownloadsProps) {
  const [selectedVideos, setSelectedVideos] = useState<Set<string>>(new Set(videos.map(v => v.id)));
  const [downloading, setDownloading] = useState(false);
  const [progress, setProgress] = useState({ current: 0, total: 0 });

  const toggleVideo = (videoId: string) => {
    const newSelected = new Set(selectedVideos);
    if (newSelected.has(videoId)) {
      newSelected.delete(videoId);
    } else {
      newSelected.add(videoId);
    }
    setSelectedVideos(newSelected);
  };

  const toggleAll = () => {
    if (selectedVideos.size === videos.length) {
      setSelectedVideos(new Set());
    } else {
      setSelectedVideos(new Set(videos.map(v => v.id)));
    }
  };

  const downloadSelected = async () => {
    const videosToDownload = videos.filter(v => selectedVideos.has(v.id));
    if (videosToDownload.length === 0) {
      alert('Please select at least one video to download');
      return;
    }

    setDownloading(true);
    setProgress({ current: 0, total: videosToDownload.length });

    for (let i = 0; i < videosToDownload.length; i++) {
      const video = videosToDownload[i];
      setProgress({ current: i + 1, total: videosToDownload.length });

      try {
        // Fetch video info to get download URL
        const response = await fetch('/api/download', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ url: video.url }),
        });

        const data = await response.json();
        if (data.success && data.data?.formats && data.data.formats.length > 0) {
          // Get best format
          const bestFormat = data.data.formats[0];

          // Download using proxy
          const downloadUrl = `/api/proxy?url=${encodeURIComponent(bestFormat.url)}&filename=${encodeURIComponent(
            video.title + '.mp4'
          )}`;

          // Create download link
          const a = document.createElement('a');
          a.href = downloadUrl;
          a.download = `${video.title}.mp4`;
          document.body.appendChild(a);
          a.click();
          document.body.removeChild(a);

          // Small delay between downloads to avoid overwhelming the browser
          await new Promise(resolve => setTimeout(resolve, 1000));
        }
      } catch (error) {
        console.error(`Failed to download video ${video.title}:`, error);
      }
    }

    setDownloading(false);
    setProgress({ current: 0, total: 0 });
    alert(`Successfully initiated download for ${videosToDownload.length} videos!`);
  };

  return (
    <div className="space-y-4">
      <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
        <h3 className="font-semibold text-gray-800 mb-2">
          📃 YouTube Playlist Detected
        </h3>
        <p className="text-sm text-gray-600 mb-3">
          {playlistTitle} - {videos.length} videos
        </p>

        <div className="flex gap-2">
          <button
            onClick={toggleAll}
            className="px-4 py-2 bg-gray-500 hover:bg-gray-600 text-white rounded-lg font-medium transition"
          >
            {selectedVideos.size === videos.length ? 'Deselect All' : 'Select All'}
          </button>
          <button
            onClick={downloadSelected}
            disabled={downloading || selectedVideos.size === 0}
            className="flex-1 px-4 py-2 bg-green-500 hover:bg-green-600 text-white rounded-lg font-medium transition disabled:bg-gray-300 disabled:cursor-not-allowed"
          >
            {downloading
              ? `⏳ Downloading ${progress.current}/${progress.total}...`
              : `📥 Download Selected (${selectedVideos.size})`}
          </button>
        </div>
      </div>

      <div className="space-y-2 max-h-96 overflow-y-auto">
        {videos.map((video, idx) => (
          <div
            key={video.id}
            className="flex items-center gap-3 p-3 bg-white border border-gray-200 rounded-lg hover:bg-gray-50 transition"
          >
            <input
              type="checkbox"
              checked={selectedVideos.has(video.id)}
              onChange={() => toggleVideo(video.id)}
              className="w-5 h-5 cursor-pointer"
            />

            {video.thumbnail && (
              <img
                src={video.thumbnail}
                alt={video.title}
                className="w-20 h-12 object-cover rounded"
              />
            )}

            <div className="flex-1 min-w-0">
              <p className="text-sm font-medium text-gray-800 truncate">
                {idx + 1}. {video.title}
              </p>
              {video.duration && (
                <p className="text-xs text-gray-500">
                  ⏱️ {formatDuration(video.duration)}
                </p>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
