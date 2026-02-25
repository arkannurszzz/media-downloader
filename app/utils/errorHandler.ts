import { TranslationKey } from '../i18n/translations';

export function getErrorMessage(error: string): { key: TranslationKey; fallback: string } {
  const lowerError = error.toLowerCase();

  // Network errors
  if (lowerError.includes('network') || lowerError.includes('failed to fetch') || lowerError.includes('connection')) {
    return { key: 'errorNetworkError', fallback: error };
  }

  // Invalid URL
  if (lowerError.includes('invalid') && lowerError.includes('url')) {
    return { key: 'errorInvalidUrl', fallback: error };
  }

  // Video unavailable
  if (
    lowerError.includes('unavailable') ||
    lowerError.includes('private') ||
    lowerError.includes('age-restricted') ||
    lowerError.includes('deleted') ||
    lowerError.includes('not found') ||
    lowerError.includes('no video') ||
    lowerError.includes('no downloadable')
  ) {
    return { key: 'errorVideoUnavailable', fallback: error };
  }

  // Merging failed
  if (lowerError.includes('merge') || lowerError.includes('merging')) {
    return { key: 'errorMergeingFailed', fallback: error };
  }

  // Generic error
  return { key: 'errorGeneric', fallback: error };
}
