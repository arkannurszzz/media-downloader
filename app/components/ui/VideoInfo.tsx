interface VideoInfoProps {
  title: string;
  thumbnail?: string;
  platform?: string;
  author?: string;
}

export default function VideoInfo({ title, thumbnail, platform, author }: VideoInfoProps) {
  return (
    <div className="mb-6">
      {thumbnail && (
        <img
          src={thumbnail}
          alt="Thumbnail"
          className="w-full h-64 object-cover rounded-lg mb-4"
        />
      )}
      <h2 className="text-xl font-bold text-gray-800 mb-2">{title}</h2>
      <div className="flex items-center gap-4 text-sm text-gray-600">
        {platform && (
          <span className="bg-blue-100 text-blue-800 px-3 py-1 rounded-full">
            {platform.toUpperCase()}
          </span>
        )}
        {author && <span>👤 {author}</span>}
      </div>
    </div>
  );
}
