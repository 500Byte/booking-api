import { differenceInHours } from 'date-fns';
import { RefundResult, User, Service, Booking } from '@/domain/types';

/**
 * Calcula el reembolso según:
 * - Si el servicio es non_refundable → 0%
 * - Si el plan es premium → umbrales más generosos
 * - Si el plan es standard → umbrales más estrictos
 *
 * El monto se calcula sobre price_paid (precio histórico).
 */
export function calculateRefund(
  booking: Booking,
  user: User,
  service: Service,
  now: Date,
): RefundResult {
  // Servicio no reembolsable
  if (service.non_refundable) {
    return { percentage: 0, amount: 0 };
  }

  const startsAt = new Date(booking.starts_at);
  const hoursRemaining = differenceInHours(startsAt, now);

  let percentage: number;

  if (user.plan === 'premium') {
    if (hoursRemaining > 4) {
      percentage = 100;
    } else if (hoursRemaining >= 1) {
      percentage = 50;
    } else {
      percentage = 0;
    }
  } else {
    // standard
    if (hoursRemaining > 24) {
      percentage = 100;
    } else if (hoursRemaining >= 4) {
      percentage = 50;
    } else {
      percentage = 0;
    }
  }

  const amount = booking.price_paid * (percentage / 100);
  return { percentage, amount };
}
