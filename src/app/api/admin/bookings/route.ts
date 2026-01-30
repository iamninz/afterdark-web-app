import { NextResponse } from 'next/server';
import prisma from '@/lib/prisma';

// Helper function to auto-complete past bookings
async function autoCompletePastBookings() {
    try {
        const today = new Date();
        today.setHours(0, 0, 0, 0); // Set to midnight for date comparison

        await prisma.booking.updateMany({
            where: {
                status: {
                    in: ['PENDING', 'CONFIRMED']
                },
                date: {
                    lt: today
                }
            },
            data: {
                status: 'COMPLETED'
            }
        });
    } catch (error) {
        console.error('Error auto-completing past bookings:', error);
    }
}

// GET all bookings
export async function GET() {
    try {
        // Auto-complete past bookings before fetching
        await autoCompletePastBookings();

        const bookings = await prisma.booking.findMany({
            orderBy: {
                date: 'desc'
            }
        });
        return NextResponse.json(bookings);
    } catch (error: any) {
        console.error('Error fetching bookings:', error);
        return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
    }
}

// PATCH update booking status
export async function PATCH(request: Request) {
    try {
        const { id, status } = await request.json();

        if (!id || !status) {
            return NextResponse.json({ error: 'Missing id or status' }, { status: 400 });
        }

        const updatedBooking = await prisma.booking.update({
            where: { id: parseInt(id) },
            data: { status }
        });

        return NextResponse.json(updatedBooking);
    } catch (error: any) {
        console.error('Error updating booking:', error);
        return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
    }
}

// DELETE a booking
export async function DELETE(request: Request) {
    try {
        const { searchParams } = new URL(request.url);
        const id = searchParams.get('id');

        if (!id) {
            return NextResponse.json({ error: 'Missing id' }, { status: 400 });
        }

        await prisma.booking.delete({
            where: { id: parseInt(id) }
        });

        return NextResponse.json({ message: 'Booking deleted successfully' });
    } catch (error: any) {
        console.error('Error deleting booking:', error);
        return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
    }
}
