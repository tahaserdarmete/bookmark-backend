import { ExtractJwt, Strategy } from 'passport-jwt';
import { PassportStrategy } from '@nestjs/passport';
import { Injectable, UnauthorizedException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { PrismaService } from 'src/prisma/prisma.service';

@Injectable()
export class JwtAccessStrategy extends PassportStrategy(
  Strategy,
  'jwt-access',
) {
  constructor(
    config: ConfigService,
    private prisma: PrismaService,
  ) {
    super({
      // jwt tokenı isteğin neresinde olduğunu belirt
      jwtFromRequest: ExtractJwt.fromAuthHeaderAsBearerToken(),

      // tokenın süresi dolduysa hata fırlat
      ignoreExpiration: false,

      // tokenın secret key'i
      secretOrKey: config.get('JWT_ACCESS_SECRET') as string,
    });
  }

  // doğrulama işlemi tamamlandıktan sonra çalışan fonksiyon
  // fonksiyondan return edilen değer request.user'a atanır
  async validate(payload: any) {
    // kullanıcının id'sine göre vt'dan kullanıcıyı al
    const user = await this.prisma.user.findUnique({
      where: { id: payload.sub },
      omit: { hash: true },
    });

    // kullanıcı bulunamadıysa hata fırlat
    if (!user) {
      throw new UnauthorizedException('Kullanıcı bulunamadı');
    }
    return user;
  }
}
