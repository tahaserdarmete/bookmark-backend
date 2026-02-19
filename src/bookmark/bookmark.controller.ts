import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  ParseIntPipe,
  Patch,
  Post,
  Query,
  UseGuards,
  UsePipes,
  ValidationPipe,
} from '@nestjs/common';
import { BookmarkService } from './bookmark.service';
import { AuthGuard } from '@nestjs/passport';
import { BookmarkDTO } from './dto/bookmark.dto';
import User from 'src/auth/decorator/user.decorator';
import { getBookmarkQueryDto } from './dto/get-bookmark-query.dto';

// bu controller içerisindeki tüm endpointlere gelen isteklerde önce access token kontrol edilecek
@UseGuards(AuthGuard('jwt-access'))
@Controller('bookmark')
export class BookmarkController {
  constructor(private bookmarkService: BookmarkService) {}

  // bookmark oluşturma
  @UsePipes(new ValidationPipe({ groups: ['create'], always: true }))
  @Post()
  async create(@Body() dto: BookmarkDTO, @User('id') userId: number) {
    // servis katmanında yeni bookmark oluştur
    const result = await this.bookmarkService.createBookmark(userId, dto);

    // client'a gidecek cevabı return et
    return {
      message: 'Bookmark oluşturuldu',
      ...result,
    };
  }

  // bookmark listesi
  @Get()
  async findAll(
    @User('id') userId: number,
    @Query() queryParams: getBookmarkQueryDto,
  ) {
    // servis katmanında bookmarrk listesini al
    const result = await this.bookmarkService.findAllBookmarks(
      userId,
      queryParams,
    );

    // client'a gidecek cevabı return et
    return {
      message: 'Bookmark Listesi',
      ...result,
    };
  }

  //bookmark detayı
  @Get(':id')
  async findOne(
    @User('id') userId: number,
    @Param('id', ParseIntPipe) bookmarkId: number,
  ) {
    const result = await this.bookmarkService.findOneBookmark(
      userId,
      bookmarkId,
    );

    return {
      message: 'Bookmark Detayı',
      ...result,
    };
  }

  // bookmark'ı güncelle
  @UsePipes(new ValidationPipe({ groups: ['update'], always: true }))
  @Patch(':id')
  async update(
    @User('id') userId: number,
    @Param('id', ParseIntPipe) bookmarkId: number,
    @Body() dto: BookmarkDTO,
  ) {
    //servis katmanında bookmarkı güncelle
    const result = await this.bookmarkService.updateBookmark(
      userId,
      bookmarkId,
      dto,
    );

    // client'a cevap döndür
    return {
      message: 'Bookmark güncellendi',
      ...result,
    };
  }

  // bookmark'ı sil
  @HttpCode(HttpStatus.NO_CONTENT)
  @Delete(':id')
  async delete(
    @User('id') userId: number,
    @Param('id', ParseIntPipe) bookmarkId: number,
  ) {
    // servis katmanında bookmark ı sil
    const result = await this.bookmarkService.deleteBookmark(
      userId,
      bookmarkId,
    );

    return { message: 'Bookmark silindi', ...result };
  }
}
