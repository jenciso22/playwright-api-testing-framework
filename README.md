# playwright-api-testing-framework

[![API Tests](https://github.com/jenciso22/playwright-api-testing-framework/actions/workflows/api-tests.yml/badge.svg)](https://github.com/jenciso22/playwright-api-testing-framework/actions/workflows/api-tests.yml)
[![Test report](https://img.shields.io/badge/test%20report-latest-blue)](https://jenciso22.github.io/playwright-api-testing-framework/)

API test automation framework for [Restful-Booker](https://restful-booker.herokuapp.com/apidoc/index.html), built with Playwright's `request` API and TypeScript. No browser is involved: tests talk to the REST API directly.

Restful-Booker is a public API made for practising API testing, and it ships with deliberate bugs. The suite asserts how a correct API should behave and marks each known bug with `test.fail()`, so the bugs are documented in the report, and the test flags it as soon as one gets fixed.

## Setup

```bash
npm install
```

No browsers to install and no account needed. To point at another environment, copy `.env.example` to `.env` (`BASE_URL`, `API_USERNAME`, `API_PASSWORD`).

## Running tests

```bash
npm test            # full suite (~5 s)
npm run test:smoke  # only the @smoke tests
npm run report      # open the last HTML report
npm run lint        # Oxlint with eslint-plugin-playwright
npm run typecheck   # tsc -p .
```

## Structure

- **`api/clients/`**: one typed client per resource (`AuthClient`, `BookingClient`), the API equivalent of page objects. Tests never build URLs or headers themselves. `BookingClient` supports both of Restful-Booker's auth methods, token cookie and HTTP basic.
- **`api/schemas/`**: [zod](https://zod.dev) schemas for every response. They're strict, so a missing, extra or wrongly-typed field fails the test (contract testing). The TypeScript types (`Booking`, ...) are inferred from them.
- **`fixtures/api-test.ts`**: custom fixtures.
  - `authToken`: one admin token per worker, shared by its tests.
  - `bookingClient`: records every booking it creates and deletes them after the test, so the shared demo isn't left full of test data.
  - `existingBooking`: a fresh booking created before the test, for read, update and delete tests.
- **`test-data/`**: credentials and a [faker](https://fakerjs.dev) factory, `buildBooking(overrides)`, that returns a valid random booking. Every run uses new data, and a test overrides only the fields it cares about.
- **`utils/`**: `parseJson(response, schema)`, which validates and types a response body in one step, plus date helpers.

## Test coverage

| Spec | Covers |
|---|---|
| `health.spec.ts` | API availability |
| `auth.spec.ts` | Token creation, invalid credentials |
| `create-booking.spec.ts` | Create and read back, optional fields, validation of missing fields, wrong data types, invalid or impossible dates and negative prices |
| `get-booking.spec.ts` | Get by id, list, filter by name and dates, 404 for unknown ids |
| `update-booking.spec.ts` | Full (PUT) and partial (PATCH) updates, token and basic auth, 403 without or with invalid auth, unknown ids |
| `delete-booking.spec.ts` | Delete and verify, token and basic auth, 403 without or with invalid auth, unknown ids |

### Known Restful-Booker bugs (`test.fail()`)

| Request | Expected | Actual |
|---|---|---|
| `POST /auth` with bad credentials | 401 | 200 with `{"reason":"Bad credentials"}` |
| `POST /booking` (success) | 201 | 200 |
| `POST /booking` with missing fields | 400 | 500 |
| `POST /booking` with checkout before checkin | 400 | 200, booking created |
| `POST /booking` with a negative price | 400 | 200, booking created |
| `POST /booking` with a text price | 400 | 200, price saved as `null` |
| `POST /booking` with a numeric first name | 400 | 500 |
| `POST /booking` with an invalid date | 400 | 200, date saved as `0NaN-aN-aN` |
| `GET /booking?checkin=` with a booking's exact checkin date | Booking included | Booking left out |
| `PUT /booking/:id` for an unknown id | 404 | 405 |
| `PATCH /booking/:id` for an unknown id | 404 | 405 |
| `DELETE /booking/:id` (success) | 204 | 201 |
| `DELETE /booking/:id` for an unknown id | 404 | 405 |

## Tags

Critical-path tests are tagged `@smoke`: health, auth, and one test per CRUD operation. Run them with `npm run test:smoke`.

## Code quality

- `npm run lint` runs [Oxlint](https://oxc.rs) with [`eslint-plugin-playwright`](https://github.com/playwright-community/eslint-plugin-playwright) loaded as a JS plugin (`.oxlintrc.json`). Oxlint is used instead of ESLint because the project is on TypeScript 7, which `typescript-eslint` doesn't support yet.
- A **pre-commit hook** ([husky](https://typicode.github.io/husky/) + [lint-staged](https://github.com/lint-staged/lint-staged)) lints the staged files and type-checks the project, and blocks the commit if either fails.

## CI

`.github/workflows/api-tests.yml` lints and type-checks, then:

- **Pull requests** run only the `@smoke` tests.
- **Pushes to `main`** run the full suite and publish the HTML report to GitHub Pages: **[latest test report](https://jenciso22.github.io/playwright-api-testing-framework/)**.

## Related

UI end-to-end counterpart: [playwright-typescript-e2e-framework](https://github.com/jenciso22/playwright-typescript-e2e-framework).
