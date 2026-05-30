import { Injectable, Inject } from '@nestjs/common';
import { Pool } from 'pg';
import { DATABASE_POOL } from '../database/database.module';
import { AccessLog } from './access-log.entity';

@Injectable()
export class AccessLogsRepository {
  constructor(@Inject(DATABASE_POOL) private readonly pool: Pool) {}

  async create(
    memberId: number | null,
    result: 'granted' | 'denied',
  ): Promise<AccessLog> {
    const query = await this.pool.query<AccessLog>(
      `INSERT INTO access_logs (member_id, result)
       VALUES ($1, $2)
       RETURNING id, member_id, timestamp, result`,
      [memberId, result],
    );
    return query.rows[0];
  }
}
