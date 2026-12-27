import { test, expect } from '../fixtures/api-test';
import { bookingSchema } from '../api/schemas/booking-schema';
import { adminCredentials } from '../test-data/credentials';
import { parseJson } from '../utils/parse-json';

test.describe('Delete Booking Tests', () => {

  test('a deleted booking can no longer be fetched', { tag: '@smoke' }, async ({ bookingClient, existingBooking, adminAuth }) => {
    const response = await bookingClient.delete(existingBooking.id, adminAuth);
    expect(response.ok()).toBeTruthy();

    expect((await bookingClient.get(existingBooking.id)).status()).toBe(404);
  });

  test('a successful delete responds with 204 No Content', async ({ bookingClient, existingBooking, adminAuth }) => {
    test.fail(true, 'Restful-Booker bug: a successful DELETE returns 201 Created');
    const response = await bookingClient.delete(existingBooking.id, adminAuth);
    expect(response.status()).toBe(204);
  });

  test('deleting a booking without auth is rejected with 403 Forbidden', async ({ bookingClient, existingBooking }) => {
    const response = await bookingClient.delete(existingBooking.id);
    expect(response.status()).toBe(403);

    const stillThere = await parseJson(await bookingClient.get(existingBooking.id), bookingSchema);
    expect(stillThere).toEqual(existingBooking.data);
  });

  test('a booking can be deleted with basic auth', async ({ bookingClient, existingBooking }) => {
    const response = await bookingClient.delete(existingBooking.id, { basic: adminCredentials });
    expect(response.ok()).toBeTruthy();

    expect((await bookingClient.get(existingBooking.id)).status()).toBe(404);
  });

  test('deleting a booking with an invalid token is rejected with 403 Forbidden', async ({ bookingClient, existingBooking }) => {
    const response = await bookingClient.delete(existingBooking.id, { token: 'not-a-real-token' });
    expect(response.status()).toBe(403);

    const stillThere = await parseJson(await bookingClient.get(existingBooking.id), bookingSchema);
    expect(stillThere).toEqual(existingBooking.data);
  });

  test('deleting a booking that does not exist returns 404 Not Found', async ({ bookingClient, existingBooking, adminAuth }) => {
    test.fail(true, 'Restful-Booker bug: deleting an unknown id returns 405 Method Not Allowed');
    await bookingClient.delete(existingBooking.id, adminAuth);
    const response = await bookingClient.delete(existingBooking.id, adminAuth);
    expect(response.status()).toBe(404);
  });

});
