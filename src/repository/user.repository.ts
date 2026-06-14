import { getDb } from '@/lib/db';
import { User } from '@/domain/types';

export function findUserById(id: string): User | undefined {
  const db = getDb();
  const row = db.prepare('SELECT * FROM users WHERE id = ?').get(id) as User | undefined;
  return row;
}

export function insertUser(user: {
  id: string;
  name: string;
  email: string;
  plan: string;
}): void {
  const db = getDb();
  db.prepare(
    'INSERT OR IGNORE INTO users (id, name, email, plan) VALUES (?, ?, ?, ?)',
  ).run(user.id, user.name, user.email, user.plan);
}
