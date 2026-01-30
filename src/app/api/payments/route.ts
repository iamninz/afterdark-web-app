import { NextResponse } from 'next/server';
import { squareClient } from '@/lib/square';
import { randomUUID } from 'crypto';

export async function POST(request: Request) {
    try {
        const { sourceId, amount, description } = await request.json();

        if (!sourceId || !amount) {
            return NextResponse.json({ error: 'Missing payment details' }, { status: 400 });
        }

        const response = await squareClient.payments.create({
            sourceId,
            idempotencyKey: randomUUID(),
            amountMoney: {
                amount: BigInt(amount), // Square amount is in cents
                currency: 'AUD',
            },
            note: description,
        });

        console.log('Square API Response:', JSON.stringify(response, (key, value) =>
            typeof value === 'bigint' ? value.toString() : value
            , 2));

        // Handle BigInt serialization for the entire response object
        const safeResponse = JSON.parse(
            JSON.stringify(response, (key, value) =>
                typeof value === 'bigint' ? value.toString() : value
            )
        );

        return NextResponse.json(safeResponse);
    } catch (error: any) {
        console.error('Square Payment Error Details:', error);

        // If it's a Square API error, it might have more details
        const message = error.errors ? error.errors[0].detail : (error.message || 'Payment processing failed');

        return NextResponse.json({ error: message }, { status: 500 });
    }
}
