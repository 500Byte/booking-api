import { NextRequest, NextResponse } from 'next/server';
import { createBooking, listBookings } from '@/domain/booking-service';
import { BookingError } from '@/domain/types';

/**
 * POST /api/booking/v1/bookings
 * Crea una nueva reserva.
 */
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();

    const { user_id, service_id, professional_id, starts_at } = body;

    if (!user_id || !service_id || !professional_id || !starts_at) {
      return NextResponse.json(
        { error: 'Campos requeridos: user_id, service_id, professional_id, starts_at' },
        { status: 400 },
      );
    }

    const booking = createBooking({
      user_id,
      service_id,
      professional_id,
      starts_at,
    });

    return NextResponse.json(booking, { status: 201 });
  } catch (error) {
    if (error instanceof BookingError) {
      return NextResponse.json(
        { error: error.message },
        { status: error.statusCode },
      );
    }
    return NextResponse.json(
      { error: 'Error interno del servidor' },
      { status: 500 },
    );
  }
}

/**
 * GET /api/booking/v1/bookings
 * Lista reservas con filtros opcionales: user_id, from, to, status
 */
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);

    const filters = {
      user_id: searchParams.get('user_id') || undefined,
      from: searchParams.get('from') || undefined,
      to: searchParams.get('to') || undefined,
      status: searchParams.get('status') || undefined,
    };

    const result = listBookings(filters);
    return NextResponse.json(result);
  } catch (error) {
    if (error instanceof BookingError) {
      return NextResponse.json(
        { error: error.message },
        { status: error.statusCode },
      );
    }
    return NextResponse.json(
      { error: 'Error interno del servidor' },
      { status: 500 },
    );
  }
}
