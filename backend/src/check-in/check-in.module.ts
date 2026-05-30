import { Module } from '@nestjs/common';
import { CheckInController } from './check-in.controller';
import { CheckInService } from './check-in.service';
import { MembersModule } from '../members/members.module';
import { AccessLogsModule } from '../access-logs/access-logs.module';

@Module({
  imports: [MembersModule, AccessLogsModule],
  controllers: [CheckInController],
  providers: [CheckInService],
})
export class CheckInModule {}
