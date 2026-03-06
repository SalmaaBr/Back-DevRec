import { Controller, Get, Post, Req, Res, UseGuards } from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';
import { ConfigService } from '@nestjs/config';
import { AuthService } from './auth.service';
import * as express from 'express';
import { Employee } from '../entreprise/entities/employee.entity';
import { GoogleCallbackGuard } from './google-callback.guard';

@Controller('auth')
export class AuthController {
  constructor(
    private authService: AuthService,
    private configService: ConfigService,
  ) {}

  @Get('google')
  @UseGuards(AuthGuard('google'))
  googleLogin(): void {}

  @Get('google/callback')
  @UseGuards(GoogleCallbackGuard)
  googleCallback(
    @Req() req: express.Request,
    @Res() res: express.Response,
  ): void {
    const frontendUrl = this.configService.getOrThrow<string>('FRONTEND_URL');

    if (!req.user) {
      const message =(req as any).authError ?? 'Votre compte ne dispose pas des autorisations nécessaires pour accéder à l’application !';
      res.redirect(`${frontendUrl}/auth/callback?error=${message}`);
      return;
    }

    const employee = req.user as Employee;
    const { access_token } = this.authService.login(employee);
    res.redirect(`${frontendUrl}/auth/callback?token=${access_token}`);
  }

  @Post('logout')
  logout(): { message: string } {
    return { message: 'Déconnecté avec succès' };
  }
}
