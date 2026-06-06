import { Module } from '@nestjs/common';
import { AppConfigModule } from '../config/app-config.module';
import { DatabaseModule } from '../database/database.module';
import { RestaurantsController } from './restaurants.controller';
import { RestaurantsRepository } from './restaurants.repository';
import { RestaurantsService } from './restaurants.service';

@Module({
  imports: [AppConfigModule, DatabaseModule],
  controllers: [RestaurantsController],
  providers: [RestaurantsRepository, RestaurantsService],
  exports: [RestaurantsRepository, RestaurantsService],
})
export class RestaurantsModule {}
