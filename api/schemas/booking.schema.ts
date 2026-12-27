import { z } from 'zod';

/** Response contracts. Strict objects fail on unexpected fields, so API changes surface as test failures. */
export const bookingDatesSchema = z.strictObject({
  checkin: z.iso.date(),
  checkout: z.iso.date(),
});

export const bookingSchema = z.strictObject({
  firstname: z.string().min(1),
  lastname: z.string().min(1),
  totalprice: z.number().int(),
  depositpaid: z.boolean(),
  bookingdates: bookingDatesSchema,
  additionalneeds: z.string().optional(),
});

export const createBookingResponseSchema = z.strictObject({
  bookingid: z.number().int().positive(),
  booking: bookingSchema,
});

export const bookingIdsSchema = z.array(z.strictObject({ bookingid: z.number().int().positive() }));

export type Booking = z.infer<typeof bookingSchema>;
