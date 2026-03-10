import { Injectable, Logger } from '@nestjs/common';
import { PassportStrategy } from '@nestjs/passport';
import { Strategy, Profile, VerifyCallback } from 'passport-google-oauth20';
import { ConfigService } from '@nestjs/config';
import { EnterpriseService } from '../entreprise/entreprise.service';

export enum AuthError {
  NO_EMAIL = 'no_email',
  NOT_FOUND = 'not_found',
  INACTIVE = 'inactive',
  NOT_DEVOTEAM = 'not_devoteam',
}

@Injectable()
export class GoogleStrategy extends PassportStrategy(Strategy, 'google') {
  private readonly logger = new Logger(GoogleStrategy.name);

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
    _accessToken: string,
    _refreshToken: string,
    profile: Profile,
    done: VerifyCallback,
  ): Promise<void> {
    const email = profile.emails?.[0]?.value;
    const picture = profile.photos?.[0]?.value ?? '';

    if (!email) {
      return done(new Error(AuthError.NO_EMAIL), false);
    }

    // Vérif 1 : existe dans enterprise
    const employee = await this.enterpriseService.findByEmail(email);
    // if (!email.endsWith('@devoteam.com')) {
    //   return done(new Error(AuthError.NOT_DEVOTEAM), false);
    // }
    if (!employee) {
      return done(new Error(AuthError.NOT_FOUND), false);
    }

    // Vérif 2 : actif dans enterprise
    if (!employee.isActivated) {
      return done(new Error(AuthError.INACTIVE), false);
    }

    // Vérif 3 : actif dans users (contrôlé par ADMIN_RH)
    const platformUser = await this.enterpriseService.findPlatformUser(email);
    if (platformUser && !platformUser.isActivated) {
      this.logger.warn(`Compte inactif sur la plateforme : ${email}`);
      return done(new Error(AuthError.INACTIVE), false);
    }

    employee.picture = picture;
    await this.enterpriseService.updatePicture(employee.id, picture);

    done(null, employee);
  }
}
