import {
  Injectable,
  CanActivate,
  ExecutionContext,
  UnauthorizedException,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import type { Request } from 'express';

@Injectable()
export class ApiKeyGuard implements CanActivate {
  constructor(private readonly configService: ConfigService) {}

  canActivate(context: ExecutionContext): boolean {
    const request = context.switchToHttp().getRequest<Request>();

    // Obtener el header de forma segura usando request.get() (express)
    const providedKey = request.get('x-api-key') ?? request.get('X-API-KEY');

    // Fallback local si no existe API_KEY en el entorno
    const expectedKey =
      this.configService.get<string>('API_KEY') ?? 'TWFsZGl0bzMyMA==';

    if (!providedKey || providedKey !== expectedKey) {
      throw new UnauthorizedException('Invalid or missing API key');
    }

    return true;
  }
}
