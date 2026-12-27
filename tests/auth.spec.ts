import { test, expect } from '../fixtures/api-test';
import { authErrorSchema, tokenResponseSchema } from '../api/schemas/auth-schema';
import { adminCredentials, invalidCredentials } from '../test-data/credentials';
import { parseJson } from '../utils/parse-json';

test.describe('Auth Tests', () => {

  test('valid credentials return a token', { tag: '@smoke' }, async ({ authClient }) => {
    const response = await authClient.createToken(adminCredentials);
    expect(response.status()).toBe(200);
    await parseJson(response, tokenResponseSchema);
  });

  test('invalid credentials return an error instead of a token', async ({ authClient }) => {
    const response = await authClient.createToken(invalidCredentials);
    const body = await parseJson(response, authErrorSchema);
    expect(body.reason).toBe('Bad credentials');
  });

  test('invalid credentials are rejected with 401 Unauthorized', async ({ authClient }) => {
    test.fail(true, 'Restful-Booker bug: bad credentials return 200 OK with a "Bad credentials" body');
    const response = await authClient.createToken(invalidCredentials);
    expect(response.status()).toBe(401);
  });

});
