import { faker } from '@faker-js/faker';
import type { Booking } from '../../api/schemas/booking.schema';
import { addDays, toIsoDate } from '../../utils/dates';

/** A valid, random booking in the future. Pass overrides for the fields a test cares about. */
export function buildBooking(overrides: Partial<Booking> = {}): Booking {
  const checkin = faker.date.soon({ days: 60 });
  const checkout = addDays(checkin, faker.number.int({ min: 1, max: 14 }));

  return {
    firstname: faker.person.firstName(),
    lastname: faker.person.lastName(),
    totalprice: faker.number.int({ min: 50, max: 2000 }),
    depositpaid: faker.datatype.boolean(),
    bookingdates: { checkin: toIsoDate(checkin), checkout: toIsoDate(checkout) },
    additionalneeds: faker.helpers.arrayElement(['Breakfast', 'Lunch', 'Dinner', 'Late checkout']),
    ...overrides,
  };
}
