import {
  IsNotEmpty,
  IsOptional,
  IsString,
  IsUrl,
  MaxLength,
  MinLength,
} from 'class-validator';

export class BookmarkDTO {
  @IsString()
  @IsNotEmpty({ groups: ['create'] })
  @IsOptional({ groups: ['update'] })
  @MinLength(3)
  @MaxLength(60)
  title: string;

  @IsString()
  @IsNotEmpty({ groups: ['create'] })
  @IsOptional({ groups: ['update'] })
  @MinLength(3)
  @MaxLength(500)
  description: string;

  @IsString()
  @IsUrl()
  @IsOptional()
  link?: string;
}
