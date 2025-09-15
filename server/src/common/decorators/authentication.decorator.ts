import {
  BadRequestException,
  createParamDecorator,
  ExecutionContext,
} from '@nestjs/common';
import type { Request } from 'express';

export type AccessTokenPayload = { accessToken: string };
export type RefreshTokenPayload = { userId: string; refreshToken: string };

export type AuthTokenType = 'access' | 'refresh';

export const Authentication = createParamDecorator(
  (
    type: AuthTokenType = 'access',
    ctx: ExecutionContext,
  ): AccessTokenPayload | RefreshTokenPayload => {
    const request = ctx.switchToHttp().getRequest<Request>();
    const headers = request.headers as Record<
      string,
      string | string[] | undefined
    >;

    const getHeader = (name: string): string | undefined => {
      const value = headers[name];
      if (Array.isArray(value)) return value[0];
      return value;
    };

    if (type === 'refresh') {
      const userId = getHeader('x-user-id');
      const refreshToken = getHeader('x-refresh-token');
      if (!userId || !refreshToken) {
        throw new BadRequestException(
          'Missing x-user-id or x-refresh-token header',
        );
      }
      return { userId, refreshToken };
    }

    const authHeader = getHeader('authorization');
    const token =
      authHeader && authHeader.startsWith('Bearer ')
        ? authHeader.slice(7)
        : undefined;
    if (!token) {
      throw new BadRequestException(
        'Missing Authorization: Bearer <token> header',
      );
    }
    return { accessToken: token };
  },
);
