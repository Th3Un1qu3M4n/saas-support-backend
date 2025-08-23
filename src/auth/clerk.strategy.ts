import { OrganizationMembership, verifyToken } from '@clerk/backend';
import { Inject, Injectable, UnauthorizedException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { PassportStrategy } from '@nestjs/passport';
import { Strategy } from 'passport-custom';
import { Request } from 'express';
import type { User, ClerkClient } from '@clerk/backend';

export interface ClerkCustomUser extends User {
  orgId?: string;
  role?: string;
}

@Injectable()
export class ClerkStrategy extends PassportStrategy(Strategy, 'clerk') {
  constructor(
    @Inject('ClerkClient')
    private readonly clerkClient: ClerkClient,
    private readonly configService: ConfigService,
  ) {
    super();
  }

  async validate(req: Request): Promise<ClerkCustomUser> {
    const token = req.headers.authorization?.split(' ').pop();
    if (!token) {
      throw new UnauthorizedException('No token provided');
    }

    try {
      const tokenPayload = await verifyToken(token, {
        secretKey: this.configService.get('CLERK_SECRET_KEY'),
      });

      const user = await this.clerkClient.users.getUser(tokenPayload.sub);
      const orgs = await this.clerkClient.users.getOrganizationMembershipList({userId: user.id})
      const org = orgs?.data?.[0] 

      return {...user, orgId: org?.id, role: org?.role} as any;
    } catch (error) {
      throw new UnauthorizedException('Invalid token');
    }
  }
}