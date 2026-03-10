import {
  Controller,
  Get,
  Post,
  Req,
  Res,
  UseGuards,
  Logger,
} from '@nestjs/common';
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
  private readonly logger = new Logger(AuthController.name);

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

    if (!req.user) {
      const message = req.authError ?? 'unauthorized';
      this.logger.warn(`Auth échouée : ${message}`);
      res.redirect(
        `${frontendUrl}/auth/callback?error=${encodeURIComponent(message)}`,
      );
      return;
    }

    const employee = req.user as Employee;
    this.logger.log(`Login réussi : ${employee.email}`);

    const { access_token } = await this.authService.login(employee);
    const encodedToken = encodeURIComponent(access_token);
    res.redirect(`${frontendUrl}/auth/callback?token=${encodedToken}`);
  }

  @Post('logout')
  logout(): { message: string } {
    return { message: 'Déconnecté avec succès' };
  }
}
