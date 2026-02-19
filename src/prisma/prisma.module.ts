import { Global, Module } from '@nestjs/common';
import { PrismaService } from './prisma.service';

@Global() // Bu modülü diğer modüller tarafından kullanılabilir hale gelir.
@Module({
  providers: [PrismaService],
  exports: [PrismaService],
})
export class PrismaModule {}
