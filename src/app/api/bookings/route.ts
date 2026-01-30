import { NextResponse } from 'next/server';
import prisma from '@/lib/prisma';
import { sendBookingEmail } from '@/lib/mail';

export async function POST(request: Request) {
    try {
        const body = await request.json();
        console.log('Received booking request:', body);
        const { name, email, phone, type, date, guests, timeSlot, paymentId, notes, status } = body;

        // Basic validation
        if (!name || !email || !type || !date || !guests) {
            console.warn('Missing required fields:', { name, email, type, date, guests });
            return NextResponse.json({ error: 'Missing required fields' }, { status: 400 });
        }

        // Robust guest parsing (handles "8+", "40+", "10-20")
        const parsedGuests = parseInt(String(guests));
        if (isNaN(parsedGuests)) {
            console.warn('Invalid guests value:', guests);
            return NextResponse.json({ error: 'Invalid number of guests' }, { status: 400 });
        }

        const isInquiry = status === 'INQUIRY';

        // Check for double bookings (Only for actual bookings, not inquiries)
        if (!isInquiry) {
            const startDate = new Date(date);
            startDate.setHours(0, 0, 0, 0);
            const endDate = new Date(date);
            endDate.setHours(23, 59, 59, 999);

            const isPrivateGarden = type.startsWith('Private Garden');
            const where: any = {
                type: isPrivateGarden ? { startsWith: 'Private Garden' } : type,
                date: {
                    gte: startDate,
                    lte: endDate,
                },
                status: { not: 'INQUIRY' }, // Don't let inquiries block actual bookings,
                NOT: { status: 'COMPLETED' },
            };

            if (type !== 'Booth Reservation' && timeSlot) {
                where.timeSlot = timeSlot;
            }

            const existingCount = await prisma.booking.count({ where });

            const limit = type === 'Booth Reservation' ? 4 : 1;
            if (existingCount >= limit) {
                console.warn(`Booking limit reached for ${date}, type: ${type}`);
                return NextResponse.json({
                    error: 'Fully Booked',
                    details: type === 'Booth Reservation'
                        ? 'Sorry, all booths for this date are already reserved. Please call 0450 263 333 or just come in as there are still tables that are not available via booking online'
                        : 'This private garden time slot is already booked for the selected date.'
                }, { status: 400 });
            }
        }

        console.log('Creating booking in database...');
        const booking = await prisma.booking.create({
            data: {
                name,
                email,
                phone: phone || null,
                type,
                date: new Date(date),
                guests: parsedGuests,
                timeSlot: timeSlot || null,
                paymentId: paymentId || null,
                notes: notes || null,
                status: status || 'PENDING',
            },
        });

        console.log('Booking created successfully:', booking.id);

        // Send confirmation email (don't block the response if email fails, but log it)
        try {
            console.log(`Sending ${isInquiry ? 'inquiry' : 'confirmation'} email...`);
            await sendBookingEmail(booking, isInquiry);
        } catch (emailError) {
            console.error('Failed to send email:', emailError);
        }

        return NextResponse.json(booking, { status: 201 });
    } catch (error: any) {
        console.error('Error creating booking details:', error);
        return NextResponse.json({
            error: 'Internal Server Error',
            details: error.message
        }, { status: 500 });
    }
}
