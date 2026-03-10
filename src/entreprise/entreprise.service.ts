import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Employee } from './entities/employee.entity';
import { UsersService } from '../users/users.service';

@Injectable()
export class EnterpriseService {
  constructor(
    @InjectRepository(Employee)
    private employeeRepository: Repository<Employee>,
    private usersService: UsersService,
  ) {}

  async findByEmail(email: string): Promise<Employee | null> {
    return this.employeeRepository.findOne({ where: { email } });
  }
  async updatePicture(id: number, picture: string): Promise<void> {
    await this.employeeRepository.update(id, { picture });
  }
  async findPlatformUser(email: string) {
    return this.usersService.findByEmail(email);
  }
}
