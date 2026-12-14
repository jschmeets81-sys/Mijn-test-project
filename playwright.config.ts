import { defineConfig, devices } from '@playwright/test';

export default defineConfig({
  testDir: './tests',
  // Voer tests na elkaar uit, zodat gedeelde testaccounts en browserstatus elkaar niet beïnvloeden.
  fullyParallel: false,
  forbidOnly: !!process.env.CI,
  retries: 0,
  workers: 1, 
  reporter: 'html', 
  use: {
    baseURL: 'https://practicesoftwaretesting.com',
    trace: 'on-first-retry',
    screenshot: 'only-on-failure',
  },
  projects: [
    {
      // Hergebruikt een geldige sessie; anders logt setup in en bewaart de sessie.
      name: 'setup',
      testMatch: /auth\.setup\.ts/,
    },
    {
      // UI-tests blijven uitgelogd; setup levert alleen de credentials voor de checkout-test.
      name: 'chromium',
      testIgnore: [/auth\.setup\.ts/, /shop\.authenticated\.spec\.ts/],
      use: {
        ...devices['Desktop Chrome'],
      },
    },
    {
      // Deze projectgroep start pas na de setup en leest de opgeslagen sessie in.
      name: 'chromium-authenticated',
      testMatch: /shop\.authenticated\.spec\.ts/,
      dependencies: ['setup'],
      use: {
        ...devices['Desktop Chrome'],
        storageState: '.auth/user.json',
      },
    },
  ],
});
