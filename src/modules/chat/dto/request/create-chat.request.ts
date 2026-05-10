import { IsNumber, IsString, IsNotEmpty } from 'class-validator';

export class CreateChatRequest {
  @IsNumber()
  @IsNotEmpty()
  usuarioId: number;

  @IsString()
  @IsNotEmpty()
  titulo: string;
}
