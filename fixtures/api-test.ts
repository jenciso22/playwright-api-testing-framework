import { test as base, request as playwrightRequest } from '@playwright/test';
import { AuthClient } from '../api/clients/auth-client';
import { BookingClient, type Auth } from '../api/clients/booking-client';
import { createBookingResponseSchema, type Booking } from '../api/schemas/booking-schema';
import { tokenResponseSchema } from '../api/schemas/auth-schema';
import { adminCredentials } from '../test-data/credentials';
import { buildBooking } from '../test-data/factories/booking-factory';
import { parseJson } from '../utils/parse-json';

type TestFixtures = {
  authClient: AuthClient;
  /** Deletes every booking it created when the test ends */
  bookingClient: BookingClient;
  /** A fresh booking created through the API before the test (and deleted after it) */
  existingBooking: { id: number; data: Booking };
  /** Token auth for write endpoints */
  adminAuth: Auth;
};

type WorkerFixtures = {
  /** One admin token per worker, shared by its tests */
  authToken: string;
};

export const test = base.extend<TestFixtures, WorkerFixtures>({
  authToken: [
    // Playwright requires an object pattern here even when no fixtures are used.
    // oxlint-disable-next-line no-empty-pattern
    async ({}, use, workerInfo) => {
      const context = await playwrightRequest.newContext({
        baseURL: workerInfo.project.use.baseURL,
        extraHTTPHeaders: workerInfo.project.use.extraHTTPHeaders,
      });
      const response = await new AuthClient(context).createToken(adminCredentials);
      const { token } = await parseJson(response, tokenResponseSchema);
      await context.dispose();
      await use(token);
    },
    { scope: 'worker' },
  ],

  adminAuth: async ({ authToken }, use) => {
    await use({ token: authToken });
  },

  authClient: async ({ request }, use) => {
    await use(new AuthClient(request));
  },

  bookingClient: async ({ request, authToken }, use) => {
    const created: number[] = [];
    const client = new BookingClient(request, (id) => created.push(id));
    await use(client);
    for (const id of created) {
      const response = await client.delete(id, { token: authToken });
      // A test may already have deleted its booking: Restful-Booker answers 405 for unknown ids (404 would be correct).
      if (!response.ok() && ![404, 405].includes(response.status())) {
        console.warn(`Cleanup failed: booking ${id} was not deleted (HTTP ${response.status()})`);
      }
    }
  },

  existingBooking: async ({ bookingClient }, use) => {
    const data = buildBooking();
    const response = await bookingClient.create(data);
    const { bookingid } = await parseJson(response, createBookingResponseSchema);
    await use({ id: bookingid, data });
  },
});

export { expect } from '@playwright/test';
