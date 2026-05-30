import { Injectable, Logger } from '@nestjs/common';
import { MembersRepository } from '../members/members.repository';
import { AccessLogsRepository } from '../access-logs/access-logs.repository';

export interface CheckInResult {
  access: 'granted' | 'denied';
  message: string;
  member_name?: string;
}

@Injectable()
export class CheckInService {
  private readonly logger = new Logger(CheckInService.name);

  constructor(
    private readonly membersRepository: MembersRepository,
    private readonly accessLogsRepository: AccessLogsRepository,
  ) {}

  async processCheckIn(accessCode: string): Promise<CheckInResult> {
    const member = await this.membersRepository.findByAccessCode(accessCode);

    const isGranted = member !== null && member.status === 'active';
    const result = isGranted ? 'granted' : 'denied';

    await this.accessLogsRepository.create(member?.id ?? null, result);

    this.logger.log(
      `Check-in attempt | code: ${accessCode} | result: ${result}`,
    );

    if (isGranted) {
      return {
        access: 'granted',
        message: `Welcome, ${member.name}!`,
        member_name: member.name,
      };
    }

    if (member && member.status === 'inactive') {
      return {
        access: 'denied',
        message: 'Account is inactive. Please contact support.',
      };
    }

    return {
      access: 'denied',
      message: 'Invalid access code.',
    };
  }
}
