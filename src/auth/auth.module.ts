import { Module } from '@nestjs/common';
import { AuthController } from './auth.controller';
import { AuthService } from './auth.service';
import { JwtModule } from '@nestjs/jwt';
import { PassportModule } from '@nestjs/passport';
import { JwtRefreshStrategy } from './strategy/jwt-refresh.strategy';
import { JwtAccessStrategy } from './strategy/jwt-access.strategy';

@Module({
  // dışarıdan gelen verileri import etmeye yarar
  imports: [JwtModule.register({}), PassportModule.register({})],
  // servisleri export ediyoruz
  providers: [AuthService, JwtRefreshStrategy, JwtAccessStrategy],
  // controllerları export ediyoruz
  controllers: [AuthController],
})
export class AuthModule {}
