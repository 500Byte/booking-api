import { calculateRefund } from '@/domain/rules/refund';
import { Booking, User, Service } from '@/domain/types';

describe('Reglas de Reembolso (refund.ts)', () => {
  const mockBooking: Booking = {
    id: 'book-123',
    user_id: 'user-123',
    service_id: 'svc-123',
    professional_id: 'prof-123',
    starts_at: '2026-03-16T14:00:00Z', // 9:00 AM Bogotá
    ends_at: '2026-03-16T15:00:00Z',
    status: 'active',
    price_paid: 100000,
    refund_amount: null,
    created_at: '2026-03-15T10:00:00Z',
    cancelled_at: null,
  };

  const standardUser: User = {
    id: 'user-123',
    name: 'Carlos Standard',
    email: 'carlos@example.com',
    plan: 'standard',
    created_at: '2026-01-01T00:00:00Z',
  };

  const premiumUser: User = {
    id: 'user-456',
    name: 'Ana Premium',
    email: 'ana@example.com',
    plan: 'premium',
    created_at: '2026-01-01T00:00:00Z',
  };

  const refundableService: Service = {
    id: 'svc-123',
    name: 'Servicio Reembolsable',
    duration_minutes: 60,
    price: 100000,
    non_refundable: false,
  };

  const nonRefundableService: Service = {
    id: 'svc-456',
    name: 'Servicio No Reembolsable',
    duration_minutes: 60,
    price: 100000,
    non_refundable: true,
  };

  // Caso 6: Standard, cancela a 3h -> 0%
  test('Caso 6: Standard, cancela a 3h antes de la cita -> 0% reembolso', () => {
    const now = new Date('2026-03-16T11:00:00Z'); // 3 horas antes de las 14:00
    const result = calculateRefund(mockBooking, standardUser, refundableService, now);
    expect(result.percentage).toBe(0);
    expect(result.amount).toBe(0);
  });

  // Caso 7: Standard, cancela a 12h -> 50%
  test('Caso 7: Standard, cancela a 12h antes de la cita -> 50% reembolso', () => {
    const now = new Date('2026-03-16T02:00:00Z'); // 12 horas antes de las 14:00
    const result = calculateRefund(mockBooking, standardUser, refundableService, now);
    expect(result.percentage).toBe(50);
    expect(result.amount).toBe(50000);
  });

  // Caso 8: Premium, cancela a 3h -> 50%
  test('Caso 8: Premium, cancela a 3h antes de la cita -> 50% reembolso (excepción premium)', () => {
    const now = new Date('2026-03-16T11:00:00Z'); // 3 horas antes de las 14:00
    const result = calculateRefund(mockBooking, premiumUser, refundableService, now);
    expect(result.percentage).toBe(50);
    expect(result.amount).toBe(50000);
  });

  // Caso 9: Non-refundable, cancela a 48h -> 0%
  test('Caso 9: Non-refundable, cancela a 48h antes de la cita -> 0% reembolso (excepción servicio)', () => {
    const now = new Date('2026-03-14T14:00:00Z'); // 48 horas antes de las 14:00
    const result = calculateRefund(mockBooking, standardUser, nonRefundableService, now);
    expect(result.percentage).toBe(0);
    expect(result.amount).toBe(0);
  });

  test('Standard, cancela a 25h antes de la cita -> 100% reembolso', () => {
    const now = new Date('2026-03-15T13:00:00Z'); // 25 horas antes de las 14:00
    const result = calculateRefund(mockBooking, standardUser, refundableService, now);
    expect(result.percentage).toBe(100);
    expect(result.amount).toBe(100000);
  });

  test('Premium, cancela a 5h antes de la cita -> 100% reembolso', () => {
    const now = new Date('2026-03-16T09:00:00Z'); // 5 horas antes de las 14:00
    const result = calculateRefund(mockBooking, premiumUser, refundableService, now);
    expect(result.percentage).toBe(100);
    expect(result.amount).toBe(100000);
  });
});
