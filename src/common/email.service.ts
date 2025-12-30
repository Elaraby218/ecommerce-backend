import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';

@Injectable()
export class EmailService {
  private readonly logger = new Logger(EmailService.name);
  constructor(private config: ConfigService) {}

  async sendVerificationEmail(to: string, code: string) {
    const smtpEnabled = this.config.get('SMTP_ENABLED');
    const subject = 'Your verification code';
    const text = `Your verification code is: ${code}`;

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
          text,
        });
        this.logger.log(`Sent verification email to ${to}`);
        return;
      } catch (err) {
        this.logger.warn('nodemailer not available or send failed, falling back to console log', err?.message || err);
      }
    }

    // Fallback: log the message so devs can copy the code from logs
    this.logger.log(`Verification email to ${to}: ${text}`);
  }
}
