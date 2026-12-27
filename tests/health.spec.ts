import { test, expect } from '../fixtures/api-test';

test.describe('Health Check Tests', () => {

  test('the API is up', { tag: '@smoke' }, async ({ request }) => {
    const response = await request.get('/ping');
    expect(response.ok()).toBeTruthy();
  });

});
