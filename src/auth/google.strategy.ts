import { Injectable } from '@nestjs/common';
import { PassportStrategy } from '@nestjs/passport';
import { Strategy, Profile, VerifyCallback } from 'passport-google-oauth20';
import { ConfigService } from '@nestjs/config';
import { UsersService } from '../users/users.service';

@Injectable()
export class GoogleStrategy extends PassportStrategy(Strategy, 'google') {
  constructor(
    //injection des dépendances
    configService: ConfigService, //pour récupérer les variables d'environnement(google_client_id..)
    private usersService: UsersService, //pour créer ou retrouver l'utilisateur dan la DB
  ) {
    super({
      //identifiants OAuth 2.0 de Google :clientID et clientSecret
      clientID: configService.getOrThrow<string>('GOOGLE_CLIENT_ID'),
      clientSecret: configService.getOrThrow<string>('GOOGLE_CLIENT_SECRET'),
      callbackURL: configService.getOrThrow<string>('GOOGLE_CALLBACK_URL'), //URL vers laquelle Google renvoie l'utilisateur après login
      scope: ['email', 'profile'], //les informations demandées à Google
    });
  }

  //méthode appelée automatiquement par Passport après que Google ait validé l'utilisateur
  async validate(
    accessToken: string,
    refreshToken: string,
    profile: Profile,
    done: VerifyCallback,
  ): Promise<void> {
    //extraction des infos
    const email = profile.emails?.[0]?.value;
    const picture = profile.photos?.[0]?.value ?? '';
    //vérification, si google ne renvoie pas d'email
    if (!email) {
      return done(new Error('Aucun email associé au compte Google'), undefined);
    }
    //création et récupération de l'utilisateur
    const user = await this.usersService.findOrCreate({
      googleId: profile.id,
      email,
      firstName: profile.name?.givenName ?? '', //si profile.name existe, prends givenName sinon renvoie undefined
      lastName: profile.name?.familyName ?? '',
      picture,
    });
    //retour à passport
    done(null, user);
  }
}
