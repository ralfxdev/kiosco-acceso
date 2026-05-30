import { Test, TestingModule } from '@nestjs/testing';
import { AccessLogsRepository } from './access-logs.repository';
import { DATABASE_POOL } from '../database/database.module';

const mockPool = {
  query: jest.fn(),
};

describe('AccessLogsRepository', () => {
  let repository: AccessLogsRepository;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        AccessLogsRepository,
        { provide: DATABASE_POOL, useValue: mockPool },
      ],
    }).compile();

    repository = module.get<AccessLogsRepository>(AccessLogsRepository);
    jest.clearAllMocks();
  });

  it('should be defined', () => {
    expect(repository).toBeDefined();
  });

  describe('create', () => {
    it('should create an access log with a valid member_id', async () => {
      const mockAccessLog = {
        id: 1,
        member_id: 1,
        timestamp: new Date(),
        result: 'granted',
      };

      mockPool.query.mockResolvedValue({ rows: [mockAccessLog] });

      const result = await repository.create(1, 'granted');

      expect(result).toEqual(mockAccessLog);
      expect(mockPool.query).toHaveBeenCalledWith(
        `INSERT INTO access_logs (member_id, result)
       VALUES ($1, $2)
       RETURNING id, member_id, timestamp, result`,
        [1, 'granted'],
      );
    });

    it('should create an access log with null member_id', async () => {
      const mockAccessLog = {
        id: 2,
        member_id: null,
        timestamp: new Date(),
        result: 'denied',
      };

      mockPool.query.mockResolvedValue({ rows: [mockAccessLog] });

      const result = await repository.create(null, 'denied');

      expect(result).toEqual(mockAccessLog);
      expect(mockPool.query).toHaveBeenCalledWith(
        `INSERT INTO access_logs (member_id, result)
       VALUES ($1, $2)
       RETURNING id, member_id, timestamp, result`,
        [null, 'denied'],
      );
    });
  });
});
