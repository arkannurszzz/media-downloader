'use client';

import { useState, useEffect } from 'react';
import { useLanguage } from '@/app/i18n/LanguageContext';
import { getDownloadHistory, clearHistory, removeFromHistory, DownloadHistoryItem } from '@/app/utils/downloadHistory';

interface DownloadHistoryProps {
  onDownloadAgain: (url: string) => void;
}

export default function DownloadHistory({ onDownloadAgain }: DownloadHistoryProps) {
  const { t } = useLanguage();
  const [history, setHistory] = useState<DownloadHistoryItem[]>([]);
  const [isOpen, setIsOpen] = useState(false);

  useEffect(() => {
    loadHistory();
  }, []);

  const loadHistory = () => {
    const h = getDownloadHistory();
    setHistory(h);
  };

  const handleClearHistory = () => {
    if (confirm(t('language') === 'id' ? 'Hapus semua riwayat download?' : 'Clear all download history?')) {
      clearHistory();
      setHistory([]);
    }
  };

  const handleRemoveItem = (id: string) => {
    removeFromHistory(id);
    loadHistory();
  };

  const formatDate = (timestamp: number) => {
    const date = new Date(timestamp);
    const now = new Date();
    const diffMs = now.getTime() - date.getTime();
    const diffMins = Math.floor(diffMs / 60000);
    const diffHours = Math.floor(diffMs / 3600000);
    const diffDays = Math.floor(diffMs / 86400000);

    if (diffMins < 1) return t('language') === 'id' ? 'Baru saja' : 'Just now';
    if (diffMins < 60) return `${diffMins} ${t('language') === 'id' ? 'menit lalu' : 'min ago'}`;
    if (diffHours < 24) return `${diffHours} ${t('language') === 'id' ? 'jam lalu' : 'hours ago'}`;
    if (diffDays < 7) return `${diffDays} ${t('language') === 'id' ? 'hari lalu' : 'days ago'}`;

    return date.toLocaleDateString();
  };

  const getPlatformEmoji = (platform: string) => {
    switch (platform.toLowerCase()) {
      case 'youtube': return '▶️';
      case 'tiktok': return '🎵';
      case 'instagram': return '📷';
      case 'facebook': return '👍';
      case 'twitter': return '🐦';
      default: return '📹';
    }
  };

  return (
    <div className="mb-6">
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="w-full bg-white rounded-lg shadow-md p-4 flex items-center justify-between hover:shadow-lg transition"
      >
        <div className="flex items-center gap-2">
          <span className="text-xl">📜</span>
          <span className="font-semibold text-gray-800">{t('history')}</span>
          {history.length > 0 && (
            <span className="bg-blue-500 text-white text-xs px-2 py-1 rounded-full">
              {history.length}
            </span>
          )}
        </div>
        <svg
          className={`w-5 h-5 text-gray-600 transition-transform ${isOpen ? 'rotate-180' : ''}`}
          fill="none"
          stroke="currentColor"
          viewBox="0 0 24 24"
        >
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
        </svg>
      </button>

      {isOpen && (
        <div className="bg-white rounded-lg shadow-md mt-2 p-4 max-h-96 overflow-y-auto">
          {history.length === 0 ? (
            <p className="text-gray-500 text-center py-8">{t('noHistory')}</p>
          ) : (
            <>
              <div className="flex justify-between items-center mb-4">
                <span className="text-sm text-gray-600">
                  {history.length} {t('language') === 'id' ? 'item' : 'items'}
                </span>
                <button
                  onClick={handleClearHistory}
                  className="text-sm text-red-600 hover:text-red-700 font-medium"
                >
                  {t('clearHistory')}
                </button>
              </div>

              <div className="space-y-2">
                {history.map((item) => (
                  <div
                    key={item.id}
                    className="border border-gray-200 rounded-lg p-3 hover:bg-gray-50 transition"
                  >
                    <div className="flex items-start gap-3">
                      {/* Thumbnail */}
                      {item.thumbnail ? (
                        <img
                          src={item.thumbnail}
                          alt={item.title}
                          className="w-20 h-14 object-cover rounded flex-shrink-0"
                        />
                      ) : (
                        <div className="w-20 h-14 bg-gray-200 rounded flex items-center justify-center flex-shrink-0">
                          <span className="text-2xl">{getPlatformEmoji(item.platform)}</span>
                        </div>
                      )}

                      {/* Info */}
                      <div className="flex-1 min-w-0">
                        <h4 className="text-sm font-medium text-gray-800 truncate mb-1">
                          {item.title}
                        </h4>
                        <div className="flex items-center gap-2 text-xs text-gray-500 mb-2">
                          <span className="capitalize">{item.platform}</span>
                          <span>•</span>
                          <span>{formatDate(item.timestamp)}</span>
                        </div>
                        <div className="flex gap-2">
                          <button
                            onClick={() => {
                              onDownloadAgain(item.url);
                              setIsOpen(false);
                            }}
                            className="text-xs bg-blue-500 hover:bg-blue-600 text-white px-3 py-1 rounded font-medium transition"
                          >
                            {t('downloadAgain')}
                          </button>
                          <button
                            onClick={() => handleRemoveItem(item.id)}
                            className="text-xs bg-gray-200 hover:bg-gray-300 text-gray-700 px-3 py-1 rounded font-medium transition"
                          >
                            ✕
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </>
          )}
        </div>
      )}
    </div>
  );
}
