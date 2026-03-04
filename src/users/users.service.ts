import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { User } from './entities/user.entity';

//définir le type de données reçues depuis Google OAuth
interface GoogleProfile {
  googleId: string;
  email: string;
  firstName: string;
  lastName: string;
  picture: string;
}

@Injectable() //ce service peut etre injecté dans d'autres classes
export class UsersService {
  constructor(
    @InjectRepository(User)
    private usersRepository: Repository<User>, //la dépendance à utiliser dans le service
  ) {}

  async findOrCreate(profile: GoogleProfile): Promise<User> {
    //chercher si l'utilisateur existe déjà dans la DB selon googleId
    let user = await this.usersRepository.findOne({
      where: { googleId: profile.googleId },
    });
    //si l'utilisateur n'existe pas
    if (!user) {
      user = this.usersRepository.create(profile); //crée une instaance TypeORM du User, mais pas encore dans la DB
      await this.usersRepository.save(user); //insèrer l'utilisateur dans la DB*
      //await : fait que le code attend la fin d'enregistrement en base
    }
    return user;
  }

  async findById(id: number): Promise<User | null> {
    return this.usersRepository.findOne({ where: { id } });
  }
}
