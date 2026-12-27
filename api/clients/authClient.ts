import type { APIRequestContext, APIResponse } from '@playwright/test';
import type { Credentials } from '../../test-data/credentials';

export class AuthClient {
  constructor(private readonly request: APIRequestContext) {}

  /** POST /auth */
  createToken(credentials: Credentials): Promise<APIResponse> {
    return this.request.post('/auth', { data: credentials });
  }
}
