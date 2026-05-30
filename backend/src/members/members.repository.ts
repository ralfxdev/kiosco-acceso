import { Injectable, Inject } from '@nestjs/common';
import { Pool } from 'pg';
import { DATABASE_POOL } from '../database/database.module';
import { Member } from './member.entity';

@Injectable()
export class MembersRepository {
  constructor(@Inject(DATABASE_POOL) private readonly pool: Pool) {}

  async findByAccessCode(accessCode: string): Promise<Member | null> {
    const result = await this.pool.query<Member>(
      'SELECT id, name, access_code, status FROM members WHERE access_code = $1 LIMIT 1',
      [accessCode],
    );
    return result.rows[0] ?? null;
  }
}
