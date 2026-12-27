# playwright-api-testing-framework

Playwright + TypeScript API test suite for Restful-Booker (https://restful-booker.herokuapp.com). See README.md for structure and coverage.

## Commands

- `npm test`: run the suite. `npm run test:smoke`: only `@smoke` tests.
- `npm run lint` and `npm run typecheck`: run both after any change; the pre-commit hook and CI run them too. Don't bypass the hook with `--no-verify`.

## Test conventions

- **Import `test`/`expect` from `../fixtures/api-test`**, never from `@playwright/test`.
- **Requests go through the clients in `api/clients/`.** Specs don't call `request.get/post/...` or build URLs and auth headers (the health check's `/ping` is the only exception). A new endpoint gets a method on the right client.
- **Create bookings through the `bookingClient` fixture** (or use `existingBooking`), so they're deleted after the test. Never leave data behind on the shared demo.
- **Validate response bodies with `parseJson(response, schema)`** using the zod schemas in `api/schemas/`. Add a schema for any new response shape; types come from `z.infer`, not hand-written interfaces.
- **Data:** build bookings with `buildBooking({ ...overrides })` from `test-data/factories/`; credentials come from `test-data/credentials.ts`. No hard-coded payloads in specs beyond the fields a test is about.
- **Known API bugs:** assert the correct behaviour and mark the test `test.fail(true, 'Restful-Booker bug: ...')`. Don't weaken the assertion to match the bug. Add the bug to the README table.
- **Tags:** `{ tag: '@smoke' }` only for the critical path (health, auth, one test per CRUD operation).
- **Naming:** specs in `tests/<area>.spec.ts` with a `test.describe('<Area> Tests')` block; test titles are plain-English sentences.
