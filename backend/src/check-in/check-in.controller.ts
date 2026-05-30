import {
  Controller,
  Post,
  Body,
  HttpCode,
  HttpStatus,
} from '@nestjs/common';
import { CheckInService } from './check-in.service';
import { CheckInDto } from './check-in.dto';

@Controller('api')
export class CheckInController {
  constructor(private readonly checkInService: CheckInService) {}

  @Post('check-in')
  @HttpCode(HttpStatus.OK)
  async checkIn(@Body() dto: CheckInDto) {
    const result = await this.checkInService.processCheckIn(dto.access_code);
    return result;
  }
}
