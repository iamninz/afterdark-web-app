
const nodemailer = require('nodemailer');
const fs = require('fs');
const path = require('path');

// Manually parse .env
const envPath = path.join(__dirname, '..', '.env');
const envContent = fs.readFileSync(envPath, 'utf8');
const env = {};
envContent.split('\n').forEach(line => {
    const match = line.match(/^\s*([\w.-]+)\s*=\s*(.*)?\s*$/);
    if (match) {
        let value = match[2] || '';
        if (value.startsWith('"') && value.endsWith('"')) value = value.slice(1, -1);
        env[match[1]] = value;
    }
});

async function testMail() {
    const user = env.SMTP_USER;
    const pass = env.SMTP_PASSWORD;

    console.log('Testing Gmail Service for:', user);

    const transporter = nodemailer.createTransport({
        service: 'gmail',
        auth: { user, pass },
        logger: true,
        debug: true
    });

    try {
        console.log('Verifying connection...');
        await transporter.verify();
        console.log('✅ Gmail service verification successful!');

        // Attempt to send a test email to the user themselves
        /*
        console.log('Sending test email...');
        await transporter.sendMail({
          from: user,
          to: user,
          subject: 'SMTP Test - After Dark',
          text: 'This is a test email to verify SMTP settings.'
        });
        console.log('✅ Test email sent successfully!');
        */
    } catch (error) {
        console.error('❌ Gmail service verification failed:', error.message);
        if (error.response) console.error('Response:', error.response);
    }
}

testMail();
