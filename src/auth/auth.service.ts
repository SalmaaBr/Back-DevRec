import { Injectable, Logger } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { User } from './user.entity';

@Injectable()
export class AuthService {
  private readonly logger = new Logger(AuthService.name);

  constructor(
    private readonly jwtService: JwtService,
    @InjectRepository(User)
    private userRepo: Repository<User>,
  ) {}

  // SIGNUP
  async signup(firstName: string, lastName: string, email: string) {
    this.logger.log(`Signup attempt for email: ${email}`);

    const existing = await this.userRepo.findOne({ where: { email } });
    if (existing) {
      this.logger.warn(`Signup failed: user already exists for ${email}`);
      throw new Error('User already exists');
    }

    const user = this.userRepo.create({ firstName, lastName, email });
    const savedUser = await this.userRepo.save(user);

    this.logger.log(`User created with ID: ${savedUser.id}`);
    return savedUser;
  }

  // SIGNIN
  async signin(email: string) {
    this.logger.log(`Signin attempt for email: ${email}`);

    const user = await this.userRepo.findOne({ where: { email } });
    if (!user) {
      this.logger.warn(`Signin failed: user not found for ${email}`);
      throw new Error('User not found. Please signup.');
    }

    const token = this.generateToken(user);
    this.logger.log(`Token generated for user ID: ${user.id}`);
    return token;
  }

  generateToken(user: User) {
    const payload = { sub: user.id, username: user.email };
    const token = this.jwtService.sign(payload);
    this.logger.log(`JWT generated for user ID: ${user.id}`);
    return { access_token: token };
  }

  // GOOGLE LOGIN CHECK
  async validateGoogleUser(email: string, firstName: string, lastName: string) {
    this.logger.log(`Google login attempt for email: ${email}`);

    let user = await this.userRepo.findOne({ where: { email } });

    if (!user) {
      this.logger.log(`User not found, creating new one for ${email}`);
      user = this.userRepo.create({ email, firstName, lastName });
      user = await this.userRepo.save(user);
      this.logger.log(`User created with ID: ${user.id}`);
    } else {
      this.logger.log(`User found with ID: ${user.id}`);
    }

    const token = this.generateToken(user);
    this.logger.log(`Token generated for Google user ID: ${user.id}`);
    return token;
  }
}