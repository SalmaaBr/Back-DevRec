import { Injectable, Logger, UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { Employee } from 'src/entreprise/entities/employee.entity';
import { UsersService } from '../users/users.service';

@Injectable()
export class AuthService {
  private readonly logger = new Logger(AuthService.name);
  constructor(
    private jwtService: JwtService,
    private usersService: UsersService,
  ) {}

  async login(employee: Employee): Promise<{ access_token: string }> {
    this.logger.log(`Login réussi : ${employee.email} (${employee.role})`);

    // Sauvegarde dans public.users
    await this.usersService.findOrCreate({
      email: employee.email,
      firstName: employee.firstName,
      lastName: employee.lastName,
      picture: employee.picture ?? '',
      role: employee.role,
    });

    const payload = {
      sub: employee.id,
      email: employee.email,
      role: employee.role,
      firstName: employee.firstName,
      lastName: employee.lastName,
      picture: employee.picture ?? '',
    };

    return { access_token: this.jwtService.sign(payload) };
  }
}
