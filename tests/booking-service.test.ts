import Database from 'better-sqlite3';
import { initDb, closeDb } from '@/lib/db';
import { createBooking, cancelBooking } from '@/domain/booking-service';
import { insertUser } from '@/repository/user.repository';
import { insertService } from '@/repository/service.repository';
import { insertProfessional } from '@/repository/professional.repository';
import { findBookingById } from '@/repository/booking.repository';

describe('Flujo de Integración (booking-service.ts)', () => {
  let db: Database.Database;

  beforeEach(() => {
    db = initDb();

    // Insertar datos base
    insertUser({
      id: 'user-integration',
      name: 'Carlos Integración',
      email: 'integration@example.com',
      plan: 'premium', // premium para probar reembolso completo con 5h
    });

    insertService({
      id: 'svc-integration',
      name: 'Servicio Integración',
      duration_minutes: 60,
      price: 100000,
      non_refundable: 0,
    });

    insertProfessional({
      id: 'prof-integration',
      name: 'Profesional Integración',
    });
  });

  afterEach(() => {
    closeDb();
  });

  // Caso 10: Flujo completo crear + cancelar exitoso
  test('Caso 10: Flujo completo crear + cancelar exitoso', () => {
    // 2026-03-16 es Lunes (No festivo)
    // Cita a las 14:00 UTC (9:00 AM Bogotá)
    const startsAt = '2026-03-16T14:00:00.000Z';
    const nowCreate = new Date('2026-03-16T08:00:00.000Z'); // 6 horas de anticipación

    // 1. Crear reserva
    const created = createBooking(
      {
        user_id: 'user-integration',
        service_id: 'svc-integration',
        professional_id: 'prof-integration',
        starts_at: startsAt,
      },
      nowCreate,
    );

    expect(created.id).toBeDefined();
    expect(created.status).toBe('active');
    expect(created.price_paid).toBe(100000);
    expect(created.ends_at).toBe('2026-03-16T15:00:00.000Z'); // starts_at + 60 min

    // Verificar persistencia en DB
    const persisted = findBookingById(created.id);
    expect(persisted).toBeDefined();
    expect(persisted?.status).toBe('active');

    // 2. Cancelar reserva
    // Cancelamos a las 09:00 UTC (5 horas antes de las 14:00 UTC)
    // Como es Premium y faltan 5 horas (> 4h), el reembolso debe ser del 100%
    const nowCancel = new Date('2026-03-16T09:00:00.000Z');
    const { booking: cancelled, refund } = cancelBooking(created.id, nowCancel);

    expect(cancelled.status).toBe('cancelled');
    expect(refund.percentage).toBe(100);
    expect(refund.amount).toBe(100000);
    expect(cancelled.refund_amount).toBe(100000);
    expect(cancelled.cancelled_at).toBe(nowCancel.toISOString());

    // Verificar persistencia de la cancelación en DB
    const persistedCancelled = findBookingById(created.id);
    expect(persistedCancelled?.status).toBe('cancelled');
    expect(persistedCancelled?.refund_amount).toBe(100000);
    expect(persistedCancelled?.cancelled_at).toBe(nowCancel.toISOString());
  });
});
