import AsyncStorage from '@react-native-async-storage/async-storage';

export interface QrHistoryItem {
  id: number;
  type: 'scanned' | 'generated';
  content: string;
  timestamp: string;
}

const QR_STORAGE_KEY = '@qr_history_items';

// In-memory cache for synchronous access
let memoryCache: QrHistoryItem[] = [];

// Initialize memory cache from AsyncStorage
AsyncStorage.getItem(QR_STORAGE_KEY).then(raw => {
  if (raw) {
    try {
      memoryCache = JSON.parse(raw);
    } catch {}
  }
});

const persistCache = async () => {
  try {
    await AsyncStorage.setItem(QR_STORAGE_KEY, JSON.stringify(memoryCache));
  } catch (e) {
    console.error('Failed to persist QR history:', e);
  }
};

export const addQrHistory = (type: 'scanned' | 'generated', content: string) => {
  const newItem: QrHistoryItem = {
    id: Date.now(),
    type,
    content,
    timestamp: new Date().toISOString(),
  };
  memoryCache = [newItem, ...memoryCache];
  persistCache();
};

export const getQrHistory = (): QrHistoryItem[] => {
  return [...memoryCache];
};

export const loadQrHistoryAsync = async (): Promise<QrHistoryItem[]> => {
  try {
    const raw = await AsyncStorage.getItem(QR_STORAGE_KEY);
    if (raw) {
      memoryCache = JSON.parse(raw);
    }
  } catch {}
  return [...memoryCache];
};

export const deleteQrHistory = (id: number) => {
  memoryCache = memoryCache.filter(item => item.id !== id);
  persistCache();
};

export const clearQrHistory = () => {
  memoryCache = [];
  persistCache();
};
