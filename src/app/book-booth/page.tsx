'use client';

import { useState } from 'react';
import Link from 'next/link';
import PaymentForm from '@/components/PaymentForm';

export default function BookBoothPage() {
    const [formData, setFormData] = useState({
        name: '',
        phone: '',
        email: '',
        date: '',
        timeSlot: '',
        guests: '4',
        notes: ''
    });

    const [status, setStatus] = useState<'idle' | 'loading' | 'success' | 'error'>('idle');
    const [showPayment, setShowPayment] = useState(false);
    const [errorMessage, setErrorMessage] = useState('');
    const [isDateFull, setIsDateFull] = useState(false);
    const [remainingBooths, setRemainingBooths] = useState<number | null>(null);
    const [timeError, setTimeError] = useState('');

    const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
        const { name, value } = e.target;

        if (name === 'date') {
            const day = new Date(value + 'T12:00:00').getDay();
            // 1=Mon, 2=Tue, 3=Wed
            if (day >= 1 && day <= 3) {
                setErrorMessage('We are closed on Monday, Tuesday, and Wednesday. Please select a date from Thursday to Sunday.');
                setStatus('error');
                // Don't set the date in formData
                return;
            } else {
                setErrorMessage('');
                if (status === 'error') setStatus('idle');
                // Re-validate time if date changes
                if (formData.timeSlot) validateTime(value, formData.timeSlot);
            }
        }

        if (name === 'timeSlot') {
            validateTime(formData.date, value);
        }

        setFormData({ ...formData, [name]: value });

        // Check availability if date changed
        if (name === 'date' && value) {
            checkAvailability(value);
        }
    };

    const checkAvailability = async (selectedDate: string) => {
        try {
            const res = await fetch(`/api/availability?date=${selectedDate}&type=Booth Reservation`);
            if (res.ok) {
                const data = await res.json();
                setIsDateFull(data.isFull);
                setRemainingBooths(data.remaining);
                if (data.isFull) {
                    setErrorMessage('This date is fully booked for booth reservations. Please select another date.');
                    setStatus('error');
                } else {
                    if (status === 'error' && errorMessage.includes('fully booked')) {
                        setStatus('idle');
                        setErrorMessage('');
                    }
                }
            }
        } catch (error) {
            console.error('Error checking availability:', error);
        }
    };

    const validateTime = (dateString: string, timeStr: string) => {
        if (!dateString || !timeStr) {
            setTimeError('');
            return true;
        }

        const day = new Date(dateString + 'T12:00:00').getDay();

        // Helper to parse "6:30 PM" or "18:30" or "6pm" etc.
        const parseTime = (t: string) => {
            t = t.toLowerCase().trim();
            let hours = 0;
            let minutes = 0;

            const match = t.match(/(\d+)(?::(\d+))?\s*(am|pm)?/);
            if (!match) return null;

            hours = parseInt(match[1]);
            minutes = match[2] ? parseInt(match[2]) : 0;
            const ampm = match[3];

            if (ampm === 'pm' && hours < 12) hours += 12;
            if (ampm === 'am' && hours === 12) hours = 0;

            return hours * 60 + minutes; // Total minutes from midnight
        };

        const timeInMinutes = parseTime(timeStr);
        if (timeInMinutes === null) {
            setTimeError('Please enter a valid time (e.g., 6:00 PM)');
            return false;
        }

        let isValid = false;
        let rangeDesc = '';

        // Thu: 5:30pm (1050) - 10:00pm (1320)
        // Fri/Sat: 5:30pm (1050) - 12:30am (30 or 1470)
        // Sun: 2:00pm (840) - 8:00pm (1200)

        const start530 = 17 * 60 + 30; // 1050
        const end10 = 22 * 60; // 1320
        const end1230am = 24 * 60 + 30; // 1470 (for comparison logic)
        const start2 = 14 * 60; // 840
        const end8 = 20 * 60; // 1200

        // Adjusted logic for Fri/Sat to handle past midnight (0:30am)
        let effectiveTime = timeInMinutes;
        if (effectiveTime < 180) effectiveTime += 24 * 60; // if 0:00 to 3:00 am, treat as 24:00 to 27:00

        switch (day) {
            case 4: // Thu
                isValid = timeInMinutes >= start530 && timeInMinutes <= end10;
                rangeDesc = 'Thursday: 5:30 PM - 10:00 PM';
                break;
            case 5: // Fri
            case 6: // Sat
                isValid = effectiveTime >= start530 && effectiveTime <= end1230am;
                rangeDesc = 'Friday/Saturday: 5:30 PM - 12:30 AM';
                break;
            case 0: // Sun
                isValid = timeInMinutes >= start2 && timeInMinutes <= end8;
                rangeDesc = 'Sunday: 2:00 PM - 8:00 PM';
                break;
            default:
                isValid = false;
                rangeDesc = 'Closed on this day';
        }

        if (!isValid) {
            setTimeError(`Please select a time within our opening hours: ${rangeDesc}`);
        } else {
            setTimeError('');
        }
        return isValid;
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (isDateFull) return;
        if (!validateTime(formData.date, formData.timeSlot)) return;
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
                    ...formData,
                    guests: parseInt(formData.guests),
                    type: 'Booth Reservation',
                    status: 'INQUIRY'
                }),
            });

            if (res.ok) {
                setStatus('success');
                // We'll set a flag to show inquiry-specific success message
                (window as any).isInquirySuccess = true;
            } else {
                const errorData = await res.json();
                throw new Error(errorData.details || errorData.error || 'Inquiry failed');
            }
        } catch (error: any) {
            console.error(error);
            setStatus('error');
            setErrorMessage(error.message || 'Failed to send inquiry. Please try again or contact us.');
        }
    };

    const handlePaymentSuccess = async (paymentId: string) => {
        setStatus('loading');
        setShowPayment(false);

        // Actual booking creation after payment
        try {
            const res = await fetch('/api/bookings', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    name: formData.name,
                    email: formData.email,
                    phone: formData.phone,
                    type: 'Booth Reservation',
                    date: formData.date,
                    guests: parseInt(formData.guests),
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
                            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M8 22h8" /><path d="M7 12a5 5 0 0 0 10 0" /><line x1="12" y1="22" x2="12" y2="12" /><path d="M8 6h8" /><path d="M12 6V2" /></svg>
                        </div>
                        <div>
                            <h1 style={{ fontSize: '2rem', margin: 0 }}>Book a Booth</h1>
                            <p style={{ margin: 0, opacity: 0.8, fontWeight: 300 }}>Reserve your booth for an unforgettable night</p>
                        </div>
                    </div>
                </div>
            </div>

            <div className="container" style={{ marginTop: '3rem' }}>
                <div className="booking-grid">

                    {/* Sidebar */}
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
                        {/* Available Hours */}
                        <div style={{ background: '#111', padding: '1.5rem', borderRadius: '12px', border: '1px solid #222' }}>
                            <h3 style={{ fontSize: '1.1rem', marginBottom: '1.5rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                                <span style={{ color: 'var(--brand-green)' }}>🕒</span> Available Hours
                            </h3>
                            <div style={{ display: 'grid', gridTemplateColumns: '1fr auto', gap: '0.8rem', fontSize: '0.9rem', color: '#ccc' }}>
                                <div>Thursday</div><div>5:30pm - 10:00pm</div>
                                <div>Friday</div><div>5:30pm - 12:30am</div>
                                <div>Saturday</div><div>5:30pm - 12:30am</div>
                                <div>Sunday</div><div>2:00pm - 8:00pm</div>
                            </div>
                        </div>

                        <div style={{ background: 'rgba(42, 90, 66, 0.1)', padding: '1.5rem', borderRadius: '12px', border: '1px solid var(--brand-green)' }}>
                            <h4 style={{ color: 'white', marginBottom: '0.5rem' }}>$50 Deposit Required</h4>
                            <p style={{ fontSize: '0.9rem', color: '#aaa', margin: 0 }}>
                                A deposit is required to secure your booth reservation. This will be credited towards your final bill.
                            </p>
                        </div>
                    </div>

                    {/* Form Section */}
                    <div style={{ background: '#111', padding: '2rem', borderRadius: '12px', border: '1px solid #222' }}>
                        <h2 style={{ fontSize: '1.2rem', marginBottom: '2rem', borderBottom: '1px solid #222', paddingBottom: '1rem' }}>Reservation Details</h2>

                        {status === 'success' ? (
                            <div className="text-center" style={{ padding: '2rem' }}>
                                <h3 className="text-brand-green">
                                    {(typeof window !== 'undefined' && (window as any).isInquirySuccess) ? 'Inquiry Sent!' : 'Booking Confirmed!'}
                                </h3>
                                <p className="text-muted">
                                    {(typeof window !== 'undefined' && (window as any).isInquirySuccess)
                                        ? 'Thank you for your inquiry. Our team will review your request and contact you shortly.'
                                        : 'Your $50 deposit has been processed and your request is sent. We will contact you shortly.'}
                                </p>
                                <Link href="/" className="btn btn-outline" style={{ marginTop: '1rem' }} onClick={() => { if (typeof window !== 'undefined') (window as any).isInquirySuccess = false; }}>Return Home</Link>
                            </div>
                        ) : showPayment ? (
                            <PaymentForm
                                amount={5000}
                                description="Booth Reservation Deposit"
                                onSuccess={handlePaymentSuccess}
                                onCancel={() => setShowPayment(false)}
                            />
                        ) : (
                            <form onSubmit={handleSubmit}>
                                {status === 'error' && errorMessage && (
                                    <div style={{
                                        background: 'rgba(255, 68, 68, 0.1)',
                                        border: '1px solid #ff4444',
                                        color: '#ff4444',
                                        padding: '1rem',
                                        borderRadius: '8px',
                                        marginBottom: '1.5rem',
                                        fontSize: '0.9rem'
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
                                    <input type="date" name="date" min={new Date().toISOString().split('T')[0]} id="date" value={formData.date} required onChange={handleChange} style={{ colorScheme: 'dark' }} />
                                    {formData.date && remainingBooths !== null && (
                                        <p style={{
                                            fontSize: '0.85rem',
                                            marginTop: '0.5rem',
                                            color: remainingBooths === 0 ? '#ff4444' : 'var(--brand-green)',
                                            fontWeight: 500
                                        }}>
                                            {remainingBooths === 0 ? 'Fully Booked' : `Availability: ${remainingBooths} ${remainingBooths === 1 ? 'booth' : 'booths'} left`}
                                        </p>
                                    )}
                                    {formData.date && remainingBooths === 0 && (
                                        <div style={{
                                            marginTop: '0.5rem',
                                            padding: '0.75rem',
                                            background: 'rgba(255, 255, 255, 0.05)',
                                            borderLeft: '3px solid var(--brand-green)',
                                            fontSize: '0.9rem',
                                            color: '#ccc'
                                        }}>
                                            <strong>Note:</strong> We still have available tables for walk-in customers
                                        </div>
                                    )}
                                </div>

                                <div style={{ marginBottom: '1.5rem' }}>
                                    <label htmlFor="timeSlot">Time Slot</label>
                                    <div style={{ position: 'relative' }}>
                                        <input
                                            type="time"
                                            name="timeSlot"
                                            id="timeSlot"
                                            value={formData.timeSlot}
                                            required
                                            onChange={handleChange}
                                            style={{
                                                borderColor: timeError ? '#ff4444' : (formData.timeSlot && !timeError ? 'var(--brand-green)' : ''),
                                                colorScheme: 'dark'
                                            }}
                                        />
                                        {!formData.date && (
                                            <p className="text-muted" style={{ fontSize: '0.8rem', marginTop: '0.4rem' }}>
                                                Select a date first to see opening hours
                                            </p>
                                        )}
                                        {timeError && (
                                            <p style={{ color: '#ff4444', fontSize: '0.8rem', marginTop: '0.4rem' }}>
                                                {timeError}
                                            </p>
                                        )}
                                        {formData.date && !timeError && (
                                            <p className="text-muted" style={{ fontSize: '0.8rem', marginTop: '0.4rem' }}>
                                                Open: {
                                                    new Date(formData.date + 'T12:00:00').getDay() === 4 ? '5:30 PM - 10:00 PM' :
                                                        (new Date(formData.date + 'T12:00:00').getDay() === 5 || new Date(formData.date + 'T12:00:00').getDay() === 6) ? '5:30 PM - 12:30 AM' :
                                                            new Date(formData.date + 'T12:00:00').getDay() === 0 ? '2:00 PM - 8:00 PM' : ''
                                                }
                                            </p>
                                        )}
                                    </div>
                                </div>

                                <div style={{ marginBottom: '1.5rem' }}>
                                    <label htmlFor="guests">Number of Guests</label>
                                    <select name="guests" id="guests" value={formData.guests} onChange={handleChange} style={{
                                        width: '100%', padding: '1rem', background: 'var(--secondary)', border: '1px solid var(--accent)', color: 'var(--foreground)', borderRadius: 'var(--radius)'
                                    }}>
                                        {[4, 5, 6].map(num => (
                                            <option key={num} value={num}>{num} Guests</option>
                                        ))}
                                    </select>
                                </div>

                                <div style={{ marginBottom: '2rem' }}>
                                    <label htmlFor="notes">Additional Notes (Optional)</label>
                                    <textarea name="notes" id="notes" placeholder="Any special requests or notes..." value={formData.notes} rows={3} onChange={handleChange}></textarea>
                                </div>

                                <div style={{ display: 'flex', gap: '1rem', marginTop: '2rem' }}>
                                    <button
                                        type="submit"
                                        disabled={isDateFull || !!timeError || status === 'loading'}
                                        style={{
                                            flex: 2,
                                            padding: '1rem',
                                            background: (isDateFull || timeError) ? '#444' : 'var(--brand-green)',
                                            color: 'white',
                                            border: 'none',
                                            borderRadius: '4px',
                                            cursor: (isDateFull || timeError) ? 'not-allowed' : 'pointer',
                                            opacity: (isDateFull || timeError) ? 0.7 : 1,
                                            fontWeight: 'bold'
                                        }}
                                    >
                                        {status === 'loading' ? 'Processing...' : isDateFull ? 'Date Fully Booked' : timeError ? 'Invalid Time' : 'Pay $50 Deposit to Book'}
                                    </button>
                                    <button
                                        type="button"
                                        onClick={handleInquiry}
                                        disabled={isDateFull || !!timeError || status === 'loading'}
                                        style={{
                                            flex: 1,
                                            padding: '1rem',
                                            background: 'transparent',
                                            color: '#ccc',
                                            border: '1px solid #333',
                                            borderRadius: '4px',
                                            cursor: (isDateFull || timeError) ? 'not-allowed' : 'pointer',
                                            opacity: (isDateFull || timeError) ? 0.7 : 1,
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
