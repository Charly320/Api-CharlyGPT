import { IsString, IsNotEmpty } from 'class-validator';

export class OracleSqlChatRequestDto {
  @IsString()
  @IsNotEmpty()
  question: string;
}
