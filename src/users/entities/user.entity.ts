import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
} from 'typeorm';

export enum UserRole {
  DIRECTEUR_RH = 'directeur_rh',
  RECRUTEUR = 'recruteur',
  CONSULTANT = 'consultant',
}

@Entity('users')
export class User {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ unique: true })
  googleId: string; //renvoyé par Google OAuth

  @Column({ unique: true })
  email: string;

  @Column()
  firstName: string;

  @Column()
  lastName: string;

  @Column({ nullable: true })
  picture: string;

  @Column({ type: 'enum', enum: UserRole, default: UserRole.RECRUTEUR })
  role: UserRole;

  @CreateDateColumn()
  createdAt: Date;
}
