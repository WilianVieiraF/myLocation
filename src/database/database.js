import * as SQLite from 'expo-sqlite';

let db = null;

export async function getDatabase() {
  if (!db) {
    db = await SQLite.openDatabaseAsync('myLocation.db');
    await initDatabase(db);
  }
  return db;
}

async function initDatabase(database) {
  await database.execAsync(`
    CREATE TABLE IF NOT EXISTS locations (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      latitude REAL NOT NULL,
      longitude REAL NOT NULL,
      address TEXT,
      created_at TEXT NOT NULL
    );
  `);
}

export async function insertLocation({ latitude, longitude, address }) {
  const database = await getDatabase();
  const created_at = new Date().toISOString();
  const result = await database.runAsync(
    'INSERT INTO locations (latitude, longitude, address, created_at) VALUES (?, ?, ?, ?)',
    [latitude, longitude, address || null, created_at]
  );
  return result.lastInsertRowId;
}

export async function getAllLocations() {
  const database = await getDatabase();
  const rows = await database.getAllAsync(
    'SELECT * FROM locations ORDER BY created_at DESC'
  );
  return rows;
}

export async function deleteLocation(id) {
  const database = await getDatabase();
  await database.runAsync('DELETE FROM locations WHERE id = ?', [id]);
}

export async function clearAllLocations() {
  const database = await getDatabase();
  await database.runAsync('DELETE FROM locations');
}
