import { CheckInModule } from './check-in.module';
import { CheckInController } from './check-in.controller';
import { CheckInService } from './check-in.service';

describe('CheckInModule', () => {
  it('should be defined', () => {
    expect(CheckInModule).toBeDefined();
  });

  it('should export CheckInController', () => {
    expect(CheckInController).toBeDefined();
  });

  it('should export CheckInService', () => {
    expect(CheckInService).toBeDefined();
  });

  it('should have proper module structure', () => {
    const module = new CheckInModule();
    expect(module).toBeDefined();
  });
});
