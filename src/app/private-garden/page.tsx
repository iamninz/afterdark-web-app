'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import PaymentForm from '@/components/PaymentForm';

export default function PrivateGardenPage() {
    const [formData, setFormData] = useState({
        name: '',
        phone: '',
        email: '',
        date: '',
        timeSlot: '',
        guests: '20',
        notes: ''
    });

    const [selectedPackage, setSelectedPackage] = useState('Premium Starter');
    const [status, setStatus] = useState<'idle' | 'loading' | 'success' | 'error'>('idle');
    const [showPayment, setShowPayment] = useState(false);
    const [errorMessage, setErrorMessage] = useState('');
    const [guestError, setGuestError] = useState('');
    const [isSlotFull, setIsSlotFull] = useState(false);

    const packages = [
        {
            name: 'Space Hire',
            price: '$150',
            subtitle: '3-hour private space hire',
            popular: false,
            inclusions: [
                'Private Garden Space (3hrs)',
                'Private Music',
                'Foods can be ordered at the bar'
            ]
        },
        {
            name: 'Premium Starter',
            price: '$490',
            subtitle: 'Special until Jan 2026',
            popular: true,
            description: 'Everything you need to get started',
            inclusions: [
                'Private Garden Space (3hrs)',
                'Champagne on arrival',
                '$275 of food starters included',
                'Private Bartender'
            ]
        },
        {
            name: 'High Roller',
            price: '$1,500+',
            subtitle: 'Minimum spend for premium experience',
            popular: false,
            inclusions: [
                'All premium features included',
                'Extended hours available',
                'Tailored capacity options',
                'Price on Applciation (POA)'
            ]
        },
        {
            name: 'Let\'s Talk',
            price: 'Custom',
            subtitle: 'Tailored to your needs',
            popular: false,
            inclusions: [
                'Tailored event planning',
                'Custom food & beverage packages',
                'Flexible duration'
            ]
        }
    ];


    const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
        const { name, value } = e.target;

        if (name === 'date') {
            const day = new Date(value + 'T12:00:00').getDay();
            // 1=Mon, 2=Tue, 3=Wed, 0=Sun (Closed for Garden)
            if (day >= 0 && day <= 3) {
                setErrorMessage('The Private Garden Lounge is available Thursday, Friday, and Saturday only.');
                setStatus('error');
            } else {
                setErrorMessage('');
                if (status === 'error') setStatus('idle');
            }
        }

        if (name === 'guests') {
            validateGuests(value);
        }

        setFormData({ ...formData, [name]: value });
    };

    useEffect(() => {
        if (formData.date && formData.timeSlot && selectedPackage) {
            checkAvailability();
        }
    }, [formData.date, formData.timeSlot, selectedPackage]);

    const checkAvailability = async () => {
        try {
            const type = `Private Garden - ${selectedPackage}`;
            const res = await fetch(`/api/availability?date=${formData.date}&type=${encodeURIComponent(type)}&timeSlot=${encodeURIComponent(formData.timeSlot)}`);
            if (res.ok) {
                const data = await res.json();
                setIsSlotFull(data.isFull);
            }
        } catch (error) {
            console.error('Error checking availability:', error);
        }
    };

    const validateGuests = (count: string) => {
        const num = parseInt(count);
        if (isNaN(num)) {
            setGuestError('Please enter a valid number of guests');
            return false;
        }
        if (num < 20) {
            setGuestError('Minimum 20 guests required for the Private Garden');
            return false;
        }
        if (num > 35) {
            setGuestError('Maximum capacity for the Private Garden is 35 guests');
            return false;
        }
        setGuestError('');
        return true;
    };

    const getTimeSlots = (dateString: string) => {
        if (!dateString) return [];
        const day = new Date(dateString + 'T12:00:00').getDay();

        switch (day) {
            case 4: // Thursday
                return ['5:30 PM - 8:30 PM'];
            case 5: // Friday
            case 6: // Saturday
                return ['5:30 PM - 8:30 PM', '9:00 PM - 12:00 AM'];
            default:
                return [];
        }
    };

    const availableSlots = getTimeSlots(formData.date);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();

        // Block submit if invalid date, guests or slot is full
        if (errorMessage || guestError || isSlotFull) return;
        if (!formData.timeSlot) return;
        if (!validateGuests(formData.guests)) return;

        setShowPayment(true);
    };

    const handleInquiry = async () => {
        // Basic validation
        if (!formData.name || !formData.email || !formData.date || !formData.timeSlot) {
            setErrorMessage('Please fill in all required fields before inquiring.');
            setStatus('error');
            return;
        }

        setStatus('loading');
        setErrorMessage('');
        try {
            const res = await fetch('/api/bookings', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    name: formData.name,
                    email: formData.email,
                    phone: formData.phone,
                    type: `Private Garden Inquiry - ${selectedPackage}`,
                    date: formData.date,
                    guests: formData.guests,
                    timeSlot: formData.timeSlot,
                    notes: formData.notes,
                    status: 'INQUIRY'
                }),
            });

            if (res.ok) {
                setStatus('success');
                (window as any).isInquirySuccess = true;
            } else {
                const errorData = await res.json();
                throw new Error(errorData.details || errorData.error || 'Inquiry failed');
            }
        } catch (error: any) {
            console.error(error);
            setStatus('error');
            setErrorMessage(error.message || 'Failed to send inquiry. Please try again.');
        }
    };

    const handlePaymentSuccess = async (paymentId: string) => {
        setStatus('loading');
        setShowPayment(false);

        try {
            const res = await fetch('/api/bookings', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    name: formData.name,
                    email: formData.email,
                    phone: formData.phone,
                    type: `Private Garden - ${selectedPackage}`,
                    date: formData.date,
                    guests: formData.guests,
                    timeSlot: formData.timeSlot,
                    paymentId: paymentId,
                    notes: formData.notes
                }),
            });

            if (res.ok) {
                setStatus('success');
            } else {
                const errorData = await res.json();
                throw new Error(errorData.details || errorData.error || 'Booking failed');
            }
        } catch (error: any) {
            console.error(error);
            setStatus('error');
            setErrorMessage(error.message || 'Payment was successful, but booking creation failed. Our team will contact you.');
        }
    };

    return (
        <main className="animate-fade-in" style={{ background: '#0a0a0a', minHeight: '100vh', paddingBottom: '4rem' }}>
            {/* Header */}
            <div style={{ background: 'var(--brand-green)', padding: '2rem 0', color: 'white' }}>
                <div className="container">
                    <Link href="/" style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '1rem', fontSize: '0.9rem', opacity: 0.9 }}>
                        ← Back to Home
                    </Link>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                        <div style={{
                            width: '40px', height: '40px',
                            background: 'rgba(255,255,255,0.2)',
                            borderRadius: '50%',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center'
                        }}>
                            {/* Leaf Icon */}
                            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M11 20A7 7 0 0 1 9.8 6.1C15.5 5 17 4.48 19 2c1 2 2 4.18 2 8 0 5.5-4.77 10-10 10Z" /><path d="M2 21c0-3 1.85-5.36 5.08-6C9.5 14.52 12 13 13 12" /></svg>
                        </div>
                        <div>
                            <h1 style={{ fontSize: '2rem', margin: 0 }}>Private Garden Lounge</h1>
                            <p style={{ margin: 0, opacity: 0.8, fontWeight: 300 }}>Book your exclusive private event space</p>
                        </div>
                    </div>
                </div>
            </div>

            <div className="container" style={{ marginTop: '3rem' }}>

                {/* Packages Section */}
                <div style={{ marginBottom: '3rem' }}>
                    <h2 style={{ fontSize: '1.2rem', marginBottom: '1.5rem', borderBottom: '1px solid #222', paddingBottom: '0.5rem' }}>Select Your Package</h2>
                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '1rem' }}>
                        {packages.map((pkg) => (
                            <div
                                key={pkg.name}
                                onClick={() => setSelectedPackage(pkg.name)}
                                style={{
                                    background: '#111',
                                    border: selectedPackage === pkg.name ? '1px solid var(--brand-green)' : '1px solid #222',
                                    padding: '1.5rem',
                                    borderRadius: '8px',
                                    cursor: 'pointer',
                                    position: 'relative',
                                    transition: 'all 0.2s'
                                }}
                            >
                                {pkg.popular && (
                                    <span style={{
                                        position: 'absolute', top: '10px', right: '10px',
                                        background: 'rgba(42, 90, 66, 0.3)', color: '#8fbc8f',
                                        fontSize: '0.6rem', padding: '0.2rem 0.5rem', borderRadius: '4px', textTransform: 'uppercase'
                                    }}>
                                        Most Popular
                                    </span>
                                )}
                                <h3 style={{ fontSize: '1rem', color: '#ccc', marginBottom: '0.25rem' }}>{pkg.name}</h3>
                                <div style={{ fontSize: '1.5rem', fontWeight: 'bold', marginBottom: '0.5rem' }}>{pkg.price}</div>
                                <p style={{ fontSize: '0.8rem', color: '#888', margin: 0 }}>{pkg.subtitle}</p>
                                {pkg.description && <p style={{ fontSize: '0.8rem', color: '#666', marginTop: '0.5rem' }}>{pkg.description}</p>}
                            </div>
                        ))}
                    </div>
                </div>

                <div className="booking-grid">

                    {/* Sidebar */}
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
                        <div style={{ background: '#111', padding: '1.5rem', borderRadius: '12px', border: '1px solid #222' }}>
                            <h3 style={{ fontSize: '1.1rem', marginBottom: '1.5rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                                <span style={{ color: 'var(--brand-green)' }}>🕒</span> Available Time Slots
                            </h3>
                            <div style={{ display: 'grid', gridTemplateColumns: '140px 1fr', gap: '1rem', fontSize: '0.9rem', color: '#ccc' }}>
                                <div style={{ color: '#888' }}>Thursday</div>
                                <div>5:30pm - 8:30pm</div>

                                <div style={{ color: '#888' }}>Friday & Saturday</div>
                                <div>
                                    5:30pm - 8:30pm<br />
                                    9:00pm - 12:00am
                                </div>
                            </div>
                        </div>

                        {/* Package Inclusions */}
                        <div style={{ background: '#111', padding: '1.5rem', borderRadius: '12px', border: '1px solid #222' }}>
                            <h3 style={{ fontSize: '1.1rem', marginBottom: '1rem', color: 'white' }}>
                                Package Inclusions
                            </h3>
                            <p style={{ fontSize: '0.8rem', color: 'var(--brand-green)', textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: '1rem', fontWeight: 'bold' }}>
                                {selectedPackage}
                            </p>
                            <ul style={{ listStyle: 'none', padding: 0, margin: 0, color: '#ccc', fontSize: '0.9rem' }}>
                                {packages.find(p => p.name === selectedPackage)?.inclusions.map((item, i) => (
                                    <li key={i} style={{ marginBottom: '0.75rem', display: 'flex', alignItems: 'baseline', gap: '0.75rem' }}>
                                        <span style={{ color: 'var(--brand-green)', fontSize: '0.8rem' }}>✓</span>
                                        {item}
                                    </li>
                                ))}
                            </ul>
                        </div>

                        <div style={{ background: 'rgba(42, 90, 66, 0.1)', padding: '1.5rem', borderRadius: '12px', border: '1px solid var(--brand-green)' }}>
                            <h4 style={{ color: 'white', marginBottom: '0.5rem' }}>$100 Deposit Required</h4>
                            <p style={{ fontSize: '0.9rem', color: '#aaa', margin: 0 }}>
                                A deposit is required to secure your private garden lounge booking. This will be credited towards your final bill.
                            </p>
                        </div>
                    </div>

                    {/* Form */}
                    <div style={{ width: '100%', background: '#111', padding: '2rem', borderRadius: '12px', border: '1px solid #222' }}>
                        <h2 style={{ fontSize: '1.2rem', marginBottom: '2rem', borderBottom: '1px solid #222', paddingBottom: '1rem' }}>Your Details</h2>

                        {status === 'success' ? (
                            <div className="text-center" style={{ padding: '2rem' }}>
                                <h3 className="text-brand-green">
                                    {(typeof window !== 'undefined' && (window as any).isInquirySuccess) ? 'Inquiry Sent!' : 'Booking Confirmed!'}
                                </h3>
                                <p className="text-muted">
                                    {(typeof window !== 'undefined' && (window as any).isInquirySuccess)
                                        ? 'Thank you for your inquiry. Our team will review your request and contact you shortly.'
                                        : 'Your $100 deposit has been processed and your request is sent. We will contact you shortly.'}
                                </p>
                                <Link href="/" className="btn btn-outline" style={{ marginTop: '1rem' }} onClick={() => { if (typeof window !== 'undefined') (window as any).isInquirySuccess = false; }}>Return Home</Link>
                            </div>
                        ) : showPayment ? (
                            <PaymentForm
                                amount={10000}
                                description={`Private Garden Deposit - ${selectedPackage}`}
                                onSuccess={handlePaymentSuccess}
                                onCancel={() => setShowPayment(false)}
                            />
                        ) : (
                            <form style={{ width: '100%' }} onSubmit={handleSubmit}>
                                {status === 'error' && errorMessage && (
                                    <div style={{
                                        background: 'rgba(255, 68, 68, 0.1)', border: '1px solid #ff4444', color: '#ff4444',
                                        padding: '1rem', borderRadius: '8px', marginBottom: '1.5rem', fontSize: '0.9rem'
                                    }}>
                                        {errorMessage}
                                    </div>
                                )}

                                <div className="form-grid" style={{ marginBottom: '1.5rem' }}>
                                    <div>
                                        <label htmlFor="name">Full Name</label>
                                        <input type="text" name="name" id="name" placeholder="Your name" value={formData.name} required onChange={handleChange} />
                                    </div>
                                    <div>
                                        <label htmlFor="phone">Phone Number</label>
                                        <input type="tel" name="phone" id="phone" placeholder="Your phone" value={formData.phone} required onChange={handleChange} />
                                    </div>
                                </div>

                                <div style={{ marginBottom: '1.5rem' }}>
                                    <label htmlFor="email">Email Address</label>
                                    <input type="email" name="email" id="email" placeholder="your@email.com" value={formData.email} required onChange={handleChange} />
                                </div>

                                <div style={{ marginBottom: '1.5rem' }}>
                                    <label htmlFor="date">Select Date</label>
                                    <input type="date" min={new Date().toISOString().split('T')[0]} name="date" id="date" value={formData.date} required onChange={handleChange} style={{ colorScheme: 'dark' }} />
                                </div>

                                <div style={{ marginBottom: '1.5rem' }}>
                                    <label>Time Slot</label>
                                    <div style={{ padding: '1rem', border: '1px solid #333', borderRadius: '8px' }}>
                                        {!formData.date ? (
                                            <span className="text-muted" style={{ fontSize: '0.9rem' }}>Select a date above to enable time slot selection</span>
                                        ) : availableSlots.length === 0 ? (
                                            <span className="text-muted" style={{ fontSize: '0.9rem', color: '#ff6b6b' }}>No slots available. (Thu, Fri, Sat only)</span>
                                        ) : (
                                            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                                                {availableSlots.map(slot => (
                                                    <label key={slot} style={{ display: 'flex', alignItems: 'center', gap: '1rem', cursor: 'pointer', padding: '0.5rem', borderRadius: '4px', background: formData.timeSlot === slot ? '#222' : 'transparent' }}>
                                                        <input type="radio" name="timeSlot" value={slot} onChange={handleChange} checked={formData.timeSlot === slot} style={{ width: 'auto', margin: 0 }} />
                                                        {slot}
                                                    </label>
                                                ))}
                                            </div>
                                        )}
                                    </div>
                                    {isSlotFull && (
                                        <p style={{ color: '#ff4444', fontSize: '0.9rem', marginTop: '0.5rem', fontWeight: 'bold' }}>
                                            ⚠️ This specific package and time slot is already booked for the selected date. Please choose another package or time.
                                        </p>
                                    )}
                                </div>

                                <div style={{ marginBottom: '1.5rem' }}>
                                    <label htmlFor="guests">Number of Guests (20-35)</label>
                                    <input
                                        type="number"
                                        name="guests"
                                        id="guests"
                                        min="20"
                                        max="35"
                                        value={formData.guests}
                                        onChange={handleChange}
                                        required
                                        style={{
                                            width: '100%',
                                            padding: '1rem',
                                            background: 'var(--secondary)',
                                            border: '1px solid var(--accent)',
                                            color: 'var(--foreground)',
                                            borderRadius: 'var(--radius)',
                                            borderColor: guestError ? '#ff4444' : 'var(--accent)'
                                        }}
                                    />
                                    {guestError ? (
                                        <p style={{ color: '#ff4444', fontSize: '0.8rem', marginTop: '0.4rem' }}>
                                            {guestError}
                                        </p>
                                    ) : (
                                        <p className="text-muted" style={{ fontSize: '0.8rem', marginTop: '0.4rem' }}>
                                            Minimum 20 guests, maximum 35 guests.
                                        </p>
                                    )}
                                </div>

                                <div style={{ marginBottom: '2rem' }}>
                                    <label htmlFor="notes">Additional Notes (Optional)</label>
                                    <textarea name="notes" id="notes" placeholder="Tell us about your event, special requests, or any questions..." value={formData.notes} rows={3} onChange={handleChange}></textarea>
                                </div>

                                <div style={{ display: 'flex', gap: '1rem', marginTop: '2rem' }}>
                                    <button
                                        type="submit"
                                        className="btn"
                                        disabled={status === 'loading' || !!errorMessage || !!guestError || isSlotFull}
                                        style={{
                                            flex: 2,
                                            background: (errorMessage || guestError || isSlotFull) ? '#444' : 'var(--brand-green)',
                                            color: 'white',
                                            border: 'none',
                                            borderRadius: '4px',
                                            cursor: (errorMessage || guestError || isSlotFull) ? 'not-allowed' : 'pointer',
                                            opacity: (errorMessage || guestError || isSlotFull) ? 0.7 : 1,
                                            fontWeight: 'bold',
                                            padding: '1rem'
                                        }}
                                    >
                                        {status === 'loading' ? 'Processing...' : (errorMessage || guestError || isSlotFull) ? 'Invalid Selection' : 'Pay $100 Deposit to Book'}
                                    </button>
                                    <button
                                        type="button"
                                        onClick={handleInquiry}
                                        disabled={status === 'loading' || !!errorMessage || !!guestError || isSlotFull}
                                        style={{
                                            flex: 1,
                                            padding: '1rem',
                                            background: 'transparent',
                                            color: '#ccc',
                                            border: '1px solid #333',
                                            borderRadius: '4px',
                                            cursor: (errorMessage || guestError || isSlotFull) ? 'not-allowed' : 'pointer',
                                            opacity: (errorMessage || guestError || isSlotFull) ? 0.7 : 1,
                                        }}
                                    >
                                        Inquire Only
                                    </button>
                                </div>
                            </form>
                        )}
                    </div>
                </div>
            </div>
        </main>
    );
}
