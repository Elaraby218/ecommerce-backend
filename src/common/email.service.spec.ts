import { Test, TestingModule } from '@nestjs/testing';
import { ConfigModule } from '@nestjs/config';
import { EmailService } from './email.service';

describe('EmailService manual test', () => {
  let service: EmailService;

  beforeAll(async () => {
    const module: TestingModule = await Test.createTestingModule({
      imports: [ConfigModule.forRoot({ isGlobal: true })],
      providers: [EmailService],
    }).compile();

    service = module.get<EmailService>(EmailService);
  });

  it('sends verification email to mohtawaelaraby@gmail.com', async () => {
    // Increase timeout for network deliveries
    jest.setTimeout(30000);

    const target = 'mohtawaelaraby@gmail.com';
    const code = '123456';

    // This test will attempt to send via SMTP when SMTP_ENABLED=true and configured.
    // Otherwise EmailService falls back to a console log (no-op for delivery).
    await expect(
      service.sendVerificationEmail(target, code),
    ).resolves.not.toThrow();
  });
});
