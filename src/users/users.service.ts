import { Injectable, Logger, NotFoundException } from '@nestjs/common';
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
  async findAll(): Promise<User[]> {
    return this.usersRepository.find({ order: { createdAt: 'ASC' } });
  }

  async findOrCreate(data: {
    email: string;
    firstName: string;
    lastName: string;
    picture: string;
    role: string;
    isActivated: boolean;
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
        isActivated: data.isActivated,
        lastLogin: new Date(),
      });
    } else {
      this.logger.log(`Mise à jour user plateforme : ${data.email}`);
      user.picture = data.picture;
      user.lastLogin = new Date();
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
    const user = await this.findById(id);
    if (!user) throw new NotFoundException('Utilisateur non trouvé');
    user.role = role;
    return this.usersRepository.save(user);
  }

  async updateActivation(id: number, isActivated: boolean): Promise<User> {
    const user = await this.findById(id);
    if (!user) throw new NotFoundException('Utilisateur non trouvé');
    user.isActivated = isActivated;
    return this.usersRepository.save(user);
  }

  async deleteUser(id: number): Promise<void> {
    const user = await this.findById(id);
    if (!user) throw new NotFoundException('Utilisateur non trouvé');
    await this.usersRepository.remove(user);
  }
}
