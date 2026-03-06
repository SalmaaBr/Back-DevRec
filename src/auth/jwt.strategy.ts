import { Injectable, UnauthorizedException } from '@nestjs/common';
import { PassportStrategy } from '@nestjs/passport';
import { ExtractJwt, Strategy } from 'passport-jwt';
import { ConfigService } from '@nestjs/config';
import { UsersService } from '../users/users.service';

@Injectable()
export class JwtStrategy extends PassportStrategy(Strategy, 'jwt') {
  constructor(
    configService: ConfigService, //récupèrer les variables de .env
    private usersService: UsersService, //trouver le user en BD grace à son ID
  ) {
    //configuration de la stratégie
    super({
      //indiquer où trouver le token dans la requete
      jwtFromRequest: ExtractJwt.fromAuthHeaderAsBearerToken(),
      //vérifie que le token n'est pas expiré sinon échec
      ignoreExpiration: false,
      //clé secrète utilisée pour signer et vérifier le JWT et qui doit etre identique à celle utilisée pour créer le JWT
      secretOrKey: configService.getOrThrow<string>('JWT_SECRET'),
    });
  }
  //méthode pour vérifier l'utilisateur et retourne l'objet pour request.user
  async validate(payload: { sub: number; email: string; role: string }) {
    //vérifier si l'utilisateur existe encore dans la BD
    const user = await this.usersService.findById(payload.sub);
    //si l'utilisateur a été supprimé , on rejette l'accès
    if (!user) throw new UnauthorizedException();
    //attacher l'objet user à request.user
    //ensuite, les controllers peuvent l'utiliser pour vérifier les roles ou récupérer les infos
    if (!user.isActive) throw new UnauthorizedException('Compte inactif');
    return user;
  }
}
