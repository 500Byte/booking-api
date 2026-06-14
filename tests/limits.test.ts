import Database from 'better-sqlite3';
import { initDb, closeDb } from '@/lib/db';
import { isUnderActiveLimit } from '@/domain/rules/limits';
import { insertBooking } from '@/repository/booking.repository';
import { insertUser } from '@/repository/user.repository';
import { insertService } from '@/repository/service.repository';
import { insertProfessional } from '@/repository/professional.repository';
import { Booking } from '@/domain/types';

describe('Reglas de Límite de Reservas (limits.ts)', () => {
  let db: Database.Database;

  beforeEach(() => {
    // Inicializar base de datos en memoria para cada test
    db = initDb();

    // Insertar entidades requeridas por FK
    insertUser({
      id: 'user-limit',
      name: 'Carlos Limit',
      email: 'limit@example.com',
      plan: 'standard',
    });

    insertService({
      id: 'svc-limit',
      name: 'Servicio Limit',
      duration_minutes: 60,
      price: 50000,
      non_refundable: 0,
    });

    insertProfessional({
      id: 'prof-limit',
      name: 'Profesional Limit',
    });
  });

  afterEach(() => {
    closeDb();
  });

  // Caso 4: 4ta reserva activa -> rechazada
  test('Caso 4: 4ta reserva activa futura debe ser rechazada', () => {
    const now = new Date('2026-03-15T10:00:00Z');

    // Insertar 3 reservas activas futuras
    const baseBooking: Omit<Booking, 'id' | 'starts_at' | 'ends_at'> = {
      user_id: 'user-limit',
      service_id: 'svc-limit',
      professional_id: 'prof-limit',
      status: 'active',
      price_paid: 50000,
      refund_amount: null,
      created_at: now.toISOString(),
      cancelled_at: null,
    };

    const bookings: Booking[] = [
      {
        ...baseBooking,
        id: 'book-f1',
        starts_at: '2026-03-16T14:00:00Z',
        ends_at: '2026-03-16T15:00:00Z',
      },
      {
        ...baseBooking,
        id: 'book-f2',
        starts_at: '2026-03-17T14:00:00Z',
        ends_at: '2026-03-17T15:00:00Z',
      },
      {
        ...baseBooking,
        id: 'book-f3',
        starts_at: '2026-03-18T14:00:00Z',
        ends_at: '2026-03-18T15:00:00Z',
      },
    ];

    for (const b of bookings) {
      insertBooking(b);
    }

    // Verificar que ya no está bajo el límite (tiene 3 activas futuras)
    const underLimit = isUnderActiveLimit('user-limit', now);
    expect(underLimit).toBe(false);
  });

  test('Reservas pasadas o canceladas no cuentan para el límite de 3', () => {
    const now = new Date('2026-03-15T10:00:00Z');

    const baseBooking: Omit<Booking, 'id' | 'starts_at' | 'ends_at'> = {
      user_id: 'user-limit',
      service_id: 'svc-limit',
      professional_id: 'prof-limit',
      status: 'active',
      price_paid: 50000,
      refund_amount: null,
      created_at: now.toISOString(),
      cancelled_at: null,
    };

    // 1 activa futura, 1 cancelada futura, 1 activa pasada
    const bookings: Booking[] = [
      {
        ...baseBooking,
        id: 'book-f1',
        starts_at: '2026-03-16T14:00:00Z',
        ends_at: '2026-03-16T15:00:00Z',
      },
      {
        ...baseBooking,
        id: 'book-f2',
        starts_at: '2026-03-17T14:00:00Z',
        ends_at: '2026-03-17T15:00:00Z',
        status: 'cancelled',
      },
      {
        ...baseBooking,
        id: 'book-p1',
        starts_at: '2026-03-14T14:00:00Z', // pasada
        ends_at: '2026-03-14T15:00:00Z',
      },
    ];

    for (const b of bookings) {
      insertBooking(b);
    }

    // Solo hay 1 activa futura, por lo que debe estar bajo el límite
    const underLimit = isUnderActiveLimit('user-limit', now);
    expect(underLimit).toBe(true);
  });
});
