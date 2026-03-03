import { Controller, Get, Post, Body, Req, UseGuards, Res } from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';
import { AuthService } from './auth.service';
import type { Response } from 'express';

@Controller('auth')
export class AuthController {

  constructor(private readonly authService: AuthService) {}


  // GOOGLE
  @Get('google')
  @UseGuards(AuthGuard('google'))
  async googleAuth() {}

@Get('google/callback')
@UseGuards(AuthGuard('google'))
async googleAuthRedirect(@Req() req, @Res() res: Response) {

  const token = await this.authService.validateGoogleUser(
    req.user.email,
    req.user.firstName,
    req.user.lastName
  );

  return res.redirect(`http://localhost:4200/?token=${token.access_token}`);
}
}