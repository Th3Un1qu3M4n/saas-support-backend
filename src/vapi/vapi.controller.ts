import { Body, Controller, Get, Post, Req } from '@nestjs/common';
import { VapiService } from './vapi.service';
import { CurrentUser } from 'src/decorators/currentUser.decorator';
import type { ClerkCustomUser } from 'src/auth/clerk.strategy';

@Controller('vapi')
export class VapiController {
  constructor(private readonly vapiService: VapiService) {}

  @Post('connect')
  async connect(@CurrentUser() user: ClerkCustomUser, @Body('apiKey') apiKey: string) {
    const { orgId, role } = user; // 👈 coming from Clerk JWT
    return this.vapiService.connect(orgId, apiKey, role);
  }

  @Get()
  async get(@CurrentUser() user) {
    const { orgId } = user;
    return this.vapiService.get(orgId);
  }
}
