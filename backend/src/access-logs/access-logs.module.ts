import { Module } from '@nestjs/common';
import { AccessLogsRepository } from './access-logs.repository';

@Module({
  providers: [AccessLogsRepository],
  exports: [AccessLogsRepository],
})
export class AccessLogsModule {}
