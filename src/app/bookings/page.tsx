'use client';

import { useState } from 'react';
import Link from 'next/link';

export default function BookingPage() {
    const [formData, setFormData] = useState({
        name: '',
        email: '',
        type: 'Private Space',
        date: '',
        guests: 2,
    });

    const [status, setStatus] = useState<'idle' | 'loading' | 'success' | 'error'>('idle');
    const [errorMessage, setErrorMessage] = useState('');

    const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setStatus('loading');
        setErrorMessage('');

        try {
            const res = await fetch('/api/bookings', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(formData),
            });

            if (!res.ok) {
                throw new Error('Failed to create booking');
            }

            setStatus('success');
            setFormData({ name: '', email: '', type: 'Private Space', date: '', guests: 2 });
        } catch (error) {
            console.error(error);
            setStatus('error');
            setErrorMessage('Something went wrong. Please try again.');
        }
    };

    return (
        <main className="section" style={{ minHeight: '100vh', paddingTop: '4rem' }}>
            <div className="container" style={{ maxWidth: '600px' }}>
                <div className="text-center" style={{ marginBottom: '3rem' }}>
                    <h1>Book Your Experience</h1>
                    <p className="text-muted">Reserve your spot at After Dark.</p>
                </div>

                {status === 'success' ? (
                    <div style={{ background: '#111', padding: '2rem', borderRadius: '8px', border: '1px solid #222', textAlign: 'center' }}>
                        <h3 className="text-brand-green" style={{ marginBottom: '1rem' }}>Booking Confirmed!</h3>
                        <p className="text-muted" style={{ marginBottom: '2rem' }}>
                            We have received your request. Check your email for confirmation details.
                        </p>
                        <div style={{ display: 'flex', gap: '1rem', justifyContent: 'center' }}>
                            <button onClick={() => setStatus('idle')} className="btn btn-outline">Book Another</button>
                            <Link href="/" className="btn btn-primary">Return Home</Link>
                        </div>
                    </div>
                ) : (
                    <form onSubmit={handleSubmit} style={{ background: '#111', padding: '2rem', borderRadius: '8px', border: '1px solid #222' }}>
                        <div style={{ marginBottom: '1.5rem' }}>
                            <label htmlFor="name">Full Name</label>
                            <input
                                type="text"
                                id="name"
                                name="name"
                                required
                                value={formData.name}
                                onChange={handleChange}
                                placeholder="John Doe"
                            />
                        </div>

                        <div style={{ marginBottom: '1.5rem' }}>
                            <label htmlFor="email">Email Address</label>
                            <input
                                type="email"
                                id="email"
                                name="email"
                                required
                                value={formData.email}
                                onChange={handleChange}
                                placeholder="john@example.com"
                            />
                        </div>

                        <div style={{ marginBottom: '1.5rem' }}>
                            <label htmlFor="type">Experience Type</label>
                            <select
                                id="type"
                                name="type"
                                value={formData.type}
                                onChange={handleChange}
                                style={{
                                    width: '100%',
                                    padding: '1rem',
                                    background: 'var(--secondary)',
                                    border: '1px solid var(--accent)',
                                    color: 'var(--foreground)',
                                    borderRadius: 'var(--radius)',
                                    fontFamily: 'inherit',
                                    appearance: 'none',
                                    backgroundImage: `url("data:image/svg+xml;charset=UTF-8,%3csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='white' stroke-width='2' stroke-linecap='round' stroke-linejoin='round'%3e%3cpolyline points='6 9 12 15 18 9'%3e%3c/polyline%3e%3c/svg%3e")`,
                                    backgroundRepeat: 'no-repeat',
                                    backgroundPosition: 'right 1rem center',
                                    backgroundSize: '1em'
                                }}
                            >
                                <option value="Private Space">Private Space</option>
                                <option value="Premium Drinks">Premium Drinks Table</option>
                                <option value="Custom Event">Custom Event</option>
                            </select>
                        </div>

                        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                            <div style={{ marginBottom: '1.5rem' }}>
                                <label htmlFor="date">Date</label>
                                <input
                                    type="date"
                                    id="date"
                                    name="date"
                                    required
                                    value={formData.date}
                                    onChange={handleChange}
                                    min={new Date().toISOString().split('T')[0]}
                                    style={{ colorScheme: 'dark' }}
                                />
                            </div>

                            <div style={{ marginBottom: '1.5rem' }}>
                                <label htmlFor="guests">Guests</label>
                                <input
                                    type="number"
                                    id="guests"
                                    name="guests"
                                    required
                                    min="1"
                                    max="50"
                                    value={formData.guests}
                                    onChange={handleChange}
                                />
                            </div>
                        </div>

                        {status === 'error' && (
                            <div style={{ color: '#ff4444', marginBottom: '1rem', textAlign: 'center' }}>
                                {errorMessage}
                            </div>
                        )}

                        <button
                            type="submit"
                            className="btn btn-primary"
                            style={{ width: '100%', marginTop: '1rem' }}
                            disabled={status === 'loading'}
                        >
                            {status === 'loading' ? 'Confirming...' : 'Confirm Booking'}
                        </button>
                        <div style={{ marginTop: '1.5rem', textAlign: 'center' }}>
                            <Link href="/" className="text-muted" style={{ fontSize: '0.9rem', textDecoration: 'underline' }}>
                                Cancel and return home
                            </Link>
                        </div>
                    </form>
                )}
            </div>
        </main>
    );
}
