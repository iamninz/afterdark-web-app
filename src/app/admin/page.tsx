'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import CalendarView from '@/components/CalendarView';

interface Booking {
    id: number;
    name: string;
    email: string;
    phone: string | null;
    type: string;
    date: string;
    guests: number;
    timeSlot: string | null;
    status: string;
    paymentId: string | null;
    notes: string | null;
    createdAt: string;
}

export default function AdminPage() {
    const [bookings, setBookings] = useState<Booking[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [viewMode, setViewMode] = useState<'table' | 'calendar'>('table');
    const router = useRouter();

    const fetchBookings = async () => {
        setLoading(true);
        try {
            const res = await fetch('/api/admin/bookings');
            if (res.ok) {
                const data = await res.json();
                setBookings(data);
            } else {
                setError('Failed to fetch bookings');
            }
        } catch (err) {
            setError('An error occurred');
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchBookings();
    }, []);

    const handleLogout = async () => {
        try {
            const res = await fetch('/api/admin/logout', { method: 'POST' });
            if (res.ok) {
                router.push('/admin/login');
            }
        } catch (err) {
            alert('Logout failed');
        }
    };

    const updateStatus = async (id: number, newStatus: string) => {
        try {
            const res = await fetch('/api/admin/bookings', {
                method: 'PATCH',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ id, status: newStatus })
            });
            if (res.ok) {
                setBookings(bookings.map(b => b.id === id ? { ...b, status: newStatus } : b));
            }
        } catch (err) {
            alert('Failed to update status');
        }
    };

    const deleteBooking = async (id: number) => {
        if (!confirm('Are you sure you want to delete this booking?')) return;

        try {
            const res = await fetch(`/api/admin/bookings?id=${id}`, {
                method: 'DELETE'
            });
            if (res.ok) {
                setBookings(bookings.filter(b => b.id !== id));
            }
        } catch (err) {
            alert('Failed to delete booking');
        }
    };

    const formatDate = (dateStr: string) => {
        return new Date(dateStr).toLocaleDateString('en-AU', {
            day: '2-digit',
            month: 'short',
            year: 'numeric'
        });
    };

    const getStatusStyle = (status: string) => {
        switch (status) {
            case 'CONFIRMED': return { background: '#2a5a42', color: '#8fbc8f' };
            case 'COMPLETED': return { background: '#333', color: '#888' };
            default: return { background: '#443300', color: '#ffcc00' };
        }
    };

    return (
        <main style={{ background: '#0a0a0a', minHeight: '100vh', color: 'white', padding: '2rem 5%' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '3rem' }}>
                <div>
                    <h1 style={{ fontSize: '2.5rem', margin: 0, letterSpacing: '-0.02em' }}>Admin Dashboard</h1>
                    <p style={{ color: '#888', marginTop: '0.5rem' }}>Management of Afterdark Bookings</p>
                </div>
                <div style={{ display: 'flex', gap: '1rem' }}>
                    <button
                        onClick={() => setViewMode('table')}
                        style={{
                            padding: '0.75rem 1.5rem',
                            background: viewMode === 'table' ? 'var(--brand-green)' : '#1a1a1a',
                            border: '1px solid ' + (viewMode === 'table' ? 'var(--brand-green)' : '#333'),
                            borderRadius: '8px',
                            color: viewMode === 'table' ? 'white' : '#ccc',
                            cursor: 'pointer',
                            fontSize: '0.9rem'
                        }}
                    >
                        Table View
                    </button>
                    <button
                        onClick={() => setViewMode('calendar')}
                        style={{
                            padding: '0.75rem 1.5rem',
                            background: viewMode === 'calendar' ? 'var(--brand-green)' : '#1a1a1a',
                            border: '1px solid ' + (viewMode === 'calendar' ? 'var(--brand-green)' : '#333'),
                            borderRadius: '8px',
                            color: viewMode === 'calendar' ? 'white' : '#ccc',
                            cursor: 'pointer',
                            fontSize: '0.9rem'
                        }}
                    >
                        Calendar View
                    </button>
                    <button onClick={handleLogout} style={{ padding: '0.75rem 1.5rem', background: '#331111', border: '1px solid #442222', borderRadius: '8px', color: '#ff6b6b', cursor: 'pointer', fontSize: '0.9rem' }}>
                        Logout
                    </button>
                    <button onClick={fetchBookings} style={{ padding: '0.75rem 1.5rem', background: '#1a1a1a', border: '1px solid #333', borderRadius: '8px', color: '#ccc', cursor: 'pointer' }}>
                        Refresh
                    </button>
                    <Link href="/" style={{ padding: '0.75rem 1.5rem', border: '1px solid #333', borderRadius: '8px', textDecoration: 'none', color: '#ccc', fontSize: '0.9rem' }}>
                        View Live Site
                    </Link>
                </div>
            </div>

            {loading ? (
                <div style={{ textAlign: 'center', padding: '4rem', color: '#888' }}>Loading bookings...</div>
            ) : error ? (
                <div style={{ textAlign: 'center', padding: '4rem', color: '#ff6b6b' }}>{error}</div>
            ) : viewMode === 'calendar' ? (
                <CalendarView bookings={bookings} />
            ) : (
                <div style={{ overflowX: 'auto', background: '#111', borderRadius: '12px', border: '1px solid #222' }}>
                    <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', minWidth: '1100px' }}>
                        <thead>
                            <tr style={{ borderBottom: '1px solid #222', color: '#888', fontSize: '0.85rem', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                                <th style={{ padding: '1.5rem' }}>Customer Details</th>
                                <th style={{ padding: '1.5rem' }}>Reservation</th>
                                <th style={{ padding: '1.5rem' }}>Date & Time</th>
                                <th style={{ padding: '1.5rem' }}>Payment Info</th>
                                <th style={{ padding: '1.5rem' }}>Status</th>
                                <th style={{ padding: '1.5rem' }}>Actions</th>
                            </tr>
                        </thead>
                        <tbody>
                            {bookings.map(booking => (
                                <tr key={booking.id} style={{ borderBottom: '1px solid #222', fontSize: '0.95rem', transition: 'background 0.2s' }}>
                                    <td style={{ padding: '1.5rem' }}>
                                        <div style={{ fontWeight: 'bold', fontSize: '1rem' }}>{booking.name}</div>
                                        <div style={{ fontSize: '0.8rem', color: '#aaa', marginTop: '0.2rem' }}>📧 {booking.email}</div>
                                        <div style={{ fontSize: '0.8rem', color: '#aaa', marginTop: '0.2rem' }}>📞 {booking.phone || 'No phone provided'}</div>
                                    </td>
                                    <td style={{ padding: '1.5rem' }}>
                                        <span style={{ fontSize: '0.85rem', padding: '0.3rem 0.6rem', border: '1px solid #333', borderRadius: '4px', background: '#1a1a1a', display: 'inline-block', marginBottom: '0.4rem' }}>
                                            {booking.type}
                                        </span>
                                        <div style={{ fontSize: '0.8rem', color: '#666' }}>{booking.guests} guests</div>
                                        {booking.notes && (
                                            <div style={{ marginTop: '0.5rem', padding: '0.5rem', background: '#1a1a1a', borderRadius: '4px', borderLeft: '2px solid var(--brand-green)', fontSize: '0.8rem', color: '#888' }}>
                                                "{booking.notes}"
                                            </div>
                                        )}
                                    </td>
                                    <td style={{ padding: '1.5rem' }}>
                                        <div style={{ fontWeight: 500 }}>{formatDate(booking.date)}</div>
                                        <div style={{ fontSize: '0.8rem', color: 'var(--brand-green)', marginTop: '0.2rem' }}>🕒 {booking.timeSlot || 'N/A'}</div>
                                    </td>
                                    <td style={{ padding: '1.5rem' }}>
                                        {booking.paymentId ? (
                                            <div>
                                                <div style={{ fontSize: '0.7rem', color: '#666', textTransform: 'uppercase' }}>Square Transaction</div>
                                                <div style={{ fontSize: '0.8rem', color: '#aaa', fontFamily: 'monospace', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', maxWidth: '150px' }} title={booking.paymentId}>
                                                    {booking.paymentId}
                                                </div>
                                            </div>
                                        ) : (
                                            <span style={{ color: '#444', fontSize: '0.8rem' }}>No payment ID</span>
                                        )}
                                    </td>
                                    <td style={{ padding: '1.5rem' }}>
                                        <span style={{
                                            padding: '0.4rem 0.8rem',
                                            borderRadius: '20px',
                                            fontSize: '0.75rem',
                                            fontWeight: 'bold',
                                            ...getStatusStyle(booking.status)
                                        }}>
                                            {booking.status}
                                        </span>
                                    </td>
                                    <td style={{ padding: '1.5rem' }}>
                                        <div style={{ display: 'flex', gap: '0.5rem' }}>
                                            {booking.status === 'PENDING' && (
                                                <button onClick={() => updateStatus(booking.id, 'CONFIRMED')} style={{ padding: '0.5rem', background: '#2a5a42', border: 'none', borderRadius: '4px', color: 'white', cursor: 'pointer', fontSize: '0.85rem' }}>
                                                    Confirm
                                                </button>
                                            )}
                                            {booking.status === 'CONFIRMED' && (
                                                <button onClick={() => updateStatus(booking.id, 'COMPLETED')} style={{ padding: '0.5rem', background: '#333', border: 'none', borderRadius: '4px', color: 'white', cursor: 'pointer', fontSize: '0.85rem' }}>
                                                    Complete
                                                </button>
                                            )}
                                            <button onClick={() => deleteBooking(booking.id)} style={{ padding: '0.5rem', background: 'transparent', border: '1px solid #442222', borderRadius: '4px', color: '#ff6b6b', cursor: 'pointer', fontSize: '0.85rem' }}>
                                                Delete
                                            </button>
                                        </div>
                                    </td>
                                </tr>
                            ))}
                            {bookings.length === 0 && (
                                <tr>
                                    <td colSpan={6} style={{ padding: '4rem', textAlign: 'center', color: '#666' }}>No bookings found</td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                </div>
            )}
        </main>
    );
}
