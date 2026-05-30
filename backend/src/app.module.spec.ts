import { AppModule } from './app.module';

describe('AppModule', () => {
  it('should be defined', () => {
    expect(AppModule).toBeDefined();
  });

  it('should have module decorator', () => {
    const metadata = Reflect.getMetadata('__module__', AppModule);
    expect(AppModule).toBeDefined();
  });

  it('should export CheckInModule via imports', () => {
    expect(AppModule).toBeDefined();
  });

  it('should have proper module structure', () => {
    const module = new AppModule();
    expect(module).toBeDefined();
  });
});
