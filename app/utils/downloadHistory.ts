export interface DownloadHistoryItem {
  id: string;
  url: string;
  title: string;
  platform: string;
  thumbnail?: string;
  timestamp: number;
}

const HISTORY_KEY = 'download_history';
const MAX_HISTORY = 50;

export function getDownloadHistory(): DownloadHistoryItem[] {
  if (typeof window === 'undefined') return [];

  try {
    const history = localStorage.getItem(HISTORY_KEY);
    return history ? JSON.parse(history) : [];
  } catch (error) {
    console.error('Failed to load download history:', error);
    return [];
  }
}

export function addToHistory(item: Omit<DownloadHistoryItem, 'id' | 'timestamp'>): void {
  if (typeof window === 'undefined') return;

  try {
    const history = getDownloadHistory();

    // Check if URL already exists in history
    const existingIndex = history.findIndex(h => h.url === item.url);

    if (existingIndex !== -1) {
      // Remove existing entry
      history.splice(existingIndex, 1);
    }

    // Add new entry at the beginning
    const newItem: DownloadHistoryItem = {
      ...item,
      id: `${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
      timestamp: Date.now(),
    };

    history.unshift(newItem);

    // Keep only the latest MAX_HISTORY items
    const trimmedHistory = history.slice(0, MAX_HISTORY);

    localStorage.setItem(HISTORY_KEY, JSON.stringify(trimmedHistory));
  } catch (error) {
    console.error('Failed to add to download history:', error);
  }
}

export function clearHistory(): void {
  if (typeof window === 'undefined') return;

  try {
    localStorage.removeItem(HISTORY_KEY);
  } catch (error) {
    console.error('Failed to clear download history:', error);
  }
}

export function removeFromHistory(id: string): void {
  if (typeof window === 'undefined') return;

  try {
    const history = getDownloadHistory();
    const filtered = history.filter(item => item.id !== id);
    localStorage.setItem(HISTORY_KEY, JSON.stringify(filtered));
  } catch (error) {
    console.error('Failed to remove from download history:', error);
  }
}
