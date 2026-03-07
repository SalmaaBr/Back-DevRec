import { Controller, Get, Post, Req, Res, UseGuards } from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';
import { ConfigService } from '@nestjs/config';
import { AuthService } from './auth.service';
import * as express from 'express';
import { Employee } from '../entreprise/entities/employee.entity';
import { GoogleCallbackGuard } from './google-callback.guard';
import { Request } from 'express';

interface AuthRequest extends Request {
  authError?: string;
}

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
  async googleCallback(
    @Req() req: AuthRequest,
    @Res() res: express.Response,
  ): Promise<void> {
    const frontendUrl = this.configService.getOrThrow<string>('FRONTEND_URL');

    console.log('req.user:', req.user);
    console.log('req.authError:', req.authError);

    if (!req.user) {
      const message = req.authError ?? 'unauthorized';
      console.log('Redirect avec error:', message);
      res.redirect(`${frontendUrl}/auth/callback?error=${message}`);
      return;
    }

    const employee = req.user as Employee;
    console.log(' Employee:', employee.email);

    const { access_token } = await this.authService.login(employee);
    const encodedToken = encodeURIComponent(access_token);
    console.log('Token généré:', access_token ? 'OUI' : 'NON');
    res.redirect(`${frontendUrl}/auth/callback?token=${encodedToken}`);
  }

  @Post('logout')
  logout(): { message: string } {
    return { message: 'Déconnecté avec succès' };
  }
}
