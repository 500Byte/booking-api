import { getDb } from '@/lib/db';
import { Professional } from '@/domain/types';

export function findProfessionalById(id: string): Professional | undefined {
  const db = getDb();
  const row = db
    .prepare('SELECT * FROM professionals WHERE id = ?')
    .get(id) as Professional | undefined;
  return row;
}

export function insertProfessional(professional: {
  id: string;
  name: string;
}): void {
  const db = getDb();
  db.prepare('INSERT OR IGNORE INTO professionals (id, name) VALUES (?, ?)').run(
    professional.id,
    professional.name,
  );
}
