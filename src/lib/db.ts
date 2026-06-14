import Database from 'better-sqlite3';
import path from 'path';
import fs from 'fs';

let _db: Database.Database | null = null;

/**
 * Devuelve la instancia singleton de la base de datos.
 * En tests se puede inyectar una DB en memoria con initDb().
 */
export function getDb(): Database.Database {
  if (!_db) {
    const dbPath = path.resolve(process.cwd(), 'booking.db');
    _db = new Database(dbPath);
    _db.pragma('journal_mode = WAL');
    _db.pragma('foreign_keys = ON');
    applySchema(_db);
  }
  return _db;
}

/**
 * Inicializa la DB con una instancia custom (para tests con :memory:).
 */
export function initDb(db?: Database.Database): Database.Database {
  if (db) {
    _db = db;
  } else {
    _db = new Database(':memory:');
  }
  _db.pragma('foreign_keys = ON');
  applySchema(_db);
  return _db;
}

/**
 * Cierra la conexión actual.
 */
export function closeDb(): void {
  if (_db) {
    _db.close();
    _db = null;
  }
}

/**
 * Aplica el schema SQL a la DB.
 */
function applySchema(db: Database.Database): void {
  const schemaPath = path.resolve(__dirname, 'schema.sql');
  const schema = fs.readFileSync(schemaPath, 'utf-8');
  db.exec(schema);
}
