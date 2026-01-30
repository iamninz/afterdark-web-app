'use client';

import {
    CreditCard,
    PaymentForm as SquarePaymentForm
} from 'react-square-web-payments-sdk';

interface PaymentFormProps {
    amount: number; // in cents
    onSuccess: (paymentId: string) => void;
    onCancel: () => void;
    description: string;
}

export default function PaymentForm({ amount, onSuccess, onCancel, description }: PaymentFormProps) {
    const appId = process.env.NEXT_PUBLIC_SQUARE_APPLICATION_ID || '';
    const locationId = process.env.NEXT_PUBLIC_SQUARE_LOCATION_ID || '';

    return (
        <div style={{
            background: '#111',
            padding: '2rem',
            borderRadius: '12px',
            border: '1px solid #333',
            maxWidth: '450px',
            margin: '0 auto'
        }}>
            <div style={{ marginBottom: '1.5rem', textAlign: 'center' }}>
                <div style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    gap: '0.5rem',
                    marginBottom: '1rem',
                    opacity: 0.9
                }}>
                    <svg width="24" height="24" viewBox="0 0 40 40" fill="none" xmlns="http://www.w3.org/2000/svg">
                        <rect width="40" height="40" rx="8" fill="white" />
                        <rect x="10" y="10" width="20" height="20" rx="2" fill="black" />
                        <rect x="15" y="15" width="10" height="10" rx="1" fill="white" />
                    </svg>
                    <span style={{ fontSize: '0.8rem', color: '#ccc', letterSpacing: '0.05em', fontWeight: 500 }}>
                        POWERED BY <strong>SQUARE</strong>
                    </span>
                </div>
                <h3 style={{ color: 'white', marginBottom: '0.5rem' }}>Secure Deposit Payment</h3>
                <div style={{
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'center',
                    justifyContent: 'center',
                    gap: '0.4rem',
                    marginBottom: '1rem',
                }}>
                    <div style={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: '0.4rem',
                        color: 'var(--brand-green)',
                        fontSize: '0.75rem',
                        textTransform: 'uppercase',
                        letterSpacing: '0.05em',
                        fontWeight: 'bold'
                    }}>
                        <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"><rect x="3" y="11" width="18" height="11" rx="2" ry="2"></rect><path d="M7 11V7a5 5 0 0 1 10 0v4"></path></svg>
                        End-to-End Encrypted
                    </div>
                    <div style={{ color: '#666', fontSize: '0.75rem', fontWeight: 400 }}>
                        Your card details are never stored on our servers.
                    </div>
                </div>
                <p style={{ color: '#888', fontSize: '0.9rem' }}>
                    Paying <strong>${(amount / 100).toFixed(2)}</strong> for {description}
                </p>
            </div>

            <SquarePaymentForm
                applicationId={appId}
                locationId={locationId}
                cardTokenizeResponseReceived={async (tokenResult) => {
                    if (tokenResult.status === 'OK' && tokenResult.token) {
                        console.log('Token received:', tokenResult.token);

                        const response = await fetch('/api/payments', {
                            method: 'POST',
                            headers: { 'Content-Type': 'application/json' },
                            body: JSON.stringify({
                                sourceId: tokenResult.token,
                                amount,
                                description
                            }),
                        });

                        if (response.ok) {
                            const data = await response.json();
                            // Check if payment was actually successful in the response
                            if (data.payment && data.payment.id) {
                                onSuccess(data.payment.id);
                            } else {
                                alert('Payment was not completed successfully.');
                            }
                        } else {
                            alert('Payment server error. Please try again.');
                        }
                    } else {
                        console.error('Tokenization failed:', tokenResult);
                        alert('Card processing failed. Please check your details.');
                    }
                }}
            >
                <CreditCard
                    buttonProps={{
                        css: {
                            backgroundColor: 'var(--brand-green)',
                            fontSize: '14px',
                            padding: '12px',
                            color: 'white',
                            borderRadius: '4px',
                            cursor: 'pointer',
                            fontWeight: 'bold',
                            '&:hover': {
                                backgroundColor: '#326a4e',
                            },
                        },
                    }}
                >
                    Pay Deposit
                </CreditCard>
            </SquarePaymentForm>

            <button
                onClick={onCancel}
                style={{
                    width: '100%',
                    marginTop: '1rem',
                    background: 'transparent',
                    color: '#888',
                    border: 'none',
                    fontSize: '0.8rem',
                    cursor: 'pointer',
                    textDecoration: 'underline'
                }}
            >
                Go back to details
            </button>
        </div>
    );
}
