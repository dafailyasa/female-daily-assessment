import {
  CanActivate,
  ExecutionContext,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { Messages, AuthTokenHeader } from '../constants/messages.constant';

@Injectable()
export class AuthGuard implements CanActivate {
  constructor(private readonly configService: ConfigService) {}

  canActivate(context: ExecutionContext): boolean {
    const request = context.switchToHttp().getRequest();
    const authHeader = request.headers[AuthTokenHeader];
    const validToken = this.configService.get<string>('authToken');

    if (!authHeader || authHeader !== validToken) {
      throw new UnauthorizedException(Messages.unauthorized);
    }

    return true;
  }
}