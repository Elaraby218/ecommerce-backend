import { Injectable, UnauthorizedException, ConflictException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { PrismaService } from '../prisma/prisma.service';
import * as bcrypt from 'bcrypt';
import { RegisterDto } from './dto/register.dto';
import { LoginDto } from './dto/login.dto';
import { Role } from '@prisma/client';

@Injectable()
export class AuthService {
  constructor(
    private prisma: PrismaService,
    private jwtService: JwtService,
  ) {}

  async validateUser(email: string, pass: string): Promise<any> {
    const user = await this.prisma.user.findUnique({ where: { email } });
    if (user && (await bcrypt.compare(pass, user.password_hash))) {
      // Check if suspended
      if (user.account_status === 'SUSPENDED') {
        throw new UnauthorizedException('Account is suspended. Please contact support.');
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
      token_version: user.token_version 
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
      }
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
      },
    });

    // eslint-disable-next-line @typescript-eslint/no-unused-vars
    const { password_hash: _, ...result } = user;
    return result;
  }

  async refreshToken(user: any) {
    // Determine the user's ID either from the decoded token payload or a direct user object
    const userId = user.id || user.sub;
    
    // Fetch latest user data including token_version
    const freshUser = await this.prisma.user.findUnique({ where: { id: userId } });
    
    if (!freshUser) throw new UnauthorizedException('User not found');
    if (freshUser.account_status === 'SUSPENDED') throw new UnauthorizedException('Account suspended');

    // In a real refresh token scenario, we'd verify the refresh token version separately.
    // For this single-token flow (implicit refresh), we just re-issue if valid.
    
    const payload = { 
      email: freshUser.email, 
      sub: freshUser.id, 
      role: freshUser.role,
      token_version: freshUser.token_version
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
