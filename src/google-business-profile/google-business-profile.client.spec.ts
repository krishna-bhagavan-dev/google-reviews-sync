import { AppConfigService } from '../config/app-config.service';
import { GoogleAuthService } from './google-auth.service';
import { GoogleBusinessProfileClient } from './google-business-profile.client';

describe('GoogleBusinessProfileClient', () => {
  it('lists all review pages with update-time ordering and the configured page size', async () => {
    const requestedUrls: string[] = [];
    const fetchMock = jest
      .fn()
      .mockImplementationOnce((url: URL) => {
        requestedUrls.push(url.toString());
        return Promise.resolve({
          ok: true,
          status: 200,
          json: () =>
            Promise.resolve({
              reviews: [{ reviewId: 'review-1', starRating: 'FIVE' }],
              nextPageToken: 'next-page',
            }),
        });
      })
      .mockImplementationOnce((url: URL) => {
        requestedUrls.push(url.toString());
        return Promise.resolve({
          ok: true,
          status: 200,
          json: () =>
            Promise.resolve({
              reviews: [{ reviewId: 'review-2', starRating: 'FOUR' }],
            }),
        });
      });

    const client = new GoogleBusinessProfileClient(
      {
        google: {
          mode: 'live',
          reviewsBaseUrl: 'https://mybusiness.googleapis.com/v4',
          accountManagementBaseUrl:
            'https://mybusinessaccountmanagement.googleapis.com/v1',
          businessInformationBaseUrl:
            'https://mybusinessbusinessinformation.googleapis.com/v1',
          reviewPageSize: 10,
        },
      },
      {
        getAccessToken: jest.fn().mockResolvedValue('access-token'),
      } as unknown as GoogleAuthService,
      fetchMock,
    );

    const reviews = await client.listReviews('accounts/123/locations/456');

    expect(reviews.map((review) => review.reviewId)).toEqual([
      'review-1',
      'review-2',
    ]);
    expect(fetchMock).toHaveBeenCalledWith(
      expect.any(URL),
      expect.objectContaining({
        headers: { Authorization: 'Bearer access-token' },
      }),
    );
    expect(requestedUrls).toEqual([
      'https://mybusiness.googleapis.com/v4/accounts/123/locations/456/reviews?pageSize=10&orderBy=updateTime+desc',
      'https://mybusiness.googleapis.com/v4/accounts/123/locations/456/reviews?pageSize=10&orderBy=updateTime+desc&pageToken=next-page',
    ]);
  });

  it('returns fixture reviews without requiring Google credentials in fixture mode', async () => {
    const client = new GoogleBusinessProfileClient(
      {
        google: {
          mode: 'fixture',
          reviewPageSize: 50,
        },
      } as AppConfigService,
      { getAccessToken: jest.fn() } as unknown as GoogleAuthService,
      jest.fn(),
    );

    await expect(
      client.listReviews('accounts/demo-account/locations/demo-location'),
    ).resolves.toEqual([
      expect.objectContaining({
        reviewId: 'fixture-review-1',
        starRating: 'FIVE',
      }),
      expect.objectContaining({
        reviewId: 'fixture-review-2',
        starRating: 'FOUR',
      }),
    ]);
  });
});
