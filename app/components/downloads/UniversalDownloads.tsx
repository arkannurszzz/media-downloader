import DownloadButton from '../ui/DownloadButton';

interface UniversalDownloadsProps {
  title: string;
  url: string;
  audioUrl?: string;
}

export default function UniversalDownloads({ title, url, audioUrl }: UniversalDownloadsProps) {
  return (
    <div className="space-y-2">
      <h3 className="font-semibold text-gray-700 mb-3">📥 Download Video:</h3>

      {/* Video */}
      <DownloadButton
        href={`/api/proxy?url=${encodeURIComponent(url)}&filename=${encodeURIComponent(
          title + '.mp4'
        )}`}
        filename={`${title}.mp4`}
        label="Download Video"
        icon="📹"
        color="blue"
      />

      {/* Audio (if available) */}
      {audioUrl && (
        <DownloadButton
          href={`/api/proxy?url=${encodeURIComponent(audioUrl)}&filename=${encodeURIComponent(
            title + '.mp3'
          )}`}
          filename={`${title}.mp3`}
          label="Download Audio Only"
          icon="🎵"
          color="green"
        />
      )}
    </div>
  );
}
