/**
 * Tipos del dominio de reservas.
 * Framework-agnostic — usables tanto en Next.js como en WordPress.
 */

export interface User {
  id: string;
  name: string;
  email: string;
  plan: 'standard' | 'premium';
  created_at: string;
}

export interface Service {
  id: string;
  name: string;
  duration_minutes: number;
  price: number;
  non_refundable: boolean; // en DB es 0|1, se mapea aquí
}

export interface Professional {
  id: string;
  name: string;
}

export interface Booking {
  id: string;
  user_id: string;
  service_id: string;
  professional_id: string;
  starts_at: string;   // ISO8601 UTC
  ends_at: string;     // ISO8601 UTC
  status: 'active' | 'cancelled';
  price_paid: number;
  refund_amount: number | null;
  created_at: string;
  cancelled_at: string | null;
}

export interface CreateBookingInput {
  user_id: string;
  service_id: string;
  professional_id: string;
  starts_at: string; // puede venir con offset, se normaliza a UTC
}

export interface RefundResult {
  percentage: number;
  amount: number;
}

export interface BookingFilters {
  user_id?: string;
  from?: string;
  to?: string;
  status?: string;
}

export class BookingError extends Error {
  constructor(
    message: string,
    public readonly statusCode: number,
  ) {
    super(message);
    this.name = 'BookingError';
  }
}
