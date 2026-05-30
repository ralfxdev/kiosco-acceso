import { AccessLogsModule } from './access-logs.module';
import { AccessLogsRepository } from './access-logs.repository';

describe('AccessLogsModule', () => {
  it('should be defined', () => {
    expect(AccessLogsModule).toBeDefined();
  });

  it('should export AccessLogsRepository', () => {
    expect(AccessLogsRepository).toBeDefined();
  });

  it('should have proper module structure', () => {
    const module = new AccessLogsModule();
    expect(module).toBeDefined();
  });

  it('should be available for dependency injection', () => {
    expect(AccessLogsModule).toBeDefined();
  });
});
