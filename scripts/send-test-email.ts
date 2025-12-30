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
  const text = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <title>Sportify Verification Code</title>
</head>
<body style="margin:0; padding:0; background-color:#f4f6f8; font-family: Arial, Helvetica, sans-serif;">
  <table width="100%" cellpadding="0" cellspacing="0">
    <tr>
      <td align="center" style="padding: 40px 0;">
        <table width="100%" max-width="500" cellpadding="0" cellspacing="0" style="background-color:#ffffff; border-radius:8px; padding:30px;">
          <tr>
            <td style="text-align:center;">
              <h2 style="margin:0 0 20px; color:#1f2937;">Sportify</h2>
            </td>
          </tr>
          <tr>
            <td style="color:#374151; font-size:14px; line-height:1.6;">
              <p style="margin:0 0 16px;">
                You’re almost there.
              </p>
              <p style="margin:0 0 24px;">
                Use the verification code below to complete your action on <strong>Sportify</strong>:
              </p>
              <div style="text-align:center; margin:30px 0;">
                <span style="display:inline-block; font-size:22px; letter-spacing:4px; padding:12px 24px; background-color:#f3f4f6; border-radius:6px; color:#111827; font-weight:bold;">
                  ${code}
                </span>
              </div>
              <p style="margin:24px 0 0; font-size:13px; color:#6b7280;">
                This code is valid for a limited time. If you didn’t request this, you can safely ignore this email.
              </p>
            </td>
          </tr>
          <tr>
            <td style="padding-top:30px; text-align:center; font-size:12px; color:#9ca3af;">
              Stay active,<br />
              <strong>Sportify Team</strong>
            </td>
          </tr>
        </table>
      </td>
    </tr>
  </table>
</body>
</html>
`;

  try {
    const info = await transporter.sendMail({
      from,
      to: target,
      subject,
      text,
      html: `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <title>Sportify Verification Code</title>
</head>
<body style="margin:0; padding:0; background-color:#f4f6f8; font-family: Arial, Helvetica, sans-serif;">
  <table width="100%" cellpadding="0" cellspacing="0">
    <tr>
      <td align="center" style="padding: 40px 0;">
        <table width="100%" max-width="500" cellpadding="0" cellspacing="0" style="background-color:#ffffff; border-radius:8px; padding:30px;">
          <tr>
            <td style="text-align:center;">
              <h2 style="margin:0 0 20px; color:#1f2937;">Sportify</h2>
            </td>
          </tr>
          <tr>
            <td style="color:#374151; font-size:14px; line-height:1.6;">
              <p style="margin:0 0 16px;">
                You’re almost there.
              </p>
              <p style="margin:0 0 24px;">
                Use the verification code below to complete your action on <strong>Sportify</strong>:
              </p>
              <div style="text-align:center; margin:30px 0;">
                <span style="display:inline-block; font-size:22px; letter-spacing:4px; padding:12px 24px; background-color:#f3f4f6; border-radius:6px; color:#111827; font-weight:bold;">
                  ${code}
                </span>
              </div>
              <p style="margin:24px 0 0; font-size:13px; color:#6b7280;">
                This code is valid for a limited time. If you didn’t request this, you can safely ignore this email.
              </p>
            </td>
          </tr>
          <tr>
            <td style="padding-top:30px; text-align:center; font-size:12px; color:#9ca3af;">
              Stay active,<br />
              <strong>Sportify Team</strong>
            </td>
          </tr>
        </table>
      </td>
    </tr>
  </table>
</body>
</html>
`,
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
