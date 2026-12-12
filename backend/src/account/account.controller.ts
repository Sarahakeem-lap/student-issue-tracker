import { Body, Controller, Get, Patch, Req, UseGuards } from '@nestjs/common';
import { JwtAuthGuard } from '../auth/jwt-auth.guard.js';
import { AccountService } from './account.service.js';
import { UpdateProfileDto } from './dto/update-profile.dto.js';

interface AuthenticatedRequest {
  user: { userId: number; email: string; role: string };
}

@Controller('account')
@UseGuards(JwtAuthGuard)
export class AccountController {
  constructor(private readonly account: AccountService) {}

  @Get('me')
  me(@Req() req: AuthenticatedRequest) {
    return this.account.me(req.user.userId);
  }

  @Patch('me')
  updateProfile(@Req() req: AuthenticatedRequest, @Body() dto: UpdateProfileDto) {
    return this.account.updateProfile(req.user.userId, dto);
  }
}