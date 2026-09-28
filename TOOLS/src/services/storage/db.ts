import * as SQLite from 'expo-sqlite';

export const db = SQLite.openDatabaseSync('utilityapp.db');

export interface QrHistoryItem {
  id: number;
  type: 'scanned' | 'generated';
  content: string;
  timestamp: string;
}

try {
  db.execSync(
    `CREATE TABLE IF NOT EXISTS qr_history (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      type TEXT,
      content TEXT,
      timestamp TEXT
    );`
  );
} catch (e) {
  console.error('DB Init error:', e);
}

export const addQrHistory = (type: 'scanned' | 'generated', content: string) => {
  db.runSync(
    'INSERT INTO qr_history (type, content, timestamp) VALUES (?, ?, ?)',
    type,
    content,
    new Date().toISOString()
  );
};

export const getQrHistory = (): QrHistoryItem[] => {
  return db.getAllSync<QrHistoryItem>('SELECT * FROM qr_history ORDER BY id DESC');
};

export const deleteQrHistory = (id: number) => {
  db.runSync('DELETE FROM qr_history WHERE id = ?', id);
};

export const clearQrHistory = () => {
  db.runSync('DELETE FROM qr_history');
};
