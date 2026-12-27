import { test, expect } from '../fixtures/api-test';
import { bookingIdsSchema, bookingSchema, createBookingResponseSchema } from '../api/schemas/booking-schema';
import { buildBooking } from '../test-data/factories/booking-factory';
import { addDays, toIsoDate } from '../utils/dates';
import { parseJson } from '../utils/parse-json';

test.describe('Get Booking Tests', () => {

  test('a booking can be fetched by its id', { tag: '@smoke' }, async ({ bookingClient, existingBooking }) => {
    const response = await bookingClient.get(existingBooking.id);
    expect(response.status()).toBe(200);
    expect(await parseJson(response, bookingSchema)).toEqual(existingBooking.data);
  });

  test('the booking list contains the ids of existing bookings', async ({ bookingClient, existingBooking }) => {
    const ids = await parseJson(await bookingClient.getIds(), bookingIdsSchema);
    expect(ids).toContainEqual({ bookingid: existingBooking.id });
  });

  test('bookings can be filtered by guest name', async ({ bookingClient, existingBooking }) => {
    const { firstname, lastname } = existingBooking.data;
    const otherGuest = buildBooking({ firstname: `Not ${firstname}`, lastname });
    const other = await parseJson(await bookingClient.create(otherGuest), createBookingResponseSchema);

    const ids = await parseJson(await bookingClient.getIds({ firstname, lastname }), bookingIdsSchema);
    expect(ids).toContainEqual({ bookingid: existingBooking.id });
    expect(ids).not.toContainEqual({ bookingid: other.bookingid });
  });

  test('bookings can be filtered by checkin and checkout dates', async ({ bookingClient, existingBooking }) => {
    const { checkin, checkout } = existingBooking.data.bookingdates;
    const dayBeforeCheckin = toIsoDate(addDays(new Date(checkin), -1));
    const dayAfterCheckin = toIsoDate(addDays(new Date(checkin), 1));
    const dayBeforeCheckout = toIsoDate(addDays(new Date(checkout), -1));
    const booking = { bookingid: existingBooking.id };

    const matching = await parseJson(await bookingClient.getIds({ checkin: dayBeforeCheckin, checkout }), bookingIdsSchema);
    expect(matching).toContainEqual(booking);

    const startingLater = await parseJson(await bookingClient.getIds({ checkin: dayAfterCheckin }), bookingIdsSchema);
    expect(startingLater).not.toContainEqual(booking);

    const endingEarlier = await parseJson(await bookingClient.getIds({ checkout: dayBeforeCheckout }), bookingIdsSchema);
    expect(endingEarlier).not.toContainEqual(booking);
  });

  test('the checkin filter includes bookings that start on the given date', async ({ bookingClient, existingBooking }) => {
    test.fail(true, 'Restful-Booker bug: the checkin filter leaves out bookings starting on that exact date');
    const { checkin } = existingBooking.data.bookingdates;
    const ids = await parseJson(await bookingClient.getIds({ checkin }), bookingIdsSchema);
    expect(ids).toContainEqual({ bookingid: existingBooking.id });
  });

  test('fetching a booking that does not exist returns 404 Not Found', async ({ bookingClient, existingBooking, adminAuth }) => {
    await bookingClient.delete(existingBooking.id, adminAuth);
    const response = await bookingClient.get(existingBooking.id);
    expect(response.status()).toBe(404);
  });

});
