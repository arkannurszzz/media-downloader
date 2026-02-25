'use client';

import { useState, useEffect } from 'react';
import { useLanguage } from '../i18n/LanguageContext';
import { getErrorMessage } from '../utils/errorHandler';
import { addToHistory } from '../utils/downloadHistory';
import { validateUrl, UrlValidationResult } from '../utils/urlValidator';
import VideoInfo from './ui/VideoInfo';
import LoadingProgress from './ui/LoadingProgress';
import DownloadHistory from './ui/DownloadHistory';
import YoutubeDownloads from './downloads/YoutubeDownloads';
import TikTokDownloads from './downloads/TikTokDownloads';
import InstagramDownloads from './downloads/InstagramDownloads';
import InstagramDownloadsNew from './downloads/InstagramDownloadsNew';
import FacebookDownloads from './downloads/FacebookDownloads';
import FacebookDownloadsNew from './downloads/FacebookDownloadsNew';
import TwitterDownloads from './downloads/TwitterDownloads';
import UniversalDownloads from './downloads/UniversalDownloads';
import PlaylistDownloads from './downloads/PlaylistDownloads';

interface VideoResult {
  success: boolean;
  platform?: string;
  data?: any;
  error?: string;
}

interface PlaylistResult {
  success: boolean;
  data?: {
    title: string;
    videoCount: number;
    videos: Array<{
      id: string;
      title: string;
      url: string;
      duration?: number;
      thumbnail?: string;
    }>;
  };
  error?: string;
}

export default function Downloader() {
  const { t } = useLanguage();
  const [url, setUrl] = useState('');
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<VideoResult | null>(null);
  const [playlistResult, setPlaylistResult] = useState<PlaylistResult | null>(null);
  const [clipboardSupported, setClipboardSupported] = useState(false);
  const [urlValidation, setUrlValidation] = useState<UrlValidationResult | null>(null);
  const [isDragging, setIsDragging] = useState(false);

  // Check clipboard support on mount
  useEffect(() => {
    setClipboardSupported(
      typeof navigator !== 'undefined' &&
      'clipboard' in navigator &&
      'readText' in navigator.clipboard
    );
  }, []);

  // Validate URL whenever it changes
  useEffect(() => {
    if (url.trim()) {
      const validation = validateUrl(url);
      setUrlValidation(validation);
    } else {
      setUrlValidation(null);
    }
  }, [url]);

  const handleDownload = async () => {
    if (!url.trim()) return;

    setLoading(true);
    setResult(null);
    setPlaylistResult(null);

    try {
      // Check if it's a playlist
      if (urlValidation?.isPlaylist) {
        const playlistResponse = await fetch('/api/playlist', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({ url }),
        });

        const playlistData = await playlistResponse.json();
        setPlaylistResult(playlistData);
      } else {
        // Regular video download
        const response = await fetch('/api/download', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({ url }),
        });

        const data = await response.json();
        setResult(data);

        // Add to history if successful
        if (data.success && data.platform && data.data) {
          addToHistory({
            url: url,
            title: data.data.title || 'Untitled',
            platform: data.platform,
            thumbnail: data.data.thumbnail,
          });
        }
      }
    } catch (error) {
      setResult({
        success: false,
        error: 'Failed to connect to server',
      });
    } finally {
      setLoading(false);
    }
  };

  const handleDownloadAgain = (historyUrl: string) => {
    setUrl(historyUrl);
    // Trigger download after a brief delay to allow state to update
    setTimeout(() => {
      handleDownload();
    }, 100);
  };

  const handlePasteFromClipboard = async () => {
    if (!clipboardSupported) return;

    try {
      const text = await navigator.clipboard.readText();
      if (text && text.trim()) {
        setUrl(text.trim());
      }
    } catch (error) {
      console.error('Failed to read clipboard:', error);
      // Silently fail - user might have denied permission
    }
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);

    const text = e.dataTransfer.getData('text');
    if (text && text.trim()) {
      setUrl(text.trim());
    }
  };

  const renderDownloadSection = () => {
    if (!result || !result.success || !result.data) return null;

    const { platform, data } = result;

    // YouTube
    if (platform === 'youtube' && data.formats) {
      return <YoutubeDownloads title={data.title} formats={data.formats} originalUrl={url} />;
    }

    // TikTok
    if (platform === 'tiktok' && data.video) {
      return <TikTokDownloads title={data.title} video={data.video} music={data.music} />;
    }

    // Instagram
    if (platform === 'instagram') {
      // If formats available (from yt-dlp), use new component with quality options
      if (data.formats) {
        return (
          <InstagramDownloadsNew
            title={data.title}
            formats={data.formats}
            duration={data.duration}
            uploader={data.uploader}
            originalUrl={url}
          />
        );
      }
      // Otherwise use old component (single quality from Universal API)
      if (data.video) {
        return <InstagramDownloads title={data.title} video={data.video} />;
      }
    }

    // Facebook
    if (platform === 'facebook') {
      // If formats available (from yt-dlp), use new component with quality options
      if (data.formats) {
        return (
          <FacebookDownloadsNew
            title={data.title}
            formats={data.formats}
            duration={data.duration}
            uploader={data.uploader}
            originalUrl={url}
          />
        );
      }
      // Otherwise use old component (HD/SD from HTML scraping)
      if (data.video) {
        return <FacebookDownloads title={data.title} video={data.video} />;
      }
    }

    // Twitter/X
    if (platform === 'twitter' && data.formats) {
      return (
        <TwitterDownloads
          title={data.title}
          formats={data.formats}
          duration={data.duration}
          uploader={data.uploader}
          originalUrl={url}
        />
      );
    }

    // Universal (fallback for other platforms)
    if (data.url && !data.formats && !data.video) {
      return <UniversalDownloads title={data.title} url={data.url} audioUrl={data.audioUrl} />;
    }

    return null;
  };

  return (
    <div className="min-h-screen bg-linear-to-br from-blue-50 to-indigo-100 py-6 md:py-12 px-3 sm:px-4">
      <div className="max-w-3xl mx-auto">
        {/* Header */}
        <div className="text-center mb-6 md:mb-8">
          <h1 className="text-2xl sm:text-3xl md:text-4xl font-bold text-gray-800 mb-2">
            {t('title')}
          </h1>
          <p className="text-sm sm:text-base text-gray-600 px-2">
            {t('subtitle')}
          </p>
        </div>

        {/* Download History */}
        <DownloadHistory onDownloadAgain={handleDownloadAgain} />

        {/* Input Card */}
        <div className="bg-white rounded-xl shadow-lg p-4 sm:p-6 mb-4 sm:mb-6">
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                {t('inputLabel')}
              </label>
              <div
                className="relative"
                onDragOver={handleDragOver}
                onDragLeave={handleDragLeave}
                onDrop={handleDrop}
              >
                <input
                  type="text"
                  placeholder={t('inputPlaceholder')}
                  value={url}
                  onChange={(e) => setUrl(e.target.value)}
                  onKeyDown={(e) => e.key === 'Enter' && handleDownload()}
                  className={`w-full px-4 py-3 pr-24 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition text-black focus:text-black ${
                    isDragging
                      ? 'border-blue-500 bg-blue-50'
                      : 'border-gray-300 bg-white'
                  }`}
                />
                {clipboardSupported && (
                  <button
                    onClick={handlePasteFromClipboard}
                    type="button"
                    className="absolute right-2 top-1/2 -translate-y-1/2 px-3 py-1.5 bg-gray-100 hover:bg-gray-200 text-gray-700 text-sm font-medium rounded transition flex items-center gap-1"
                  >
                    📋 {t('language') === 'id' ? 'Tempel' : 'Paste'}
                  </button>
                )}
              </div>

              {/* URL Validation Feedback */}
              {url.trim() && urlValidation && (
                <div className={`text-sm mt-2 flex items-center gap-2 ${
                  urlValidation.isValid ? 'text-green-600' : 'text-red-600'
                }`}>
                  {urlValidation.isValid ? (
                    <>
                      <span>✓</span>
                      <span>
                        {urlValidation.platform && urlValidation.platform !== 'unknown' && (
                          <span className="capitalize font-medium">{urlValidation.platform}</span>
                        )}
                        {urlValidation.isPlaylist && ' Playlist'}
                        {' '}{t('language') === 'id' ? 'URL terdeteksi' : 'URL detected'}
                      </span>
                    </>
                  ) : (
                    <>
                      <span>⚠</span>
                      <span>{urlValidation.error}</span>
                    </>
                  )}
                </div>
              )}
            </div>

            <button
              onClick={handleDownload}
              disabled={loading || !url.trim() || (urlValidation !== null && !urlValidation.isValid)}
              className="w-full bg-blue-600 hover:bg-blue-700 text-white font-semibold py-3 rounded-lg disabled:bg-gray-300 disabled:cursor-not-allowed transition flex items-center justify-center gap-2"
            >
              {loading ? (
                <>
                  <svg className="animate-spin h-5 w-5" viewBox="0 0 24 24">
                    <circle
                      className="opacity-25"
                      cx="12"
                      cy="12"
                      r="10"
                      stroke="currentColor"
                      strokeWidth="4"
                      fill="none"
                    />
                    <path
                      className="opacity-75"
                      fill="currentColor"
                      d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                    />
                  </svg>
                  {t('processing')}
                </>
              ) : (
                t('downloadButton')
              )}
            </button>
          </div>

          {/* Supported Platforms */}
          <div className="mt-4 pt-4 border-t border-gray-200">
            <p className="text-xs text-gray-500 text-center">
              ✅ {t('supported')}: YouTube • TikTok • Instagram • Facebook • Twitter/X
            </p>
          </div>
        </div>

        {/* Loading Progress */}
        {loading && <LoadingProgress platform={result?.platform} />}

        {/* Error Message */}
        {result && !result.success && result.error && (
          <div className="bg-red-50 border border-red-200 rounded-lg p-4 mb-6">
            <div className="flex items-start gap-3">
              <span className="text-red-500 text-xl">⚠️</span>
              <div>
                <h3 className="font-semibold text-red-800">{t('error')}</h3>
                <p className="text-red-600 text-sm">
                  {t(getErrorMessage(result.error).key)}
                </p>
                {/* Show original error in small text for debugging */}
                <p className="text-red-500 text-xs mt-1 opacity-70">{result.error}</p>
              </div>
            </div>
          </div>
        )}

        {/* Result Card */}
        {result && result.success && result.data && (
          <div className="bg-white rounded-xl shadow-lg p-6 animate-fade-in">
            {/* Video Info */}
            <VideoInfo
              title={result.data.title}
              thumbnail={result.data.thumbnail}
              platform={result.platform}
              author={result.data.author}
            />

            {/* Download Section */}
            {renderDownloadSection()}
          </div>
        )}

        {/* Playlist Result Card */}
        {playlistResult && playlistResult.success && playlistResult.data && (
          <div className="bg-white rounded-xl shadow-lg p-6 animate-fade-in">
            <PlaylistDownloads
              videos={playlistResult.data.videos}
              playlistTitle={playlistResult.data.title}
            />
          </div>
        )}

        {/* Playlist Error */}
        {playlistResult && !playlistResult.success && playlistResult.error && (
          <div className="bg-red-50 border border-red-200 rounded-lg p-4 mb-6">
            <div className="flex items-start gap-3">
              <span className="text-red-500 text-xl">⚠️</span>
              <div>
                <h3 className="font-semibold text-red-800">{t('error')}</h3>
                <p className="text-red-600 text-sm">{playlistResult.error}</p>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
