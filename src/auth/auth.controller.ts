import {
  Body,
  Controller,
  ForbiddenException,
  HttpCode,
  HttpStatus,
  Post,
  Req,
  UseGuards,
} from '@nestjs/common';
import { AuthService } from './auth.service';
import { LoginDTO, SignupDTO } from './dto/auth.dto';
import { AuthGuard } from '@nestjs/passport';
import type { Request } from 'express';

@Controller('auth')
export class AuthController {
  constructor(private readonly authService: AuthService) {}

  @HttpCode(HttpStatus.CREATED)
  @Post('signup')
  async signup(@Body() dto: SignupDTO) {
    const result = await this.authService.signup(dto);

    return {
      message: 'Kullanıcı başarıyla oluşturuldu',
      ...result,
    };
  }

  @HttpCode(HttpStatus.OK)
  @Post('login')
  async login(@Body() dto: LoginDTO) {
    const result = await this.authService.login(dto);

    return {
      message: 'Hesaba giriş yapıldı',
      ...result,
    };
  }

  @UseGuards(AuthGuard('jwt-access'))
  @HttpCode(HttpStatus.OK)
  @Post('logout')
  async logout() {
    return {
      message: 'Çıkış işlemi başarılı',
    };
  }

  // bu adrese istek atıldığında önce refresh tokeni geçerli mi kontrolü yapılacak
  @UseGuards(AuthGuard('jwt-refresh'))
  @HttpCode(HttpStatus.OK)
  @Post('refresh')
  async refresh(@Req() req: Request) {
    // istek atan kullanıcı bilgilerine eriş
    const user = req.user as { userId: number; email: string };

    // kullanıcıya erişilemezse hata döndür
    if (!user) {
      throw new ForbiddenException('Kullanıcı bulunamadı');
    }

    // kullanıcı tokenini yenile
    const tokens = await this.authService.signTokens(user.userId, user.email);

    return {
      message: 'Token yenilendi',
      ...tokens,
    };
  }
}
