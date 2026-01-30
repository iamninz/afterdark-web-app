
const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function main() {
    try {
        const booking = await prisma.booking.create({
            data: {
                name: 'Test',
                email: 'test@example.com',
                type: 'Test',
                date: new Date(),
                guests: 1,
                timeSlot: '12:00 PM',
                status: 'PENDING'
            }
        });
        console.log('Success:', booking);
    } catch (error) {
        console.error('Error:', error);
    } finally {
        await prisma.$disconnect();
    }
}

main();
