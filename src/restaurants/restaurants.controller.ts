import { Body, Controller, Get, Post } from '@nestjs/common';
import type { ConfigureRestaurantInput } from './restaurants.types';
import { RestaurantsService } from './restaurants.service';

@Controller('restaurants')
export class RestaurantsController {
  constructor(private readonly restaurantsService: RestaurantsService) {}

  @Get()
  findAll() {
    return this.restaurantsService.findAll();
  }

  @Post()
  configure(@Body() input: ConfigureRestaurantInput) {
    return this.restaurantsService.configure(input);
  }

  @Post('configured')
  configureFromEnvironment() {
    return this.restaurantsService.ensureConfiguredFromEnvironment();
  }
}
