'use client';

import FullCalendar from '@fullcalendar/react';
import dayGridPlugin from '@fullcalendar/daygrid';
import interactionPlugin from '@fullcalendar/interaction';
import { useState } from 'react';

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

interface CalendarViewProps {
    bookings: Booking[];
}

export default function CalendarView({ bookings }: CalendarViewProps) {
    const [selectedEvent, setSelectedEvent] = useState<Booking | null>(null);

    // Transform bookings into calendar events
    const events = bookings.map(booking => ({
        id: booking.id.toString(),
        title: `${booking.name} - ${booking.type}`,
        date: booking.date.split('T')[0], // Extract date only
        backgroundColor: getEventColor(booking.status),
        borderColor: getEventColor(booking.status),
        extendedProps: booking
    }));

    function getEventColor(status: string) {
        switch (status) {
            case 'CONFIRMED': return '#2a5a42';
            case 'COMPLETED': return '#444';
            case 'INQUIRY': return '#664400';
            default: return '#665500'; // PENDING
        }
    }

    const handleEventClick = (info: any) => {
        setSelectedEvent(info.event.extendedProps as Booking);
    };

    return (
        <div style={{ position: 'relative' }}>
            <div style={{
                background: '#111',
                borderRadius: '12px',
                border: '1px solid #222',
                padding: '1.5rem'
            }}>
                <FullCalendar
                    plugins={[dayGridPlugin, interactionPlugin]}
                    initialView="dayGridMonth"
                    events={events}
                    eventClick={handleEventClick}
                    height="auto"
                    headerToolbar={{
                        left: 'prev,next today',
                        center: 'title',
                        right: 'dayGridMonth,dayGridWeek'
                    }}
                    eventDisplay="block"
                    displayEventTime={false}
                />
            </div>

            {/* Event Details Modal */}
            {selectedEvent && (
                <div
                    onClick={() => setSelectedEvent(null)}
                    style={{
                        position: 'fixed',
                        top: 0,
                        left: 0,
                        right: 0,
                        bottom: 0,
                        background: 'rgba(0,0,0,0.8)',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        zIndex: 1000
                    }}
                >
                    <div
                        onClick={(e) => e.stopPropagation()}
                        style={{
                            background: '#1a1a1a',
                            border: '1px solid #333',
                            borderRadius: '12px',
                            padding: '2rem',
                            maxWidth: '500px',
                            width: '90%',
                            color: 'white'
                        }}
                    >
                        <h2 style={{ marginTop: 0, color: 'var(--brand-green)' }}>Booking Details</h2>

                        <div style={{ marginBottom: '1rem' }}>
                            <strong>Customer:</strong> {selectedEvent.name}
                        </div>
                        <div style={{ marginBottom: '1rem' }}>
                            <strong>Email:</strong> {selectedEvent.email}
                        </div>
                        <div style={{ marginBottom: '1rem' }}>
                            <strong>Phone:</strong> {selectedEvent.phone || 'N/A'}
                        </div>
                        <div style={{ marginBottom: '1rem' }}>
                            <strong>Type:</strong> {selectedEvent.type}
                        </div>
                        <div style={{ marginBottom: '1rem' }}>
                            <strong>Date:</strong> {new Date(selectedEvent.date).toLocaleDateString('en-AU')}
                        </div>
                        <div style={{ marginBottom: '1rem' }}>
                            <strong>Time:</strong> {selectedEvent.timeSlot || 'N/A'}
                        </div>
                        <div style={{ marginBottom: '1rem' }}>
                            <strong>Guests:</strong> {selectedEvent.guests}
                        </div>
                        <div style={{ marginBottom: '1rem' }}>
                            <strong>Status:</strong> <span style={{
                                padding: '0.3rem 0.6rem',
                                borderRadius: '4px',
                                background: getEventColor(selectedEvent.status),
                                fontSize: '0.85rem'
                            }}>{selectedEvent.status}</span>
                        </div>
                        {selectedEvent.notes && (
                            <div style={{ marginBottom: '1rem' }}>
                                <strong>Notes:</strong> {selectedEvent.notes}
                            </div>
                        )}
                        {selectedEvent.paymentId && (
                            <div style={{ marginBottom: '1rem', fontSize: '0.85rem', color: '#888' }}>
                                <strong>Payment ID:</strong> {selectedEvent.paymentId}
                            </div>
                        )}

                        <button
                            onClick={() => setSelectedEvent(null)}
                            style={{
                                marginTop: '1rem',
                                padding: '0.75rem 1.5rem',
                                background: 'var(--brand-green)',
                                border: 'none',
                                borderRadius: '8px',
                                color: 'white',
                                cursor: 'pointer',
                                width: '100%'
                            }}
                        >
                            Close
                        </button>
                    </div>
                </div>
            )}

            <style jsx global>{`
                .fc {
                    color: #ccc;
                }
                .fc .fc-button {
                    background: #2a5a42;
                    border-color: #2a5a42;
                    color: white;
                    text-transform: capitalize;
                }
                .fc .fc-button:hover {
                    background: #3a6a52;
                    border-color: #3a6a52;
                }
                .fc .fc-button-active {
                    background: #1a4a32 !important;
                    border-color: #1a4a32 !important;
                }
                .fc .fc-button:disabled {
                    opacity: 0.5;
                }
                .fc-theme-standard td,
                .fc-theme-standard th {
                    border-color: #222;
                }
                .fc-theme-standard .fc-scrollgrid {
                    border-color: #222;
                }
                .fc .fc-daygrid-day-number {
                    color: #888;
                }
                .fc .fc-col-header-cell-cushion {
                    color: #aaa;
                    text-transform: uppercase;
                    font-size: 0.75rem;
                    letter-spacing: 0.05em;
                }
                .fc .fc-daygrid-day.fc-day-today {
                    background: rgba(42, 90, 66, 0.1) !important;
                }
                .fc-event {
                    cursor: pointer;
                    font-size: 0.85rem;
                    padding: 2px 4px;
                }
                .fc-event:hover {
                    opacity: 0.8;
                }
            `}</style>
        </div>
    );
}
