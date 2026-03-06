import { Injectable, Logger, UnauthorizedException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { User, UserRole } from './entities/user.entity';

interface GoogleProfile {
  googleId: string;
  email: string;
  firstName: string;
  lastName: string;
  picture: string;
}

@Injectable()
export class UsersService {
  private readonly logger = new Logger(UsersService.name);

  constructor(
    @InjectRepository(User)
    private usersRepository: Repository<User>,
  ) {}

  /*async findOrCreate(profile: GoogleProfile): Promise<User> {
    let user = await this.usersRepository.findOne({
      where: { googleId: profile.googleId },
    });

    if (!user) {
      this.logger.log(`Nouvel utilisateur créé : ${profile.email}`);
      user = this.usersRepository.create(profile);
      await this.usersRepository.save(user);
    }

    return user;
  }*/

  async findById(id: number): Promise<User | null> {
    return this.usersRepository.findOne({ where: { id } });
  }

  async findByEmail(email: string): Promise<User | null> {
    return this.usersRepository.findOne({ where: { email } });
  }
  /*async updateRole(id: number, role: UserRole): Promise<User> {
    await this.usersRepository.update(id, { role });
    const updatedUser = await this.findById(id);
    if (!updatedUser) throw new Error('User not found');
    return updatedUser;
  }*/
}
