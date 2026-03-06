import { Module } from '@nestjs/common';
import { JwtModule } from '@nestjs/jwt';
import { PassportModule } from '@nestjs/passport';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { AuthService } from './auth.service';
import { AuthController } from './auth.controller';
import { GoogleStrategy } from './google.strategy';
import { JwtStrategy } from './jwt.strategy';
import { UsersModule } from '../users/users.module';
import { EnterpriseModule } from '../entreprise/entreprise.module';
import { GoogleCallbackGuard } from './google-callback.guard';

@Module({
  imports: [
    UsersModule,
    EnterpriseModule,
    PassportModule,
    ConfigModule,

    JwtModule.registerAsync({
      imports: [ConfigModule],
      inject: [ConfigService],

      useFactory: (config: ConfigService) => ({
        secret: config.get<string>('JWT_SECRET'),
        signOptions: {
          expiresIn: '24h',
        },
      }),
    }),
  ],

  controllers: [AuthController],

  providers: [AuthService, GoogleStrategy, JwtStrategy,GoogleCallbackGuard],
})
export class AuthModule {}
