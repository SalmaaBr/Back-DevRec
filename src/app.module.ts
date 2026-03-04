import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { UsersModule } from './users/users.module';
import { AuthModule } from './auth/auth.module';

@Module({
  imports: [
    // Charge .env et rend ConfigService disponible partout
    ConfigModule.forRoot({
      isGlobal: true,
      envFilePath: '.env',
    }),

    // Connexion DB avec variables du .env
    TypeOrmModule.forRootAsync({
      imports: [ConfigModule],
      inject: [ConfigService],
      //nest appelle cette fonction au démarrage, qui retourne un objet de configuration
      useFactory: (configService: ConfigService) => ({
        type: 'postgres',
        host: configService.get<string>('DATABASE_HOST') || 'localhost',
        port: configService.get<number>('DATABASE_PORT') || 5432,
        username: configService.get<string>('DATABASE_USER') || 'postgres',
        password: configService.get<string>('DATABASE_PASSWORD') || 'postgres',
        database: configService.get<string>('DATABASE_NAME') || 'recruitment_db',
        autoLoadEntities: true,
        synchronize: true, //en dev TypeORM crée les tables automatiquement
      }),
    }),

    UsersModule, //logique métier
    AuthModule, //login, JWT, GoogleOAuth
  ],
  controllers: [AppController], //gère les routes HTTP
  providers: [AppService], //logique métier
})
export class AppModule {}
