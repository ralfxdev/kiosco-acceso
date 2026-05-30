import { Test, TestingModule } from '@nestjs/testing';
import { CheckInService } from './check-in.service';
import { MembersRepository } from '../members/members.repository';
import { AccessLogsRepository } from '../access-logs/access-logs.repository';

const mockMembersRepository = {
  findByAccessCode: jest.fn(),
};

const mockAccessLogsRepository = {
  create: jest.fn(),
};

describe('CheckInService', () => {
  let service: CheckInService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        CheckInService,
        { provide: MembersRepository, useValue: mockMembersRepository },
        { provide: AccessLogsRepository, useValue: mockAccessLogsRepository },
      ],
    }).compile();

    service = module.get<CheckInService>(CheckInService);
    jest.clearAllMocks();
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  describe('processCheckIn', () => {
    it('grants access for an active member', async () => {
      mockMembersRepository.findByAccessCode.mockResolvedValue({
        id: 1,
        name: 'John Doe',
        access_code: 'ACTIVE001',
        status: 'active',
      });
      mockAccessLogsRepository.create.mockResolvedValue({});

      const result = await service.processCheckIn('ACTIVE001');

      expect(result.access).toBe('granted');
      expect(result.member_name).toBe('John Doe');
      expect(mockAccessLogsRepository.create).toHaveBeenCalledWith(1, 'granted');
    });

    it('denies access for an inactive member and logs the attempt', async () => {
      mockMembersRepository.findByAccessCode.mockResolvedValue({
        id: 2,
        name: 'Jane Doe',
        access_code: 'INACTIVE001',
        status: 'inactive',
      });
      mockAccessLogsRepository.create.mockResolvedValue({});

      const result = await service.processCheckIn('INACTIVE001');

      expect(result.access).toBe('denied');
      expect(mockAccessLogsRepository.create).toHaveBeenCalledWith(2, 'denied');
    });

    it('denies access for an unknown code and logs with null member_id', async () => {
      mockMembersRepository.findByAccessCode.mockResolvedValue(null);
      mockAccessLogsRepository.create.mockResolvedValue({});

      const result = await service.processCheckIn('UNKNOWN999');

      expect(result.access).toBe('denied');
      expect(result.message).toBe('Invalid access code.');
      expect(mockAccessLogsRepository.create).toHaveBeenCalledWith(null, 'denied');
    });

    it('always logs the attempt even when member is not found', async () => {
      mockMembersRepository.findByAccessCode.mockResolvedValue(null);
      mockAccessLogsRepository.create.mockResolvedValue({});

      await service.processCheckIn('ANY_CODE');

      expect(mockAccessLogsRepository.create).toHaveBeenCalledTimes(1);
    });
  });
});
