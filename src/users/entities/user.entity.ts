import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
} from 'typeorm';

export enum UserRole {
  DIRECTEUR_RH = 'ADMIN_RH',
  RECRUTEUR = 'TALENT_ACQUISITION',
  CONSULTANT = 'CONSULTANT',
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

  @Column({ name: 'is_activated', default: false })
  isActive: boolean;

  @CreateDateColumn()
  createdAt: Date;
}
