import nodemailer from 'nodemailer';

const transporter = nodemailer.createTransport({
  service: 'gmail',
  auth: {
    user: process.env.SMTP_USER,
    pass: process.env.SMTP_PASSWORD,
  },
});

function formatTimeSlot(time: string | null | undefined): string {
  if (!time) return '';

  // If it's already in 12h format (contains AM/PM), return as is
  if (time.toLowerCase().includes('am') || time.toLowerCase().includes('pm')) {
    return time;
  }

  // Handle native time input format (HH:mm)
  const match = time.match(/^(\d{1,2}):(\d{2})$/);
  if (match) {
    let hours = parseInt(match[1]);
    const minutes = match[2];
    const ampm = hours >= 12 ? 'PM' : 'AM';
    hours = hours % 12;
    hours = hours ? hours : 12; // the hour '0' should be '12'
    return `${hours}:${minutes} ${ampm}`;
  }

  return time; // Fallback
}

export async function sendBookingEmail(booking: {
  name: string;
  email: string;
  type: string;
  date: Date;
  guests: number;
  timeSlot?: string | null;
}, isInquiry: boolean = false) {
  const { name, email, type, date, guests, timeSlot } = booking;
  const formattedDate = new Date(date).toLocaleDateString('en-AU', {
    day: '2-digit',
    month: 'long',
    year: 'numeric'
  });
  const adminEmail = 'ninz@mymarketingassistant.com.au';

  const displayTime = formatTimeSlot(timeSlot);
  const timeSlotDetail = displayTime ? `<p><strong>Time Slot:</strong> ${displayTime}</p>` : '';

  // Subject lines based on inquiry status
  const customerSubject = isInquiry
    ? `Inquiry Received: After Dark - ${type}`
    : `Booking Confirmation: After Dark - ${type}`;

  const adminSubject = isInquiry
    ? `NEW INQUIRY: ${type} - ${name}`
    : `NEW BOOKING: ${type} - ${name}`;

  // 1. Customer Email
  const customerMailOptions = {
    from: `"After Dark" <${process.env.SMTP_USER}>`,
    to: email,
    subject: customerSubject,
    html: `
      <div style="font-family: Arial, sans-serif; color: #333;">
        <h2 style="color: #000;">${isInquiry ? 'Thank You for Your Inquiry' : 'Booking Confirmation'}</h2>
        <p>Dear ${name},</p>
        <p>${isInquiry
        ? `We've received your inquiry for a <strong>${type}</strong> at After Dark.`
        : `Your request for a <strong>${type}</strong> at After Dark has been received!`
      }</p>
        <hr />
        <h3>Details:</h3>
        <p><strong>Type:</strong> ${type}</p>
        <p><strong>Date:</strong> ${formattedDate}</p>
        ${timeSlotDetail}
        <p><strong>Guests:</strong> ${guests}</p>
        <hr />
        <p>${isInquiry
        ? "Our team will review your request and get back to you shortly with more information."
        : "We'll be in touch shortly to finalize everything."
      }</p>
        <p>Best regards,<br />The After Dark Team</p>
      </div>
    `,
  };

  // 2. Admin Notification Email
  const adminMailOptions = {
    from: `"After Dark System" <${process.env.SMTP_USER}>`,
    to: adminEmail,
    subject: adminSubject,
    html: `
      <div style="font-family: Arial, sans-serif; color: #333;">
        <h2 style="color: ${isInquiry ? '#2196f3' : '#d32f2f'};">${isInquiry ? 'New Inquiry Received' : 'New Booking Received'}</h2>
        <p>A new ${isInquiry ? 'inquiry (no deposit)' : 'booking proposal'} has been submitted through the website.</p>
        <hr />
        <h3>Customer Details:</h3>
        <p><strong>Name:</strong> ${name}</p>
        <p><strong>Email:</strong> ${email}</p>
        <hr />
        <h3>Details:</h3>
        <p><strong>Type:</strong> ${type}</p>
        <p><strong>Date:</strong> ${formattedDate}</p>
        ${timeSlotDetail}
        <p><strong>Guests:</strong> ${guests}</p>
        ${isInquiry ? '<p style="color: #666; font-style: italic;">* No deposit requested for this inquiry.</p>' : ''}
        <hr />
        <p>Please log in to the dashboard to review this request.</p>
      </div>
    `,
  };

  try {
    // Send both emails
    await Promise.all([
      transporter.sendMail(customerMailOptions),
      transporter.sendMail(adminMailOptions),
    ]);
    console.log(`${isInquiry ? 'Inquiry' : 'Booking'} notifications sent to customer (${email}) and admin (${adminEmail})`);
  } catch (error: any) {
    console.error('CRITICAL: Error sending notifications:', error);
    if (error.response) console.error('SMTP Server Response:', error.response);
  }
}
