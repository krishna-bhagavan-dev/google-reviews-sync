import { BadRequestException, Controller, Get, Query } from '@nestjs/common';
import { GoogleBusinessProfileClient } from './google-business-profile.client';

@Controller('google-business')
export class GoogleBusinessProfileController {
  constructor(
    private readonly googleBusinessProfileClient: GoogleBusinessProfileClient,
  ) {}

  @Get('accounts')
  listAccounts() {
    return this.googleBusinessProfileClient.listAccounts();
  }

  @Get('locations')
  listLocations(@Query('accountId') accountId?: string) {
    if (!accountId) {
      throw new BadRequestException('accountId query parameter is required');
    }

    return this.googleBusinessProfileClient.listLocations(accountId);
  }
}
