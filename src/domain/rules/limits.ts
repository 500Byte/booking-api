import { getDb } from '@/lib/db';

/**
 * Verifica que el usuario tenga menos de 3 reservas activas futuras.
 * El límite se valida contra las existentes ANTES de insertar la nueva.
 */
export function isUnderActiveLimit(userId: string, now: Date): boolean {
  const db = getDb();
  const row = db
    .prepare(
      `SELECT COUNT(*) as count FROM bookings
       WHERE user_id = ?
         AND status = 'active'
         AND starts_at > ?`,
    )
    .get(userId, now.toISOString()) as { count: number };

  return row.count < 3;
}
