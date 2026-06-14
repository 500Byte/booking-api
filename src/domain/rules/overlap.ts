import { getDb } from '@/lib/db';

/**
 * Verifica si el profesional tiene una reserva activa que se solape
 * con el rango [startsAt, endsAt).
 *
 * Solapamiento: existing.starts_at < new.ends_at AND existing.ends_at > new.starts_at
 */
export function hasOverlap(
  professionalId: string,
  startsAt: string,
  endsAt: string,
): boolean {
  const db = getDb();
  const row = db
    .prepare(
      `SELECT COUNT(*) as count FROM bookings
       WHERE professional_id = ?
         AND status = 'active'
         AND starts_at < ?
         AND ends_at > ?`,
    )
    .get(professionalId, endsAt, startsAt) as { count: number };

  return row.count > 0;
}
