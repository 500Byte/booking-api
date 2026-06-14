import Database from 'better-sqlite3';
import { initDb, closeDb } from '@/lib/db';
import { hasOverlap } from '@/domain/rules/overlap';
import { insertBooking } from '@/repository/booking.repository';
import { insertUser } from '@/repository/user.repository';
import { insertService } from '@/repository/service.repository';
import { insertProfessional } from '@/repository/professional.repository';
import { Booking } from '@/domain/types';

describe('Reglas de Solapamiento (overlap.ts)', () => {
  let db: Database.Database;

  beforeEach(() => {
    db = initDb();

    insertUser({
      id: 'user-overlap',
      name: 'Carlos Overlap',
      email: 'overlap@example.com',
      plan: 'standard',
    });

    insertService({
      id: 'svc-overlap',
      name: 'Servicio Overlap',
      duration_minutes: 60,
      price: 50000,
      non_refundable: 0,
    });

    insertProfessional({
      id: 'prof-overlap',
      name: 'Profesional Overlap',
    });

    // Insertar reserva base activa: 14:00 a 15:00 UTC
    const booking: Booking = {
      id: 'book-base',
      user_id: 'user-overlap',
      service_id: 'svc-overlap',
      professional_id: 'prof-overlap',
      starts_at: '2026-03-16T14:00:00.000Z',
      ends_at: '2026-03-16T15:00:00.000Z',
      status: 'active',
      price_paid: 50000,
      refund_amount: null,
      created_at: '2026-03-15T10:00:00.000Z',
      cancelled_at: null,
    };
    insertBooking(booking);
  });

  afterEach(() => {
    closeDb();
  });

  // Caso 5: Profesional ocupado -> rechazada
  test('Caso 5: Profesional ocupado (solapamiento exacto) debe ser rechazada', () => {
    const overlap = hasOverlap(
      'prof-overlap',
      '2026-03-16T14:00:00.000Z',
      '2026-03-16T15:00:00.000Z',
    );
    expect(overlap).toBe(true);
  });

  test('Solapamiento parcial al inicio debe ser detectado', () => {
    const overlap = hasOverlap(
      'prof-overlap',
      '2026-03-16T13:30:00.000Z',
      '2026-03-16T14:30:00.000Z',
    );
    expect(overlap).toBe(true);
  });

  test('Solapamiento parcial al final debe ser detectado', () => {
    const overlap = hasOverlap(
      'prof-overlap',
      '2026-03-16T14:30:00.000Z',
      '2026-03-16T15:30:00.000Z',
    );
    expect(overlap).toBe(true);
  });

  test('Rango completamente contenido debe ser detectado', () => {
    const overlap = hasOverlap(
      'prof-overlap',
      '2026-03-16T14:15:00.000Z',
      '2026-03-16T14:45:00.000Z',
    );
    expect(overlap).toBe(true);
  });

  test('Rango adyacente (justo después) no debe solaparse', () => {
    const overlap = hasOverlap(
      'prof-overlap',
      '2026-03-16T15:00:00.000Z',
      '2026-03-16T16:00:00.000Z',
    );
    expect(overlap).toBe(false);
  });

  test('Rango adyacente (justo antes) no debe solaparse', () => {
    const overlap = hasOverlap(
      'prof-overlap',
      '2026-03-16T13:00:00.000Z',
      '2026-03-16T14:00:00.000Z',
    );
    expect(overlap).toBe(false);
  });
});
