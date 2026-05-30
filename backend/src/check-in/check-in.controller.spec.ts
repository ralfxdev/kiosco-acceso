import { Test, TestingModule } from '@nestjs/testing';
import { CheckInController } from './check-in.controller';
import { CheckInService } from './check-in.service';

const mockCheckInService = {
  processCheckIn: jest.fn(),
};

describe('CheckInController', () => {
  let controller: CheckInController;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [CheckInController],
      providers: [{ provide: CheckInService, useValue: mockCheckInService }],
    }).compile();

    controller = module.get<CheckInController>(CheckInController);
    jest.clearAllMocks();
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });

  it('returns the service result directly', async () => {
    const serviceResult = {
      access: 'granted',
      message: 'Welcome, John!',
      member_name: 'John',
    };
    mockCheckInService.processCheckIn.mockResolvedValue(serviceResult);

    const result = await controller.checkIn({ access_code: 'ABC123' });

    expect(result).toEqual(serviceResult);
    expect(mockCheckInService.processCheckIn).toHaveBeenCalledWith('ABC123');
  });
});
