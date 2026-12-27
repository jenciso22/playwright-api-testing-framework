import { test, expect } from '../fixtures/api-test';
import { bookingSchema, createBookingResponseSchema } from '../api/schemas/booking-schema';
import { buildBooking } from '../test-data/factories/booking-factory';
import { parseJson } from '../utils/parse-json';

test.describe('Create Booking Tests', () => {

  test('creating a booking returns it with a new id', { tag: '@smoke' }, async ({ bookingClient }) => {
    const booking = buildBooking();

    const response = await bookingClient.create(booking);
    expect(response.ok()).toBeTruthy();
    const created = await parseJson(response, createBookingResponseSchema);
    expect(created.booking).toEqual(booking);

    const fetched = await parseJson(await bookingClient.get(created.bookingid), bookingSchema);
    expect(fetched).toEqual(booking);
  });

  test('a booking can be created without the optional additional needs', async ({ bookingClient }) => {
    const { additionalneeds: _omitted, ...booking } = buildBooking();

    const response = await bookingClient.create(booking);
    const created = await parseJson(response, createBookingResponseSchema);
    expect(created.booking).toEqual(booking);
  });

  test('creating a booking responds with 201 Created', async ({ bookingClient }) => {
    test.fail(true, 'Restful-Booker bug: a successful POST /booking returns 200 OK');
    const response = await bookingClient.create(buildBooking());
    expect(response.status()).toBe(201);
  });

  test('a booking with missing required fields is rejected with 400 Bad Request', async ({ bookingClient }) => {
    test.fail(true, 'Restful-Booker bug: an incomplete booking crashes the server with 500 Internal Server Error');
    const response = await bookingClient.create({ firstname: 'Only a first name' });
    expect(response.status()).toBe(400);
  });

  test('a booking whose checkout is before its checkin is rejected', async ({ bookingClient }) => {
    test.fail(true, 'Restful-Booker bug: impossible date ranges are accepted');
    const response = await bookingClient.create(
      buildBooking({ bookingdates: { checkin: '2030-05-10', checkout: '2030-05-01' } }),
    );
    expect(response.status()).toBe(400);
  });

  test('a booking with a negative total price is rejected', async ({ bookingClient }) => {
    test.fail(true, 'Restful-Booker bug: negative prices are accepted');
    const response = await bookingClient.create(buildBooking({ totalprice: -100 }));
    expect(response.status()).toBe(400);
  });

  test('a booking with text as its total price is rejected', async ({ bookingClient }) => {
    test.fail(true, 'Restful-Booker bug: a text price is accepted and saved as null');
    const response = await bookingClient.create({ ...buildBooking(), totalprice: 'one hundred' });
    expect(response.status()).toBe(400);
  });

  test('a booking with a number as its first name is rejected', async ({ bookingClient }) => {
    test.fail(true, 'Restful-Booker bug: a numeric first name crashes the server with 500 Internal Server Error');
    const response = await bookingClient.create({ ...buildBooking(), firstname: 123 });
    expect(response.status()).toBe(400);
  });

  test('a booking with an invalid checkin date is rejected', async ({ bookingClient }) => {
    test.fail(true, 'Restful-Booker bug: an invalid date is accepted and saved as "0NaN-aN-aN"');
    const response = await bookingClient.create(
      buildBooking({ bookingdates: { checkin: 'not-a-date', checkout: '2030-05-01' } }),
    );
    expect(response.status()).toBe(400);
  });

});
