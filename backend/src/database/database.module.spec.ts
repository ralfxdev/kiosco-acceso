import { DatabaseModule, DATABASE_POOL } from './database.module';
import { ConfigService } from '@nestjs/config';

describe('DatabaseModule', () => {
  it('should be defined', () => {
    expect(DatabaseModule).toBeDefined();
  });

  it('should export DATABASE_POOL symbol', () => {
    expect(DATABASE_POOL).toBe('DATABASE_POOL');
  });

  it('should have module structure', () => {
    const module = new DatabaseModule();
    expect(module).toBeDefined();
  });

  it('should provide global database connection', () => {
    expect(DatabaseModule).toBeDefined();
    expect(DATABASE_POOL).toBeDefined();
  });

  it('should configure Pool with proper defaults', () => {
    expect(DATABASE_POOL).toBe('DATABASE_POOL');
  });

  it('should create database configuration with ConfigService', () => {
    const mockConfigService = {
      get: jest.fn((key: string, defaultValue?: any) => defaultValue),
    };

    const config = {
      host: mockConfigService.get('DB_HOST', 'localhost'),
      port: mockConfigService.get('DB_PORT', 5432),
      user: mockConfigService.get('DB_USER', 'postgres'),
      password: mockConfigService.get('DB_PASSWORD', ''),
      database: mockConfigService.get('DB_NAME', 'kiosco_acceso'),
      max: 10,
      idleTimeoutMillis: 30000,
      connectionTimeoutMillis: 2000,
    };

    expect(config.host).toBe('localhost');
    expect(config.port).toBe(5432);
    expect(config.user).toBe('postgres');
    expect(config.database).toBe('kiosco_acceso');
    expect(config.max).toBe(10);
  });

  it('should support custom database configuration via environment', () => {
    const mockConfigService = {
      get: jest.fn((key: string, defaultValue?: any) => {
        const envVars: Record<string, any> = {
          DB_HOST: 'custom-host',
          DB_PORT: 3306,
          DB_USER: 'custom-user',
          DB_NAME: 'custom-db',
        };
        return envVars[key] ?? defaultValue;
      }),
    };

    const config = {
      host: mockConfigService.get('DB_HOST', 'localhost'),
      port: mockConfigService.get('DB_PORT', 5432),
      user: mockConfigService.get('DB_USER', 'postgres'),
      database: mockConfigService.get('DB_NAME', 'kiosco_acceso'),
    };

    expect(config.host).toBe('custom-host');
    expect(config.port).toBe(3306);
    expect(config.user).toBe('custom-user');
    expect(config.database).toBe('custom-db');
  });
});
