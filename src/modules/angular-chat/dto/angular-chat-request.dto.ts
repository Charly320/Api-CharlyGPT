import { IsString, IsNotEmpty } from 'class-validator';

export class AngularChatRequestDto {
  @IsString()
  @IsNotEmpty()
  question: string;
}
