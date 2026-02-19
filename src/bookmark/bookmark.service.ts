import { BookmarkDTO } from './dto/bookmark.dto';
import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from 'src/prisma/prisma.service';
import { getBookmarkQueryDto } from './dto/get-bookmark-query.dto';

@Injectable()
export class BookmarkService {
  constructor(private prisma: PrismaService) {}

  async createBookmark(userId: number, dto: BookmarkDTO) {
    // prisma ile yeni bookmark oluştur
    const bookmark = await this.prisma.bookmark.create({
      data: {
        userId,
        ...dto,
      },
    });

    // controller'a return edilecek veri
    return { bookmark };
  }

  async findAllBookmarks(userId: number, queryParams: getBookmarkQueryDto) {
    const page = queryParams.page;
    const limit = queryParams.limit;
    const skip = (page - 1) * limit;

    const bookmarks = await this.prisma.bookmark.findMany({
      where: { userId },
      skip,
      take: limit,
      include: { user: { select: { firstName: true, lastName: true } } }, // mongoose'daki populate gibi referans alanını döndürür
    });

    return { page, limit, bookmarks };
  }

  async findOneBookmark(userId: number, bookmarkId: number) {
    // prisma ile bookmark ı al
    const bookmark = await this.prisma.bookmark.findUnique({
      where: { id: bookmarkId, userId }, // bookmarkId ve userId değerlerine göre bookmark al
      include: { user: { omit: { hash: true } } }, // kullanıcının şifresi hariç diğer değerleri istediğimiz için omit kullandık
    });

    if (!bookmark) {
      throw new NotFoundException('Bookmark bulunamadı');
    }

    return { bookmark };
  }

  async updateBookmark(userId: number, bookmarkId: number, dto: BookmarkDTO) {
    try {
      // prisma ile bookmark'a eriş
      const bookmark = await this.prisma.bookmark.update({
        where: { id: bookmarkId, userId },
        data: dto,
      });
      return { bookmark };
    } catch (error) {
      if (error.code === 'P2025') {
        throw new NotFoundException('Bookmark bulunamadı');
      }

      throw error;
    }
  }

  async deleteBookmark(userId: number, bookmarkId: number) {
    try {
      // prisma ile bookmark'ı sil
      const bookmark = await this.prisma.bookmark.delete({
        where: { id: bookmarkId, userId },
      });

      // controller'a gidecek cevabı return et
      return { bookmark };
    } catch (error) {
      if (error.code === 'P2025') {
        throw new NotFoundException('Bookmark bulunamadı');
      }

      throw error;
    }
  }
}
