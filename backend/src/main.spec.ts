import { NestFactory } from '@nestjs/core';
import { GlobalExceptionFilter } from './common/filters/global-exception.filter';
import { AppModule } from './app.module';

jest.mock('@nestjs/core', () => ({
  NestFactory: { create: jest.fn() },
}));

jest.mock('helmet', () => {
  const helmetMiddleware = jest.fn();
  const helmetMock = jest.fn(() => helmetMiddleware);
  return { __esModule: true, default: helmetMock };
});

jest.mock('./app.module', () => ({ AppModule: class AppModule {} }));

jest.mock('./common/filters/global-exception.filter', () => ({
  GlobalExceptionFilter: jest.fn().mockImplementation(() => ({})),
}));

function buildMockApp(overrides: Partial<Record<string, jest.Mock>> = {}) {
  return {
    use: jest.fn(),
    enableCors: jest.fn(),
    useGlobalPipes: jest.fn(),
    useGlobalFilters: jest.fn(),
    listen: jest.fn().mockResolvedValue(undefined),
    ...overrides,
  };
}

let app: ReturnType<typeof buildMockApp>;

async function runBootstrap() {
  jest.resetModules();

  jest.doMock('@nestjs/core', () => ({
    NestFactory: { create: jest.fn().mockResolvedValue(app) },
  }));

  jest.doMock('helmet', () => {
    const helmetMiddleware = jest.fn();
    const helmetMock = jest.fn(() => helmetMiddleware);
    return { __esModule: true, default: helmetMock };
  });

  jest.doMock('./app.module', () => ({ AppModule: class AppModule {} }));

  jest.doMock('./common/filters/global-exception.filter', () => ({
    GlobalExceptionFilter: jest.fn().mockImplementation(() => ({})),
  }));

  await import('./main');

  await new Promise(process.nextTick);
}

describe('bootstrap (main.ts)', () => {
  const originalEnv = process.env;

  beforeEach(() => {
    jest.clearAllMocks();
    process.env = { ...originalEnv };
    app = buildMockApp();
  });

  afterEach(() => {
    process.env = originalEnv;
  });

  describe('NestFactory.create', () => {
    it('creates the app with AppModule', async () => {
      await runBootstrap();

      const { NestFactory: NF } = await import('@nestjs/core');
      expect(NF.create).toHaveBeenCalledTimes(1);
      expect(NF.create).toHaveBeenCalledWith(
        expect.any(Function),
      );
    });
  });

  describe('helmet middleware', () => {
    it('registers helmet via app.use()', async () => {
      await runBootstrap();

      const helmetModule = await import('helmet');
      const helmetFn = jest.mocked(
        helmetModule.default as unknown as jest.Mock,
      );

      expect(helmetFn).toHaveBeenCalledTimes(1);
      expect(app.use).toHaveBeenCalledWith(helmetFn.mock.results[0].value);
    });
  });

  describe('CORS configuration', () => {
    it('uses the default origin when ALLOWED_ORIGINS is not set', async () => {
      delete process.env.ALLOWED_ORIGINS;
      await runBootstrap();

      expect(app.enableCors).toHaveBeenCalledWith(
        expect.objectContaining({ origin: ['http://localhost:4200'] }),
      );
    });

    it('splits ALLOWED_ORIGINS env var into an array', async () => {
      process.env.ALLOWED_ORIGINS =
        'https://app.example.com,https://admin.example.com';
      await runBootstrap();

      expect(app.enableCors).toHaveBeenCalledWith(
        expect.objectContaining({
          origin: ['https://app.example.com', 'https://admin.example.com'],
        }),
      );
    });

    it('restricts allowed methods to POST only', async () => {
      await runBootstrap();
      expect(app.enableCors).toHaveBeenCalledWith(
        expect.objectContaining({ methods: ['POST'] }),
      );
    });

    it('restricts allowed headers to Content-Type only', async () => {
      await runBootstrap();
      expect(app.enableCors).toHaveBeenCalledWith(
        expect.objectContaining({ allowedHeaders: ['Content-Type'] }),
      );
    });
  });

  describe('global ValidationPipe', () => {
    it('registers a ValidationPipe globally', async () => {
      await runBootstrap();

      expect(app.useGlobalPipes).toHaveBeenCalledTimes(1);
      const [pipe] = app.useGlobalPipes.mock.calls[0];
      expect(pipe?.constructor?.name).toBe('ValidationPipe');
    });

    it('enables whitelist option', async () => {
      await runBootstrap();
      const [pipe] = app.useGlobalPipes.mock.calls[0];
      expect((pipe as any).validatorOptions?.whitelist).toBe(true);
    });

    it('enables forbidNonWhitelisted option', async () => {
      await runBootstrap();
      const [pipe] = app.useGlobalPipes.mock.calls[0];
      expect((pipe as any).validatorOptions?.forbidNonWhitelisted).toBe(true);
    });

    it('enables transform option', async () => {
      await runBootstrap();
      const [pipe] = app.useGlobalPipes.mock.calls[0];
      expect((pipe as any).isTransformEnabled).toBe(true);
    });
  });

  describe('global exception filter', () => {
    it('registers GlobalExceptionFilter', async () => {
      await runBootstrap();

      const { GlobalExceptionFilter: GEF } = await import(
        './common/filters/global-exception.filter'
      );
      expect(GEF).toHaveBeenCalledTimes(1);
      expect(app.useGlobalFilters).toHaveBeenCalledTimes(1);
      expect(app.useGlobalFilters).toHaveBeenCalledWith(expect.any(Object));
    });
  });

  describe('app.listen', () => {
    it('listens on the default port 3000 when PORT is not set', async () => {
      delete process.env.PORT;
      await runBootstrap();

      expect(app.listen).toHaveBeenCalledWith(3000);
    });

    it('listens on PORT env var when provided', async () => {
      process.env.PORT = '8080';
      await runBootstrap();

      expect(app.listen).toHaveBeenCalledWith('8080');
    });
  });

  describe('middleware registration order', () => {
    it('applies helmet before enabling CORS', async () => {
      const callOrder: string[] = [];
      app.use.mockImplementation(() => void callOrder.push('use'));
      app.enableCors.mockImplementation(() => void callOrder.push('enableCors'));

      await runBootstrap();

      expect(callOrder.indexOf('use')).toBeLessThan(
        callOrder.indexOf('enableCors'),
      );
    });

    it('registers pipes before filters', async () => {
      const callOrder: string[] = [];
      app.useGlobalPipes.mockImplementation(() => void callOrder.push('pipes'));
      app.useGlobalFilters.mockImplementation(() =>
        void callOrder.push('filters'),
      );

      await runBootstrap();

      expect(callOrder.indexOf('pipes')).toBeLessThan(
        callOrder.indexOf('filters'),
      );
    });

    it('calls listen last', async () => {
      const callOrder: string[] = [];
      app.use.mockImplementation(() => void callOrder.push('use'));
      app.enableCors.mockImplementation(() => void callOrder.push('enableCors'));
      app.useGlobalPipes.mockImplementation(() => void callOrder.push('pipes'));
      app.useGlobalFilters.mockImplementation(() =>
        void callOrder.push('filters'),
      );
      app.listen.mockImplementation(() => {
        callOrder.push('listen');
        return Promise.resolve();
      });

      await runBootstrap();

      expect(callOrder[callOrder.length - 1]).toBe('listen');
    });
  });
});