import { getDb } from '@/lib/db';
import { Service } from '@/domain/types';

interface ServiceRow {
  id: string;
  name: string;
  duration_minutes: number;
  price: number;
  non_refundable: number; // 0 | 1 in SQLite
}

function mapRow(row: ServiceRow): Service {
  return {
    id: row.id,
    name: row.name,
    duration_minutes: row.duration_minutes,
    price: row.price,
    non_refundable: row.non_refundable === 1,
  };
}

export function findServiceById(id: string): Service | undefined {
  const db = getDb();
  const row = db.prepare('SELECT * FROM services WHERE id = ?').get(id) as ServiceRow | undefined;
  return row ? mapRow(row) : undefined;
}

export function insertService(service: {
  id: string;
  name: string;
  duration_minutes: number;
  price: number;
  non_refundable: number;
}): void {
  const db = getDb();
  db.prepare(
    'INSERT OR IGNORE INTO services (id, name, duration_minutes, price, non_refundable) VALUES (?, ?, ?, ?, ?)',
  ).run(service.id, service.name, service.duration_minutes, service.price, service.non_refundable);
}
