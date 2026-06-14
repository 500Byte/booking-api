import { toZonedTime } from 'date-fns-tz';
import { getDay, getHours, format, differenceInMinutes } from 'date-fns';
import { isColombianHoliday } from '@/lib/holidays';

const BOGOTA_TZ = 'America/Bogota';
const OPEN_HOUR = 7;   // 07:00
const CLOSE_HOUR = 19; // 19:00
const MIN_ADVANCE_MINUTES = 120; // 2 horas

/**
 * Verifica si starts_at cae dentro del horario operativo (Bogotá).
 * - No domingos (day === 0)
 * - No festivos Colombia 2026
 * - Entre 07:00 y 19:00 hora Bogotá
 */
export function isWithinOperatingHours(startsAt: Date): {
  valid: boolean;
  reason?: string;
} {
  const bogotaTime = toZonedTime(startsAt, BOGOTA_TZ);
  const dayOfWeek = getDay(bogotaTime);
  const hour = getHours(bogotaTime);
  const dateStr = format(bogotaTime, 'yyyy-MM-dd');

  if (dayOfWeek === 0) {
    return { valid: false, reason: 'No se aceptan reservas en domingo' };
  }

  if (isColombianHoliday(dateStr)) {
    return { valid: false, reason: `El ${dateStr} es festivo en Colombia` };
  }

  if (hour < OPEN_HOUR || hour >= CLOSE_HOUR) {
    return {
      valid: false,
      reason: `Fuera de horario operativo (${OPEN_HOUR}:00 - ${CLOSE_HOUR}:00 hora Bogotá)`,
    };
  }

  return { valid: true };
}

/**
 * Verifica que haya al menos 2 horas de anticipación entre now y starts_at.
 */
export function hasMinimumAdvance(
  startsAt: Date,
  now: Date,
): { valid: boolean; reason?: string } {
  const diffMinutes = differenceInMinutes(startsAt, now);

  if (diffMinutes < MIN_ADVANCE_MINUTES) {
    return {
      valid: false,
      reason: `Se requieren al menos 2 horas de anticipación (faltan ${diffMinutes} minutos)`,
    };
  }

  return { valid: true };
}
