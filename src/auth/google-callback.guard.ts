import { ExecutionContext, Injectable } from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';

interface RequestWithAuthError {
  authError?: string;
}

@Injectable()
export class GoogleCallbackGuard extends AuthGuard('google') {
  async canActivate(context: ExecutionContext): Promise<boolean> {
    const req = context.switchToHttp().getRequest<RequestWithAuthError>();

    try {
      const result = await super.canActivate(context);
      return result as boolean;
    } catch (err) {
      console.log(' canActivate caught error:', err);
      if (err instanceof Error) {
        req.authError = err.message;
      } else if (typeof err === 'string') {
        req.authError = err;
      }
      return true;
    }
  }

  handleRequest<TUser = unknown>(
    err: Error | null,
    user: TUser | false,
    _info: unknown,
    context: ExecutionContext,
  ): TUser | null {
    const req = context.switchToHttp().getRequest<RequestWithAuthError>();

    console.log(' handleRequest err:', err);
    console.log(' handleRequest user:', user);

    if (err) {
      req.authError = err instanceof Error ? err.message : String(err);
      return null;
    }

    if (!user) return null;
    return user as TUser;
  }
}