import { Module } from '@nestjs/common';
import { JwtModule } from '@nestjs/jwt';
import { PassportModule } from '@nestjs/passport';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { AuthService } from './auth.service';
import { AuthController } from './auth.controller';
import { GoogleStrategy } from './google.strategy';
import { JwtStrategy } from './jwt.strategy';
import { UsersModule } from '../users/users.module';

@Module({
  imports: [
    UsersModule, //permet d'accédder au UserService pour créer ou retrouver un utilisateur (GoogleStrategy et JwtSrategy en ont besoin)
    PassportModule, //fournit la base pour toutes les stratégies Passport(google, jwt), nécressaire pour @UserGuards
    ConfigModule, //pour récupérer les variables d'environnement(GOOGLE_CLIENT_ID, JWT_SECRET..)
    //créer et vérifier les tokens JWT
    JwtModule.registerAsync({
      imports: [ConfigModule],
      inject: [ConfigService],
      //fonction qui retourne l'objet de config pour le JWT
      useFactory: (config: ConfigService) => ({
        secret: config.get<string>('JWT_SECRET'), //clé secrète pour signer et vérifier les tokens
        signOptions: { expiresIn: '24h' }, //durée de vie du token
      }),
    }),
  ],
  //toutes les routes /auth/..(contient Google OAuth , callback et logout)
  controllers: [AuthController],
  //OAuthService : création du JWT
  //GoogleStrategy: Authentification Google
  //JwtStrategy : sécurisation des requetes avec JWT
  providers: [AuthService, GoogleStrategy, JwtStrategy],
})
export class AuthModule {}
