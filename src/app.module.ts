import { Module } from '@nestjs/common';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { AuthModule } from './auth/Auth.module';
import { User } from './auth/user.entity';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ConfigModule } from '@nestjs/config';


@Module({
  imports: [
        ConfigModule.forRoot({
      isGlobal: true, // rend les variables disponibles partout
    }),

      TypeOrmModule.forRoot({
      type: 'postgres',
      host: 'localhost',
      port: 5432,
      username: 'postgres',      // ton username PostgreSQL
      password: 'salma123',      // ton mot de passe
      database: 'DevRec',          // ta base de données
      entities: [User],
      synchronize: true,         // true en dev pour créer les tables automatiquement
    }),
    AuthModule],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}
