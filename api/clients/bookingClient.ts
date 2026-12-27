import type { APIRequestContext, APIResponse } from '@playwright/test';
import type { Booking } from '../schemas/booking.schema';
import type { Credentials } from '../../test-data/credentials';

/** Write endpoints accept either a token (as a cookie) or HTTP basic auth */
export type Auth = { token: string } | { basic: Credentials };

export type BookingFilter = {
  firstname?: string;
  lastname?: string;
  checkin?: string;
  checkout?: string;
};

function authHeaders(auth?: Auth): Record<string, string> {
  if (!auth) return {};
  if ('token' in auth) return { Cookie: `token=${auth.token}` };
  const { username, password } = auth.basic;
  return { Authorization: `Basic ${Buffer.from(`${username}:${password}`).toString('base64')}` };
}

export class BookingClient {
  /**
   * @param onCreated called with the id of every booking this client creates,
   *   so the fixture can delete them after the test
   */
  constructor(
    private readonly request: APIRequestContext,
    private readonly onCreated: (bookingId: number) => void = () => {},
  ) {}

  /** GET /booking */
  getIds(filter: BookingFilter = {}): Promise<APIResponse> {
    return this.request.get('/booking', { params: filter });
  }

  /** GET /booking/:id */
  get(bookingId: number): Promise<APIResponse> {
    return this.request.get(`/booking/${bookingId}`);
  }

  /** POST /booking. Accepts any payload so tests can send invalid bookings. */
  async create(booking: Partial<Booking> | Record<string, unknown>): Promise<APIResponse> {
    const response = await this.request.post('/booking', { data: booking });
    if (response.ok()) {
      const body = (await response.json()) as { bookingid?: number };
      if (body.bookingid) this.onCreated(body.bookingid);
    }
    return response;
  }

  /** PUT /booking/:id */
  update(bookingId: number, booking: Booking, auth?: Auth): Promise<APIResponse> {
    return this.request.put(`/booking/${bookingId}`, { data: booking, headers: authHeaders(auth) });
  }

  /** PATCH /booking/:id */
  partialUpdate(bookingId: number, changes: Partial<Booking>, auth?: Auth): Promise<APIResponse> {
    return this.request.patch(`/booking/${bookingId}`, { data: changes, headers: authHeaders(auth) });
  }

  /** DELETE /booking/:id */
  delete(bookingId: number, auth?: Auth): Promise<APIResponse> {
    return this.request.delete(`/booking/${bookingId}`, { headers: authHeaders(auth) });
  }
}
