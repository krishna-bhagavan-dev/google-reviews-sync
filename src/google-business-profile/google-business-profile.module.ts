import { Module } from '@nestjs/common';
import { AppConfigModule } from '../config/app-config.module';
import { AppConfigService } from '../config/app-config.service';
import { GoogleAuthService } from './google-auth.service';
import { GoogleBusinessProfileClient } from './google-business-profile.client';
import { GoogleBusinessProfileController } from './google-business-profile.controller';

@Module({
  imports: [AppConfigModule],
  controllers: [GoogleBusinessProfileController],
  providers: [
    GoogleAuthService,
    {
      provide: GoogleBusinessProfileClient,
      inject: [AppConfigService, GoogleAuthService],
      useFactory: (config: AppConfigService, authService: GoogleAuthService) =>
        new GoogleBusinessProfileClient(config, authService),
    },
  ],
  exports: [GoogleBusinessProfileClient],
})
export class GoogleBusinessProfileModule {}
