import { Injectable, Logger } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { User, UserRole } from './entities/user.entity';

@Injectable()
export class UsersService {
  private readonly logger = new Logger(UsersService.name);

  constructor(
    @InjectRepository(User)
    private usersRepository: Repository<User>,
  ) {}

  async findOrCreate(data: {
    email: string;
    firstName: string;
    lastName: string;
    picture: string;
    role: string;
  }): Promise<User> {
    let user = await this.usersRepository.findOne({
      where: { email: data.email },
    });

    if (!user) {
      this.logger.log(`Création user plateforme : ${data.email}`);
      user = this.usersRepository.create({
        email: data.email,
        firstName: data.firstName,
        lastName: data.lastName,
        picture: data.picture,
        role: data.role as UserRole,
      });
    } else {
      this.logger.log(`Mise à jour user plateforme : ${data.email}`);
      user.picture = data.picture;
      user.role = data.role as UserRole;
    }

    return this.usersRepository.save(user);
  }

  async findById(id: number): Promise<User | null> {
    return this.usersRepository.findOne({ where: { id } });
  }

  async findByEmail(email: string): Promise<User | null> {
    return this.usersRepository.findOne({ where: { email } });
  }

  async updateRole(id: number, role: UserRole): Promise<User> {
    await this.usersRepository.update(id, { role });
    const updatedUser = await this.findById(id);
    if (!updatedUser) throw new Error('Utilisateur non trouvé !');
    return updatedUser;
  }
}
