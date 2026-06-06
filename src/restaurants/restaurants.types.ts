export interface ConfigureRestaurantInput {
  name: string;
  accountId: string;
  locationId: string;
}

export interface Restaurant {
  id: number;
  name: string;
  googleAccountId: string;
  googleLocationId: string;
  googleLocationName: string;
  createdAt: string;
  updatedAt: string;
}
