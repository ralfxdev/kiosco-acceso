import { Test, TestingModule } from '@nestjs/testing';
import { MembersRepository } from './members.repository';
import { DATABASE_POOL } from '../database/database.module';

const mockPool = {
  query: jest.fn(),
};

describe('MembersRepository', () => {
  let repository: MembersRepository;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        MembersRepository,
        { provide: DATABASE_POOL, useValue: mockPool },
      ],
    }).compile();

    repository = module.get<MembersRepository>(MembersRepository);
    jest.clearAllMocks();
  });

  it('should be defined', () => {
    expect(repository).toBeDefined();
  });

  describe('findByAccessCode', () => {
    it('should return a member when access code is found', async () => {
      const mockMember = {
        id: 1,
        name: 'John Doe',
        access_code: '123456',
        status: 'active',
      };

      mockPool.query.mockResolvedValue({ rows: [mockMember] });

      const result = await repository.findByAccessCode('123456');

      expect(result).toEqual(mockMember);
      expect(mockPool.query).toHaveBeenCalledWith(
        'SELECT id, name, access_code, status FROM members WHERE access_code = $1 LIMIT 1',
        ['123456'],
      );
    });

    it('should return null when access code is not found', async () => {
      mockPool.query.mockResolvedValue({ rows: [] });

      const result = await repository.findByAccessCode('INVALID_CODE');

      expect(result).toBeNull();
      expect(mockPool.query).toHaveBeenCalledWith(
        'SELECT id, name, access_code, status FROM members WHERE access_code = $1 LIMIT 1',
        ['INVALID_CODE'],
      );
    });

    it('should handle multiple results by returning only the first one', async () => {
      const mockMembers = [
        {
          id: 1,
          name: 'John Doe',
          access_code: '123456',
          status: 'active',
        },
        {
          id: 2,
          name: 'Jane Doe',
          access_code: '123456',
          status: 'active',
        },
      ];

      mockPool.query.mockResolvedValue({ rows: mockMembers });

      const result = await repository.findByAccessCode('123456');

      expect(result).toEqual(mockMembers[0]);
    });
  });
});
