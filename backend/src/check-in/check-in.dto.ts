import { IsString, IsNotEmpty, MaxLength, Matches } from 'class-validator';

export class CheckInDto {
  @IsString()
  @IsNotEmpty({ message: 'access_code must not be empty' })
  @MaxLength(10, { message: 'access_code must not exceed 10 characters' })
  @Matches(/^[0-9]+$/, {
    message: 'access_code must contain only digits',
  })
  access_code: string;
}
