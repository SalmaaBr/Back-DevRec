import { Controller, Get, Post, Req, Res, UseGuards } from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';
import { ConfigService } from '@nestjs/config';
import { AuthService } from './auth.service';
import * as express from 'express';
import { User } from '../users/entities/user.entity';

@Controller('auth')
export class AuthController {
  constructor(
    private authService: AuthService,
    private configService: ConfigService,
  ) {}
  // 1: redirige vers google
  @Get('google')
  @UseGuards(AuthGuard('google'))
  googleLogin(): void {
    //passport gère la redirection automatiquement
  }

  //2: Google rappelle ici après consentement
  @Get('google/callback')
  @UseGuards(AuthGuard('google'))
  googleCallback(
    @Req() req: express.Request,
    @Res() res: express.Response,
  ): void {
    const user = req.user as User;
    const { access_token } = this.authService.login(user);
    const frontendUrl = this.configService.getOrThrow<string>('FRONTEND_URL');
     // Redirige vers Angular avec le token en query param
    res.redirect(`${frontendUrl}/auth/callback?token=${access_token}`);
  }
  // Logout côté serveur(stateless JWT)
  @Post('logout')
  logout(): { message: string } {
    return { message: 'Déconnecté avec succès' };
  }
}
