import { Injectable } from '@nestjs/common';
import { ReviewsRepository } from './reviews.repository';

@Injectable()
export class ReviewsService {
  constructor(private readonly reviewsRepository: ReviewsRepository) {}

  findByRestaurantId(restaurantId: number) {
    return this.reviewsRepository.findByRestaurantId(restaurantId);
  }
}
