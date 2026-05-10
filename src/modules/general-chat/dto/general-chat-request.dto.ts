import { IsString, IsNotEmpty } from 'class-validator';

export class GeneralChatRequestDto {
  @IsString()
  @IsNotEmpty()
  question: string;
}
