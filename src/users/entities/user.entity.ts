import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
} from 'typeorm';

export enum UserRole {
  ADMIN_RH = 'ADMIN_RH',
  TALENT_ACQUISITION = 'TALENT_ACQUISITION',
  CONSULTANT = 'CONSULTANT',
}

@Entity('users')
export class User {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ unique: true })
  email: string;

  @Column()
  firstName: string;

  @Column()
  lastName: string;

  @Column({ nullable: true })
  picture: string;

  @Column({
    type: 'enum',
    enum: UserRole,
    default: UserRole.TALENT_ACQUISITION,
  })
  role: UserRole;

  @Column({ name: 'is_activated', default: true })
  isActivated: boolean;

  @CreateDateColumn()
  createdAt: Date;

  @Column({ name: 'last_login', nullable: true })
  lastLogin: Date;
}
