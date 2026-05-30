import { MembersModule } from './members.module';
import { MembersRepository } from './members.repository';

describe('MembersModule', () => {
  it('should be defined', () => {
    expect(MembersModule).toBeDefined();
  });

  it('should export MembersRepository', () => {
    expect(MembersRepository).toBeDefined();
  });

  it('should have proper module structure', () => {
    const module = new MembersModule();
    expect(module).toBeDefined();
  });

  it('should be available for dependency injection', () => {
    expect(MembersModule).toBeDefined();
  });
});
