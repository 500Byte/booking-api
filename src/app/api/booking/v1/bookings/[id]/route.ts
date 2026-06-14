import { NextRequest, NextResponse } from 'next/server';
import { cancelBooking } from '@/domain/booking-service';
import { BookingError } from '@/domain/types';

/**
 * DELETE /api/booking/v1/bookings/[id]
 * Cancela una reserva y calcula reembolso.
 */
export async function DELETE(
  _request: NextRequest,
  { params }: { params: { id: string } },
) {
  try {
    const { id } = params;
    const { booking, refund } = cancelBooking(id);

    return NextResponse.json({
      id: booking.id,
      status: booking.status,
      refund_amount: refund.amount,
      refund_percentage: refund.percentage,
      cancelled_at: booking.cancelled_at,
    });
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
