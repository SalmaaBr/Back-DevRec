import { Injectable, UnauthorizedException } from '@nestjs/common';
import { PassportStrategy } from '@nestjs/passport';
import { Strategy, Profile, VerifyCallback } from 'passport-google-oauth20';
import { ConfigService } from '@nestjs/config';
import { EnterpriseService } from '../entreprise/entreprise.service';
@Injectable()
export class GoogleStrategy extends PassportStrategy(Strategy, 'google') {
  constructor(
    configService: ConfigService,
    private enterpriseService: EnterpriseService,
  ) {
    super({
      clientID: configService.getOrThrow<string>('GOOGLE_CLIENT_ID'),
      clientSecret: configService.getOrThrow<string>('GOOGLE_CLIENT_SECRET'),
      callbackURL: configService.getOrThrow<string>('GOOGLE_CALLBACK_URL'),
      scope: ['email', 'profile'],
      passReqToCallback: false,
    });
  }

  async validate(
    accessToken: string,
    refreshToken: string,
    profile: Profile,
    done: VerifyCallback,
  ): Promise<void> {
    const email = profile.emails?.[0]?.value;
    const picture = profile.photos?.[0]?.value ?? '';

    if (!email) {
      return done(new UnauthorizedException('no_email'), false);
    }

    const employee = await this.enterpriseService.findByEmail(email);

    if (!employee) {
      return done(new UnauthorizedException('not_found'), false);
    }

    if (!employee.isActivated) {
      return done(new UnauthorizedException('inactive'), false);
    }

    employee.picture = picture;
    await this.enterpriseService.updatePicture(employee.id, picture);

    done(null, employee);
  }
}
