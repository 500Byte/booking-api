import { isWithinOperatingHours, hasMinimumAdvance } from '@/domain/rules/availability';

describe('Reglas de Disponibilidad (availability.ts)', () => {
  // Caso 1: Reserva en domingo -> rechazada
  test('Caso 1: Reserva en domingo debe ser rechazada', () => {
    // 2026-03-15 es Domingo
    const sundayDate = new Date('2026-03-15T10:00:00Z'); // 5:00 AM Bogotá
    const sundayDateBogota = new Date('2026-03-15T14:00:00Z'); // 9:00 AM Bogotá (14:00 UTC)
    const check = isWithinOperatingHours(sundayDateBogota);
    expect(check.valid).toBe(false);
    expect(check.reason).toContain('domingo');
  });

  // Caso 2: Reserva en festivo -> rechazada
  test('Caso 2: Reserva en festivo (Año Nuevo 2026-01-01) debe ser rechazada', () => {
    // 2026-01-01 es Jueves (Año Nuevo)
    const holidayDate = new Date('2026-01-01T14:00:00Z'); // 9:00 AM Bogotá
    const check = isWithinOperatingHours(holidayDate);
    expect(check.valid).toBe(false);
    expect(check.reason).toContain('festivo');
  });

  // Caso 3: Reserva con 1h de anticipación -> rechazada
  test('Caso 3: Reserva con menos de 2h de anticipación (1h) debe ser rechazada', () => {
    const now = new Date('2026-03-15T10:00:00Z');
    const startsAt = new Date('2026-03-15T11:00:00Z'); // 1 hora después
    const check = hasMinimumAdvance(startsAt, now);
    expect(check.valid).toBe(false);
    expect(check.reason).toContain('anticipación');
  });

  test('Reserva válida dentro de horario operativo y con anticipación suficiente', () => {
    // 2026-03-16 es Lunes (No festivo)
    const startsAt = new Date('2026-03-16T14:00:00Z'); // 9:00 AM Bogotá
    const now = new Date('2026-03-16T10:00:00Z'); // 4 horas de anticipación

    const opCheck = isWithinOperatingHours(startsAt);
    const advCheck = hasMinimumAdvance(startsAt, now);

    expect(opCheck.valid).toBe(true);
    expect(advCheck.valid).toBe(true);
  });
});
