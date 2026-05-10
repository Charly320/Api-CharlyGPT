import { UnauthorizedException, ExecutionContext } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { ApiKeyGuard } from './api-key.guard';
import type { Request } from 'express';

describe('ApiKeyGuard', () => {
  let guard: ApiKeyGuard;
  const expectedKey = 'expected-test-key';

  const mockConfigService = {
    get: jest.fn((key: string) => {
      if (key === 'API_KEY') return expectedKey;
      return undefined;
    }),
  } as unknown as ConfigService;

  beforeEach(() => {
    guard = new ApiKeyGuard(mockConfigService);
  });

  function buildExecutionContextWithHeader(headerValue?: string): ExecutionContext {
    const req: Partial<Request> = {
      headers: {},
      get: (name: string) => ((req.headers as any)[name.toLowerCase()] as string | undefined),
    } as Partial<Request> & { get(name: string): string | undefined };

    if (headerValue !== undefined) {
      (req.headers as any)['x-api-key'] = headerValue;
    }

    const mockCtx: Partial<ExecutionContext> = {
      switchToHttp: () => ({
        getRequest: () => req as Request,
      }),
    };

    return mockCtx as ExecutionContext;
  }

  it('should allow when header matches expected key', () => {
    const ctx = buildExecutionContextWithHeader(expectedKey);
    expect(guard.canActivate(ctx)).toBe(true);
  });

  it('should throw UnauthorizedException when header is missing', () => {
    const ctx = buildExecutionContextWithHeader(undefined);
    expect(() => guard.canActivate(ctx)).toThrow(UnauthorizedException);
  });

  it('should throw UnauthorizedException when header is invalid', () => {
    const ctx = buildExecutionContextWithHeader('bad-key');
    expect(() => guard.canActivate(ctx)).toThrow(UnauthorizedException);
  });
});
