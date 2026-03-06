import { Injectable } from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';
import { ConfigService } from '@nestjs/config';

@Injectable()
export class GoogleCallbackGuard extends AuthGuard('google') {
  constructor(private configService: ConfigService) {
    super();
  }

  handleRequest<TUser = unknown>(
    err: Error | null,
    user: TUser | false,
    info: { message?: string } | undefined,
  ): TUser | null {
    // Ne pas lancer d'exception, laisser le controller gérer
    if (!user) return null;
    return user as TUser;
  }
}
