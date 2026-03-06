import { Injectable, Logger, UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { Employee } from 'src/entreprise/entities/employee.entity';

@Injectable()
export class AuthService {
  private readonly logger = new Logger(AuthService.name);
  constructor(private jwtService: JwtService) {}

  login(employe: Employee): { access_token: string } {
    // Vérification mail Devoteam
    // if (!employe.email.endsWith('@devoteam.com')) {
    //   this.logger.warn('Accès refusé : email non Devoteam ! _> ${employe.email}');
    //   throw new UnauthorizedException('Accès réservé aux emails Devoteam');
    // }

    // Vérification statut actif
    if (!employe.isActivated) {
      this.logger.warn(`Accès refusé : compte inactif → ${employe.email}`);
      throw new UnauthorizedException(
        "Votre compte est inactif, contactez l'administrateur",
      );
    }

    this.logger.log(`Login réussi pour : ${employe.email} (${employe.role})`);

    const payload = {
      sub: employe.id,
      email: employe.email,
      role: employe.role,
      firstName: employe.firstName,
      lastName: employe.lastName,
      picture: employe.picture,
    };
    return { access_token: this.jwtService.sign(payload) };
  }
}
