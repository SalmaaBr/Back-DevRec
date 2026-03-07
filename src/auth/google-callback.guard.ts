import { ExecutionContext, Injectable } from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';
import { Request } from 'express';

@Injectable()
export class GoogleCallbackGuard extends AuthGuard('google') {
  async canActivate(context: ExecutionContext): Promise<boolean> {
    const req = context
      .switchToHttp()
      .getRequest<Request & { authError?: string }>();
    try {
      const result = await super.canActivate(context);
      return result as boolean;
    } catch (err) {
      console.log(' canActivate caught error:', err);
      if (err instanceof Error) {
        req.authError = err.message;
      }
      return true;
    }
  }

  handleRequest<TUser = unknown>(
    err: Error | null,
    user: TUser | false,
    info: { message?: string } | undefined,
  ): TUser | null {
    console.log(' handleRequest err:', err?.message);
    console.log(' handleRequest user:', user);

    if (err) return null;
    if (!user) return null;
    return user as TUser;
  }
}
