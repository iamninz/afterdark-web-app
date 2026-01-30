import { NextResponse } from 'next/server';
import prisma from '@/lib/prisma';

export async function GET(request: Request) {
    const { searchParams } = new URL(request.url);
    const dateStr = searchParams.get('date');
    const type = searchParams.get('type');

    const timeSlot = searchParams.get('timeSlot');

    if (!dateStr || !type) {
        return NextResponse.json({ error: 'Missing date or type' }, { status: 400 });
    }

    try {
        const startDate = new Date(dateStr);
        startDate.setHours(0, 0, 0, 0);
        const endDate = new Date(dateStr);
        endDate.setHours(23, 59, 59, 999);

        const isPrivateGarden = type.startsWith('Private Garden');
        const where: any = {
            type: isPrivateGarden ? { startsWith: 'Private Garden' } : type,
            date: {
                gte: startDate,
                lte: endDate,
            },
            // Only count bookings with successful deposit payments
            paymentId: { not: null },
            // Exclude inquiry-only bookings
            NOT: {
                status: 'INQUIRY',
            },
            AND: {
                status: { not: "COMPLETED" }
            }
        };

        if (timeSlot) {
            where.timeSlot = timeSlot;
        }

        const count = await prisma.booking.count({ where });

        // Limits:
        // Booth Reservation: 4 per night
        // Private Garden: 1 per Package/Date/TimeSlot
        let limit = 4;
        if (type.startsWith('Private Garden')) {
            limit = 1;
        } else if (type !== 'Booth Reservation') {
            limit = 1000; // Default
        }
        const remaining = Math.max(0, limit - count);

        return NextResponse.json({
            count,
            limit,
            remaining,
            isFull: count >= limit
        });
    } catch (error) {
        return NextResponse.json({ error: 'Invalid date format' }, { status: 400 });
    }
}
