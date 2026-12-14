import { test as base } from "@playwright/test";
import { AccountPage } from './pages/AccountPage';
import { CheckoutPage } from './pages/CheckoutPage';
import { HomePage } from './pages/HomePage';
import { LoginPage } from './pages/LoginPage';
import { RegisterPage } from './pages/RegisterPage';

interface PageFixtures {
  accountPage: AccountPage;
  checkoutPage: CheckoutPage;
  homePage: HomePage;
  loginPage: LoginPage;
  registerPage: RegisterPage;
  mailSlurpEmail: () => Promise<string>;
}

// Elke Page Object-fixture koppelt een hulpklasse aan de browserpagina van deze test.
export const test = base.extend<PageFixtures>({
accountPage: async ({ page }, use) => {
  const accountPage = new AccountPage(page);
  await use(accountPage);
},
checkoutPage: async ({ page }, use) => {
  const checkoutPage = new CheckoutPage(page);
  await use(checkoutPage);
},
homePage: async ({ page }, use) => {
  const homePage = new HomePage(page);
  await use(homePage);
},
loginPage: async ({ page }, use) => {
  const loginPage = new LoginPage(page);
  await use(loginPage);
},
registerPage: async ({ page }, use) => {
  const registerPage = new RegisterPage(page);
  await use(registerPage);
},
mailSlurpEmail: async ({ request }, use) => {
  // De setup-test roept deze functie aan wanneer er een nieuw testaccount nodig is.
  const createMailSlurpEmail = async () => {
    const apiKey = process.env.MAILSLURP_API_KEY;

    if (!apiKey) {
      throw new Error('Set the MAILSLURP_API_KEY environment variable before running this test.');
    }

    const response = await request.post('https://api.mailslurp.com/inboxes', {
      headers: { 'x-api-key': apiKey },
    });

    if (!response.ok()) {
      throw new Error(`MailSlurp could not create an inbox (HTTP ${response.status()}).`);
    }

    // Controleer de API-respons voordat we het e-mailadres aan de test doorgeven.
    const inbox: unknown = await response.json();

    if (
      typeof inbox !== 'object' ||
      inbox === null ||
      !('emailAddress' in inbox) ||
      typeof inbox.emailAddress !== 'string' ||
      inbox.emailAddress.length === 0
    ) {
      throw new Error('MailSlurp did not return an email address.');
    }

    return inbox.emailAddress;
  };

  await use(createMailSlurpEmail);
},
});