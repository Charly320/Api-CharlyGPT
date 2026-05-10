import { IsNumber, IsString, IsNotEmpty } from 'class-validator';

export class SendMessageRequest {
  @IsNumber()
  @IsNotEmpty()
  usuarioId: number;

  @IsNumber()
  @IsNotEmpty()
  chatId: number;

  @IsString()
  @IsNotEmpty()
  mensaje: string;
}
