import * as dotenv from 'dotenv';
import util from 'util';

dotenv.config();

async function main() {
  const target = process.argv[2] || 'mohtawaelaraby@gmail.com';
  console.log(`Sending test email to: ${target}`);

  const smtpEnabled = (process.env.SMTP_ENABLED || 'false').toLowerCase() === 'true';

  let nodemailer: any;
  try {
    // eslint-disable-next-line @typescript-eslint/no-var-requires
    nodemailer = require('nodemailer');
  } catch (err) {
    console.error('nodemailer is not installed. Install with: npm install nodemailer');
    console.error(err?.message || err);
    process.exitCode = 2;
    return;
  }

  const host = process.env.SMTP_HOST;
  const port = Number(process.env.SMTP_PORT || 587);
  const secure = (process.env.SMTP_SECURE || 'false') === 'true';
  const user = process.env.SMTP_USER;
  const pass = process.env.SMTP_PASS;
  const from = process.env.SMTP_FROM || `no-reply@example.com`;

  if (!smtpEnabled) {
    console.warn('Warning: SMTP_ENABLED is not true. The script will still attempt to send but provider may reject connection.');
  }

  if (!host) {
    console.error('SMTP_HOST is not set in the environment. Please set SMTP_HOST, SMTP_PORT, SMTP_USER, SMTP_PASS, and SMTP_FROM in your .env');
    process.exitCode = 3;
    return;
  }

  const transportOpts: any = {
    host,
    port,
    secure,
  };

  if (user) transportOpts.auth = { user, pass };

  const transporter = nodemailer.createTransport(transportOpts);

  try {
    console.log('Verifying SMTP connection...');
    await transporter.verify();
    console.log('SMTP connection OK');
  } catch (err) {
    console.error('SMTP verify failed:');
    console.error(util.inspect(err, { depth: 4 }));
    // Continue to attempt send so we can show the error from sendMail as well
  }

  const code = Math.floor(100000 + Math.random() * 900000).toString();
  const subject = 'Test verification email';
  const text = `This is a test message. Your code is: ${code}`;

  try {
    const info = await transporter.sendMail({
      from,
      to: target,
      subject,
      text,
      html: `<p>This is a test message.</p><p><strong>Code:</strong> ${code}</p>`,
    });

    console.log('Message sent successfully. Nodemailer response:');
    console.log(util.inspect(info, { depth: 4 }));
    console.log('If no email arrived, check provider dashboard, spam folder, and that the `SMTP_FROM` domain is verified.');
  } catch (err) {
    console.error('sendMail error:');
    console.error(util.inspect(err, { depth: 6 }));
    if (err && err.response) console.error('Provider response:', err.response.toString());
    process.exitCode = 4;
  }
}

main().catch((err) => {
  console.error('Unexpected error:');
  console.error(err);
  process.exitCode = 99;
});
