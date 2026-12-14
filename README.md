# Playwright Test Automation Portfolio

This repository is a personal portfolio project that demonstrates my skills in software testing and test automation. It contains automated tests for the demo webshop [Practice Software Testing](https://practicesoftwaretesting.com) and its [products API](https://api.practicesoftwaretesting.com/products).

## What this project demonstrates

- **UI testing:** product search, categories, contact form, login validation, sorting, price filtering, and shopping cart flows, including error scenarios.
- **API testing:** product response validation and checks that sorting by name, price, and CO₂ rating works in both directions across one or multiple pages.
- **Authenticated user journeys:** account and profile pages, favorites, and checkout as both a signed-in and signed-out user.
- **Maintainable test structure:** Page Object Model, reusable Playwright fixtures, and shared helpers for price formatting and comparison.
- **Reliable test setup:** a separate authentication setup reuses a valid browser session or registers and signs in a test account when needed.

## Tools

- TypeScript
- Playwright Test
- Chromium

## Run the tests

Install dependencies and the Chromium browser, then run the test suite:

```bash
npm install
npx playwright install chromium
npm test
```

The authentication setup uses MailSlurp when it needs to create a test account, so a `MAILSLURP_API_KEY` environment variable is needed for a new account. Generated credentials and browser session data are stored locally in `.auth/` and are excluded from Git.

To run the UI and API tests that do not require an authenticated account:

```bash
npx playwright test --project=chromium
```
