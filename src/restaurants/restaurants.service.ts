import { Injectable } from '@nestjs/common';
import { AppConfigService } from '../config/app-config.service';
import { ConfigureRestaurantInput, Restaurant } from './restaurants.types';
import { RestaurantsRepository } from './restaurants.repository';

@Injectable()
export class RestaurantsService {
  constructor(
    private readonly restaurantsRepository: RestaurantsRepository,
    private readonly config: AppConfigService,
  ) {}

  configure(input: ConfigureRestaurantInput): Restaurant {
    assertConfiguredRestaurantInput(input);
    return this.restaurantsRepository.ensureConfigured(input);
  }

  ensureConfiguredFromEnvironment(): Restaurant {
    const restaurant = this.config.restaurant;

    if (!restaurant) {
      throw new Error(
        'Set RESTAURANT_NAME, GOOGLE_ACCOUNT_ID, and GOOGLE_LOCATION_ID to configure the selected restaurant',
      );
    }

    return this.restaurantsRepository.ensureConfigured(restaurant);
  }

  findAll(): Restaurant[] {
    return this.restaurantsRepository.findAll();
  }
}

function assertConfiguredRestaurantInput(
  input: ConfigureRestaurantInput,
): asserts input is ConfigureRestaurantInput {
  if (!input?.name || !input.accountId || !input.locationId) {
    throw new Error('name, accountId, and locationId are required');
  }
}
