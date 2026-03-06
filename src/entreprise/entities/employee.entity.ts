import { Entity, PrimaryGeneratedColumn, Column } from 'typeorm';

@Entity({ schema: 'enterprise', name: 'employees' })
export class Employee {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ unique: true })
  email: string;

  @Column({ name: 'first_name' })
  firstName: string;

  @Column({ name: 'last_name' })
  lastName: string;

  @Column()
  role: string;

  @Column({ name: 'is_activated', default: false })
  isActivated: boolean;

  @Column({ nullable: true })
  picture: string;
}
