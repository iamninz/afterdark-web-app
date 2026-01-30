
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
        let value = (match[2] || '').trim();
        if (value.startsWith('"') && value.endsWith('"')) value = value.slice(1, -1);
        env[match[1]] = value;
    }
});

async function test(host, port, secure) {
    const user = env.SMTP_USER;
    const pass = env.SMTP_PASSWORD;
    console.log(`Testing ${host}:${port} (secure: ${secure})...`);

    const transporter = nodemailer.createTransport({
        host, port, secure,
        auth: { user, pass },
        timeout: 5000
    });

    try {
        await transporter.verify();
        console.log(`✅ SUCCESS: ${host}:${port}`);
        return true;
    } catch (err) {
        console.log(`❌ FAIL: ${host}:${port} - ${err.message}`);
        return false;
    }
}

async function run() {
    const domain = env.SMTP_USER.split('@')[1];
    const hosts = [
        'smtp.gmail.com',
        'mail.' + domain,
        'mail.beanstalker.com.au'
    ];

    for (const host of hosts) {
        await test(host, 465, true);
        await test(host, 587, false);
    }
}

run();
