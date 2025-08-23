import { createParamDecorator, ExecutionContext } from '@nestjs/common';
import { ClerkCustomUser } from 'src/auth/clerk.strategy';

export const CurrentUser = createParamDecorator(
  (data: unknown, ctx: ExecutionContext) => {
    const request = ctx.switchToHttp().getRequest();
    return request.user as ClerkCustomUser;
  },
);