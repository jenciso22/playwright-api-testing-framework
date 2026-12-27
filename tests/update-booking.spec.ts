import { test, expect } from '../fixtures/api-test';
import { bookingSchema } from '../api/schemas/booking-schema';
import { adminCredentials } from '../test-data/credentials';
import { buildBooking } from '../test-data/factories/booking-factory';
import { parseJson } from '../utils/parse-json';

test.describe('Update Booking Tests', () => {

  test('a booking can be fully updated with a token', { tag: '@smoke' }, async ({ bookingClient, existingBooking, adminAuth }) => {
    const changes = buildBooking();

    const response = await bookingClient.update(existingBooking.id, changes, adminAuth);
    expect(response.status()).toBe(200);
    expect(await parseJson(response, bookingSchema)).toEqual(changes);

    const fetched = await parseJson(await bookingClient.get(existingBooking.id), bookingSchema);
    expect(fetched).toEqual(changes);
  });

  test('a booking can be updated with basic auth', async ({ bookingClient, existingBooking }) => {
    const changes = buildBooking();
    const response = await bookingClient.update(existingBooking.id, changes, { basic: adminCredentials });
    expect(response.status()).toBe(200);
    expect(await parseJson(response, bookingSchema)).toEqual(changes);
  });

  test('a partial update changes only the given fields', async ({ bookingClient, existingBooking, adminAuth }) => {
    const changes = { totalprice: existingBooking.data.totalprice + 100, additionalneeds: 'Airport transfer' };

    const response = await bookingClient.partialUpdate(existingBooking.id, changes, adminAuth);
    expect(response.status()).toBe(200);
    expect(await parseJson(response, bookingSchema)).toEqual({ ...existingBooking.data, ...changes });
  });

  test('updating a booking without auth is rejected with 403 Forbidden', async ({ bookingClient, existingBooking }) => {
    const response = await bookingClient.update(existingBooking.id, buildBooking());
    expect(response.status()).toBe(403);

    const unchanged = await parseJson(await bookingClient.get(existingBooking.id), bookingSchema);
    expect(unchanged).toEqual(existingBooking.data);
  });

  test('updating a booking with an invalid token is rejected with 403 Forbidden', async ({ bookingClient, existingBooking }) => {
    const response = await bookingClient.partialUpdate(existingBooking.id, { totalprice: 1 }, { token: 'not-a-real-token' });
    expect(response.status()).toBe(403);
  });

  test('fully updating a booking that does not exist returns 404 Not Found', async ({ bookingClient, existingBooking, adminAuth }) => {
    test.fail(true, 'Restful-Booker bug: PUT on an unknown id returns 405 Method Not Allowed');
    await bookingClient.delete(existingBooking.id, adminAuth);
    const response = await bookingClient.update(existingBooking.id, buildBooking(), adminAuth);
    expect(response.status()).toBe(404);
  });

  test('partially updating a booking that does not exist returns 404 Not Found', async ({ bookingClient, existingBooking, adminAuth }) => {
    test.fail(true, 'Restful-Booker bug: PATCH on an unknown id returns 405 Method Not Allowed');
    await bookingClient.delete(existingBooking.id, adminAuth);
    const response = await bookingClient.partialUpdate(existingBooking.id, { totalprice: 1 }, adminAuth);
    expect(response.status()).toBe(404);
  });

});
