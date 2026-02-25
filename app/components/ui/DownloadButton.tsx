interface DownloadButtonProps {
  href: string;
  filename: string;
  label: string;
  icon?: string;
  color?: 'green' | 'blue' | 'purple' | 'pink';
}

export default function DownloadButton({
  href,
  filename,
  label,
  icon = '📹',
  color = 'green',
}: DownloadButtonProps) {
  const colorClasses = {
    green: 'bg-green-500 hover:bg-green-600',
    blue: 'bg-blue-500 hover:bg-blue-600',
    purple: 'bg-purple-500 hover:bg-purple-600',
    pink: 'bg-pink-500 hover:bg-pink-600',
  };

  return (
    <a
      href={href}
      download={filename}
      className={`block ${colorClasses[color]} text-white px-4 py-3 rounded-lg text-center font-medium transition`}
    >
      {icon} {label}
    </a>
  );
}
