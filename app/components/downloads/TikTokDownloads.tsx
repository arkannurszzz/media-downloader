import DownloadButton from '../ui/DownloadButton';

interface TikTokVideo {
  noWatermark: string;
  watermark: string;
  hdplay?: string;
}

interface TikTokDownloadsProps {
  title: string;
  video: TikTokVideo;
  music?: string;
}

export default function TikTokDownloads({ title, video, music }: TikTokDownloadsProps) {
  return (
    <div className="space-y-2">
      <h3 className="font-semibold text-gray-700 mb-3">📥 Download Video:</h3>

      {/* No Watermark */}
      <DownloadButton
        href={`/api/proxy?url=${encodeURIComponent(video.noWatermark)}&filename=${encodeURIComponent(
          title + '_nowm.mp4'
        )}`}
        filename={`${title}_nowm.mp4`}
        label="Download Video (No Watermark)"
        icon="📹"
        color="green"
      />

      {/* HD Quality (if different from no watermark) */}
      {video.hdplay && video.hdplay !== video.noWatermark && (
        <DownloadButton
          href={`/api/proxy?url=${encodeURIComponent(video.hdplay)}&filename=${encodeURIComponent(
            title + '_HD.mp4'
          )}`}
          filename={`${title}_HD.mp4`}
          label="Download HD Quality"
          icon="📹"
          color="purple"
        />
      )}

      {/* Audio Only */}
      {music && (
        <DownloadButton
          href={`/api/proxy?url=${encodeURIComponent(music)}&filename=${encodeURIComponent(
            title + '.mp3'
          )}`}
          filename={`${title}.mp3`}
          label="Download Audio Only"
          icon="🎵"
          color="blue"
        />
      )}
    </div>
  );
}
