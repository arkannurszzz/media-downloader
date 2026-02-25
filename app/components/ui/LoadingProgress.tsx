'use client';

import { useLanguage } from '@/app/i18n/LanguageContext';

interface LoadingProgressProps {
  platform?: string;
}

export default function LoadingProgress({ platform }: LoadingProgressProps) {
  const { language } = useLanguage();

  const steps = [
    language === 'id' ? '🔍 Menganalisis URL...' : '🔍 Analyzing URL...',
    language === 'id' ? '📡 Menghubungi server...' : '📡 Connecting to server...',
    language === 'id' ? '🎬 Mengambil info video...' : '🎬 Fetching video info...',
    language === 'id' ? '📦 Memproses format...' : '📦 Processing formats...',
  ];

  return (
    <div className="bg-white rounded-xl shadow-lg p-6 mb-6">
      <div className="flex flex-col items-center space-y-4">
        {/* Spinner */}
        <div className="relative">
          <svg className="animate-spin h-16 w-16 text-blue-600" viewBox="0 0 24 24">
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
        </div>

        {/* Loading text */}
        <div className="text-center">
          <h3 className="text-lg font-semibold text-gray-800 mb-2">
            {language === 'id' ? 'Memproses...' : 'Processing...'}
          </h3>
          {platform && (
            <p className="text-sm text-gray-600">
              {language === 'id' ? 'Platform' : 'Platform'}: <span className="font-medium capitalize">{platform}</span>
            </p>
          )}
        </div>

        {/* Animated steps */}
        <div className="w-full space-y-2">
          {steps.map((step, idx) => (
            <div
              key={idx}
              className="flex items-center gap-2 text-sm text-gray-600 animate-pulse"
              style={{ animationDelay: `${idx * 200}ms` }}
            >
              <div className="w-2 h-2 bg-blue-500 rounded-full animate-ping" />
              <span>{step}</span>
            </div>
          ))}
        </div>

        {/* Progress bar */}
        <div className="w-full bg-gray-200 rounded-full h-2 overflow-hidden">
          <div className="h-full bg-blue-600 rounded-full animate-progress"></div>
        </div>
      </div>
    </div>
  );
}
