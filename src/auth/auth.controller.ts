import { Controller, Get, Post, Req, Res, UseGuards } from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';
import { ConfigService } from '@nestjs/config';
import { AuthService } from './auth.service';
import * as express from 'express';
import { User } from '../users/entities/user.entity';

//toutes les routes commençant par /auth
@Controller('auth')
export class AuthController {
  constructor(
    private authService: AuthService,
    private configService: ConfigService,
  ) {}
  // /auth/google : redirige vers google
  @Get('google')
  @UseGuards(AuthGuard('google')) //utilise GoogleStrategy
  googleLogin(): void {
    //passport gère la redirection automatique vers google
  }

  // /auth/google/callback:  callback Google rappelle ici après consentement
  @Get('google/callback')
  @UseGuards(AuthGuard('google')) //passport appelle GoogleStrategy.validate() => req.user contient le user crée ou trouvé
  googleCallback(
    @Req() req: express.Request,
    @Res() res: express.Response,
  ): void {
    const user = req.user as User;
    const { access_token } = this.authService.login(user); //création du JWT signé
    const frontendUrl = this.configService.getOrThrow<string>('FRONTEND_URL');
    // Redirection vers Angular avec le token en query param(?token=)
    //angular peut le récupérer et le stocker dans localStorage pour les requetes suivantes
    res.redirect(`${frontendUrl}/auth/callback?token=${access_token}`);
  }
  // Logout côté serveur(stateless JWT)
  @Post('logout')
  logout(): { message: string } {
    return { message: 'Déconnecté avec succès' };
  }
}
