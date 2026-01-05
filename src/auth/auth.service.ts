import {
  Injectable,
  UnauthorizedException,
  ConflictException,
  NotFoundException,
  BadRequestException,
} from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { PrismaService } from '../prisma/prisma.service';
import * as bcrypt from 'bcrypt';
import { RegisterDto } from './dto/register.dto';
import { LoginDto } from './dto/login.dto';
import { Role } from '@prisma/client';
import { EmailService } from '../common/email.service';

@Injectable()
export class AuthService {
  constructor(
    private prisma: PrismaService,
    private jwtService: JwtService,
    private emailService: EmailService,
  ) {}

  private generateCode(): string {
    return Math.floor(100000 + Math.random() * 900000).toString();
  }

  async validateUser(email: string, pass: string): Promise<any> {
    const user = await this.prisma.user.findUnique({ where: { email } });
    if (user && (await bcrypt.compare(pass, user.password_hash))) {
      // Check if suspended
      if (user.account_status === 'SUSPENDED') {
        throw new UnauthorizedException(
          'Account is suspended. Please contact support.',
        );
      }

      // eslint-disable-next-line @typescript-eslint/no-unused-vars
      const { password_hash, ...result } = user;
      return result;
    }
    return null;
  }

  async login(user: any) {
    const payload = {
      email: user.email,
      sub: user.id,
      role: user.role,
      token_version: user.token_version,
    };

    // Update last login
    await this.prisma.user.update({
      where: { id: user.id },
      data: { last_login_at: new Date() },
    });

    return {
      access_token: this.jwtService.sign(payload),
      user: {
        id: user.id,
        email: user.email,
        full_name: user.full_name,
        role: user.role,
      },
    };
  }

  async loginAdmin(user: any) {
    if (user.role !== Role.ADMIN) {
      throw new UnauthorizedException('Access denied. Admins only.');
    }
    return this.login(user); // Reuse login logic
  }

  async register(registerDto: RegisterDto) {
    const existing = await this.prisma.user.findUnique({
      where: { email: registerDto.email },
    });

    if (existing) {
      throw new ConflictException('Email already exists');
    }

    const password_hash = await bcrypt.hash(registerDto.password, 10);

    const user = await this.prisma.user.create({
      data: {
        email: registerDto.email,
        full_name: registerDto.fullName,
        password_hash,
        email_verified: false,
        phone_number: registerDto.phoneNumber ?? null,
      },
    });

    // generate code & expiry (15 minutes)
    const code = this.generateCode();
    const expiresAt = new Date(Date.now() + 15 * 60 * 1000);

    await this.prisma.user.update({
      where: { id: user.id },
      data: {
        email_verification_code: code,
        email_verification_expires_at: expiresAt,
      },
    });

    // send email
    await this.emailService.sendVerificationEmail(user.email, code);

    // send email already done above; refetch the full user record (omit password_hash)
    const fresh = await this.prisma.user.findUnique({ where: { id: user.id } });
    // eslint-disable-next-line @typescript-eslint/no-unused-vars
    const { password_hash: __, ...result } = fresh as any;
    return { message: 'Verification code sent to email', user: result };
  }

  async sendVerificationCode(email: string) {
    const user = await this.prisma.user.findUnique({ where: { email } });
    if (!user) throw new NotFoundException('User not found');
    if (user.email_verified) return { message: 'Email already verified' };

    const code = this.generateCode();
    const expiresAt = new Date(Date.now() + 15 * 60 * 1000);

    await this.prisma.user.update({
      where: { email },
      data: {
        email_verification_code: code,
        email_verification_expires_at: expiresAt,
      },
    });

    await this.emailService.sendVerificationEmail(email, code);
    return { message: 'Verification code sent' };
  }

  async verifyEmail(email: string, code: string) {
    const user = await this.prisma.user.findUnique({ where: { email } });
    if (!user) throw new NotFoundException('User not found');
    if (user.email_verified) return this.login(user);

    if (!user.email_verification_code || !user.email_verification_expires_at) {
      throw new BadRequestException(
        'No verification code found. Please request a new code.',
      );
    }

    if (user.email_verification_expires_at < new Date()) {
      throw new BadRequestException(
        'Verification code expired. Please request a new code.',
      );
    }

    if (user.email_verification_code !== code) {
      throw new BadRequestException('Invalid verification code');
    }

    // mark verified and clear code
    await this.prisma.user.update({
      where: { id: user.id },
      data: {
        email_verified: true,
        email_verification_code: null,
        email_verification_expires_at: null,
        last_login_at: new Date(),
      },
    });

    // return auth token and user info (complete login)
    const fresh = await this.prisma.user.findUnique({ where: { id: user.id } });
    return this.login(fresh);
  }

  async refreshToken(user: any) {
    // Determine the user's ID either from the decoded token payload or a direct user object
    const userId = user.id || user.sub;

    // Fetch latest user data including token_version
    const freshUser = await this.prisma.user.findUnique({
      where: { id: userId },
    });

    if (!freshUser) throw new UnauthorizedException('User not found');
    if (freshUser.account_status === 'SUSPENDED')
      throw new UnauthorizedException('Account suspended');

    // In a real refresh token scenario, we'd verify the refresh token version separately.
    // For this single-token flow (implicit refresh), we just re-issue if valid.

    const payload = {
      email: freshUser.email,
      sub: freshUser.id,
      role: freshUser.role,
      token_version: freshUser.token_version,
    };

    return {
      access_token: this.jwtService.sign(payload),
    };
  }

  async logout(userId: number) {
    // Stateless JWT means we can't truly "invalidate" without a blacklist.
    // However, if we wanted to force logout everywhere, we'd increment token_version.
    // For standard logout, we just tell the client to discard.
    // Here we return simple success.
    return { message: 'Logged out successfully' };
  }
}
