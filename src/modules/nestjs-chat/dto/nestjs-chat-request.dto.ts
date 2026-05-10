import { IsString, IsNotEmpty } from 'class-validator';

export class NestjsChatRequestDto {
  @IsString()
  @IsNotEmpty()
  question: string;
}
