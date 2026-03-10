import { IsBoolean } from 'class-validator';

export class UpdateActivationDto {
  @IsBoolean({ message: 'isActivated doit être un booléen' })
  isActivated: boolean;
}
