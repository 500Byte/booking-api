import { v4 as uuidv4 } from 'uuid';
import { addMinutes } from 'date-fns';
import {
  Booking,
  CreateBookingInput,
  BookingError,
  RefundResult,
  BookingFilters,
} from '@/domain/types';
import { isWithinOperatingHours, hasMinimumAdvance } from '@/domain/rules/availability';
import { hasOverlap } from '@/domain/rules/overlap';
import { isUnderActiveLimit } from '@/domain/rules/limits';
import { calculateRefund } from '@/domain/rules/refund';
import { findUserById } from '@/repository/user.repository';
import { findServiceById } from '@/repository/service.repository';
import { findProfessionalById } from '@/repository/professional.repository';
import {
  insertBooking,
  findBookingById,
  updateBookingCancellation,
  findBookings,
  findBookingsByUser,
} from '@/repository/booking.repository';

/**
 * Crea una reserva siguiendo el flujo completo de validaciones.
 * now es inyectable para testabilidad.
 */
export function createBooking(
  input: CreateBookingInput,
  now: Date = new Date(),
): Booking {
  // 1. Verificar existencia de entidades
  const user = findUserById(input.user_id);
  if (!user) {
    throw new BookingError('Usuario no encontrado', 404);
  }

  const service = findServiceById(input.service_id);
  if (!service) {
    throw new BookingError('Servicio no encontrado', 404);
  }

  const professional = findProfessionalById(input.professional_id);
  if (!professional) {
    throw new BookingError('Profesional no encontrado', 404);
  }

  // 2. Parsear y validar starts_at
  const startsAt = new Date(input.starts_at);
  if (isNaN(startsAt.getTime())) {
    throw new BookingError('Formato de fecha inválido para starts_at', 400);
  }

  // 3. Horario operativo + festivos
  const operatingCheck = isWithinOperatingHours(startsAt);
  if (!operatingCheck.valid) {
    throw new BookingError(operatingCheck.reason!, 400);
  }

  // 4. Anticipación mínima 2h
  const advanceCheck = hasMinimumAdvance(startsAt, now);
  if (!advanceCheck.valid) {
    throw new BookingError(advanceCheck.reason!, 400);
  }

  // 5. Límite de 3 reservas activas futuras
  if (!isUnderActiveLimit(input.user_id, now)) {
    throw new BookingError('El usuario ya tiene 3 reservas activas', 400);
  }

  // 6. Calcular ends_at
  const endsAt = addMinutes(startsAt, service.duration_minutes);
  const startsAtISO = startsAt.toISOString();
  const endsAtISO = endsAt.toISOString();

  // 7. Solapamiento del profesional
  if (hasOverlap(input.professional_id, startsAtISO, endsAtISO)) {
    throw new BookingError('El profesional no está disponible en ese horario', 400);
  }

  // 8. Crear y persistir la reserva
  const booking: Booking = {
    id: uuidv4(),
    user_id: input.user_id,
    service_id: input.service_id,
    professional_id: input.professional_id,
    starts_at: startsAtISO,
    ends_at: endsAtISO,
    status: 'active',
    price_paid: service.price,
    refund_amount: null,
    created_at: now.toISOString(),
    cancelled_at: null,
  };

  insertBooking(booking);
  return booking;
}

/**
 * Cancela una reserva y calcula reembolso.
 * now es inyectable para testabilidad.
 */
export function cancelBooking(
  bookingId: string,
  now: Date = new Date(),
): { booking: Booking; refund: RefundResult } {
  const booking = findBookingById(bookingId);
  if (!booking) {
    throw new BookingError('Reserva no encontrada', 404);
  }

  if (booking.status === 'cancelled') {
    throw new BookingError('La reserva ya está cancelada', 409);
  }

  const user = findUserById(booking.user_id);
  if (!user) {
    throw new BookingError('Usuario de la reserva no encontrado', 404);
  }

  const service = findServiceById(booking.service_id);
  if (!service) {
    throw new BookingError('Servicio de la reserva no encontrado', 404);
  }

  const refund = calculateRefund(booking, user, service, now);
  const cancelledAt = now.toISOString();

  updateBookingCancellation(bookingId, refund.amount, cancelledAt);

  const updatedBooking: Booking = {
    ...booking,
    status: 'cancelled',
    refund_amount: refund.amount,
    cancelled_at: cancelledAt,
  };

  return { booking: updatedBooking, refund };
}

/**
 * Lista reservas con filtros opcionales.
 */
export function listBookings(filters: BookingFilters): {
  data: Booking[];
  total: number;
} {
  const data = findBookings(filters);
  return { data, total: data.length };
}

/**
 * Lista reservas de un usuario en rango de fechas.
 */
export function listUserBookings(
  userId: string,
  from: string,
  to: string,
): { data: Booking[]; total: number } {
  const user = findUserById(userId);
  if (!user) {
    throw new BookingError('Usuario no encontrado', 404);
  }

  const data = findBookingsByUser(userId, from, to);
  return { data, total: data.length };
}
