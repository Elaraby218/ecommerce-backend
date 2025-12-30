import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';

@Injectable()
export class EmailService {
  private readonly logger = new Logger(EmailService.name);
  constructor(private config: ConfigService) {}

  async sendVerificationEmail(to: string, code: string) {
    const smtpEnabled = this.config.get('SMTP_ENABLED');
    const subject = 'Your verification code';
    if (smtpEnabled) {
      // Optional SMTP support: try to require nodemailer dynamically so projects without the dep still run
      try {
        // eslint-disable-next-line @typescript-eslint/no-var-requires
        const nodemailer = require('nodemailer');
        const transporter = nodemailer.createTransport({
          host: this.config.get('SMTP_HOST'),
          port: Number(this.config.get('SMTP_PORT') || 587),
          secure: this.config.get('SMTP_SECURE') === 'true',
          auth: {
            user: this.config.get('SMTP_USER'),
            pass: this.config.get('SMTP_PASS'),
          },
        });

        await transporter.sendMail({
          from: this.config.get('SMTP_FROM') || 'no-reply@example.com',
          to,
          subject,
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
        this.logger.log(`Sent verification email to ${to}`);
        return;
      } catch (err) {
        this.logger.warn(
          'nodemailer not available or send failed, falling back to console log',
          err?.message || err,
        );
      }
    }
  }
}
