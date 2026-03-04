import { Injectable } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { User } from '../users/entities/user.entity';

@Injectable()
export class AuthService {
  //injection de dépendance
  //jwtService génère et signe les tokens JWT avec la clé secrète JWT_SECRET
  constructor(private jwtService: JwtService) {}

  login(user: User): { access_token: string } {
    //création du payload
    const payload = {
      sub: user.id,
      //les infos à inclure dans le token qui seront disponibles ensuite dans request.user via JwtStrategy
      email: user.email,
      role: user.role,
      firstName: user.firstName,
      lastName: user.lastName,
      picture: user.picture,
    };
    return { access_token: this.jwtService.sign(payload) };
    //génération du token via this.jwtService.sign(payload)
    //la clé JWT_SECRET est utilisée pour signer le JWT
    //Encode le payload et crée un token sécurisé
    //le JWT est renvoyé au client sous forme de access_token où il sera stocké par angular dans localStorage
  }
}
