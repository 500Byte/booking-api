import { NextRequest, NextResponse } from 'next/server';
import { listUserBookings } from '@/domain/booking-service';
import { BookingError } from '@/domain/types';

/**
 * GET /api/booking/v1/users/[id]/bookings
 * Lista reservas de un usuario en un rango de fechas.
 * Query params requeridos: from, to
 */
export async function GET(
  request: NextRequest,
  { params }: { params: { id: string } },
) {
  try {
    const { id } = params;
    const { searchParams } = new URL(request.url);

    const from = searchParams.get('from');
    const to = searchParams.get('to');

    if (!from || !to) {
      return NextResponse.json(
        { error: 'Query params requeridos: from, to' },
        { status: 400 },
      );
    }

    const result = listUserBookings(id, from, to);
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
