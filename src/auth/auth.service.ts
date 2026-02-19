import {
  BadRequestException,
  ForbiddenException,
  Injectable,
} from '@nestjs/common';
import { PrismaService } from 'src/prisma/prisma.service';
import { LoginDTO, SignupDTO } from './dto/auth.dto';
import bcrypt from 'bcrypt';
import { JwtService } from '@nestjs/jwt';
import { ConfigService } from '@nestjs/config';

@Injectable()
export class AuthService {
  constructor(
    private prisma: PrismaService,
    private jwt: JwtService,
    private config: ConfigService,
  ) {}

  async signTokens(userId: number, email: string) {
    // token içeriğini tanımla
    const payload = {
      sub: userId,
      email,
    };

    // tokeni imzala
    const accessToken = await this.jwt.signAsync(payload, {
      expiresIn: '1d',
      secret: this.config.get('JWT_ACCESS_SECRET'),
    });

    // tokenları imzala
    const refreshToken = await this.jwt.signAsync(payload, {
      expiresIn: '7d',
      secret: this.config.get('JWT_REFRESH_SECRET'),
    });

    return { accessToken, refreshToken };
  }

  async signup(dto: SignupDTO) {
    try {
      // Şifreyi hashle
      const hashedPassword = bcrypt.hashSync(dto.password, 10);

      // kullanıcıyı vt kaydet
      const newUser = await this.prisma.user.create({
        data: {
          email: dto.email,
          firstName: dto.firstName,
          lastName: dto.lastName,
          hash: hashedPassword,
        },
      });

      // token oluştur
      const { accessToken, refreshToken } = await this.signTokens(
        newUser.id,
        newUser.email,
      );

      // kullanıcının şifresini temizle
      const { hash, ...user } = newUser;

      // kullanıcıyı döndür
      return { user, accessToken, refreshToken };
    } catch (err) {
      if (err.code === 'P2002') {
        throw new BadRequestException('Email adresi zaten kullanılıyor');
      }
      throw err;
    }
  }

  async login(dto: LoginDTO) {
    try {
      // kullanıcıyı veritabanında bul
      const user = await this.prisma.user.findUnique({
        where: { email: dto.email },
      });

      // kullanıcı yoksa hata fırlat
      if (!user) {
        throw new ForbiddenException('Giriş bilgileri hatalı');
      }

      // şifre kontrolü yap
      const isPasswordValid = bcrypt.compareSync(dto.password, user.hash);

      // şifre yanlışsa hata fırlat
      if (!isPasswordValid) {
        throw new ForbiddenException('Giriş bilgileri hatalı');
      }

      // token oluştur
      const { accessToken, refreshToken } = await this.signTokens(
        user.id,
        user.email,
      );

      // kullanıcı şifresini temizle
      const { hash, ...userWithoutHash } = user;

      // clienta cevap döndür
      return { user: userWithoutHash, accessToken, refreshToken };
    } catch (err) {
      throw err;
    }
  }
}
