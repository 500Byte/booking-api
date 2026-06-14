import { getDb } from '@/lib/db';
import { Booking, BookingFilters } from '@/domain/types';

export function findBookingById(id: string): Booking | undefined {
  const db = getDb();
  return db.prepare('SELECT * FROM bookings WHERE id = ?').get(id) as Booking | undefined;
}

export function insertBooking(booking: Booking): void {
  const db = getDb();
  db.prepare(
    `INSERT INTO bookings (id, user_id, service_id, professional_id, starts_at, ends_at, status, price_paid, refund_amount, created_at, cancelled_at)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
  ).run(
    booking.id,
    booking.user_id,
    booking.service_id,
    booking.professional_id,
    booking.starts_at,
    booking.ends_at,
    booking.status,
    booking.price_paid,
    booking.refund_amount,
    booking.created_at,
    booking.cancelled_at,
  );
}

export function updateBookingCancellation(
  id: string,
  refundAmount: number,
  cancelledAt: string,
): void {
  const db = getDb();
  db.prepare(
    `UPDATE bookings
     SET status = 'cancelled', refund_amount = ?, cancelled_at = ?
     WHERE id = ?`,
  ).run(refundAmount, cancelledAt, id);
}

export function findBookings(filters: BookingFilters): Booking[] {
  const db = getDb();
  const conditions: string[] = [];
  const params: unknown[] = [];

  if (filters.user_id) {
    conditions.push('user_id = ?');
    params.push(filters.user_id);
  }
  if (filters.status) {
    conditions.push('status = ?');
    params.push(filters.status);
  }
  if (filters.from) {
    conditions.push('starts_at >= ?');
    params.push(filters.from);
  }
  if (filters.to) {
    conditions.push('starts_at <= ?');
    params.push(filters.to);
  }

  const where = conditions.length > 0 ? `WHERE ${conditions.join(' AND ')}` : '';
  const sql = `SELECT * FROM bookings ${where} ORDER BY starts_at ASC`;

  return db.prepare(sql).all(...params) as Booking[];
}

export function findBookingsByUser(
  userId: string,
  from: string,
  to: string,
): Booking[] {
  const db = getDb();
  return db
    .prepare(
      `SELECT * FROM bookings
       WHERE user_id = ? AND starts_at >= ? AND starts_at <= ?
       ORDER BY starts_at ASC`,
    )
    .all(userId, from, to) as Booking[];
}

export function countActiveBookings(userId: string, now: string): number {
  const db = getDb();
  const row = db
    .prepare(
      `SELECT COUNT(*) as count FROM bookings
       WHERE user_id = ? AND status = 'active' AND starts_at > ?`,
    )
    .get(userId, now) as { count: number };
  return row.count;
}
