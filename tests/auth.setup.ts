import { existsSync, readFileSync } from 'node:fs';
import { mkdir, writeFile } from 'node:fs/promises';
import { randomUUID } from 'node:crypto';
import { dirname, resolve } from 'node:path';
import { Browser, expect } from '@playwright/test';
import { test } from '../fixtures';
import { LoginPage } from '../pages/LoginPage';
import { RegisterPage } from '../pages/RegisterPage';

const authFile = '.auth/user.json';
const credentialsFile = '.auth/credentials.json';
const baseURL = 'https://practicesoftwaretesting.com';

// Dit is de vorm van credentials.json: het bestand bevat een e-mailadres en wachtwoord.
interface Credentials {
  email: string;
  password: string;
}

// Controleert of de opgeslagen browserstatus nog toegang geeft tot een ingelogde accountpagina.
async function hasValidSavedSession(browser: Browser): Promise<boolean> {
  if (!existsSync(authFile) || !existsSync(credentialsFile)) {
    return false;
  }

  // Open de opgeslagen browserstatus in een aparte context, zodat de teststatus niet wordt aangepast.
  const context = await browser.newContext({
    storageState: resolve(authFile),
  });

  try {
    const page = await context.newPage();
    await page.goto(`${baseURL}/account`);

    // De accountknop is alleen zichtbaar als de opgeslagen sessie nog geldig is.
    const userMenu = page.getByRole('button', { name: 'Test User' });
    return await userMenu.isVisible();
  } finally {
    // Sluit de tijdelijke browsercontext, ook als het controleren mislukt.
    await context.close();
  }
}

// Maakt een account aan en bewaart de gegevens, zodat volgende runs hetzelfde account kunnen gebruiken.
async function registerNewAccount(registerPage: RegisterPage, email: string): Promise<Credentials> {
  // Gebruik per nieuw account een eigen wachtwoord; het wordt samen met het e-mailadres opgeslagen.
  const password = `Test1!${randomUUID().slice(0, 8)}`;

  await registerPage.navigateTo();

  await registerPage.firstName.fill('Test');
  await registerPage.lastName.fill('User');
  await registerPage.dateOfBirth.fill('1990-01-01');
  await registerPage.enterPostcode('NL', '1234 AB', '1');

  await registerPage.street.fill('Test Street 1');
  await registerPage.city.fill('Amsterdam');
  await registerPage.state.fill('Noord-Holland');
  await registerPage.phone.fill('0612345678');
  await registerPage.email.fill(email);
  await registerPage.password.fill(password);
  await registerPage.registerButton.click();

  // Sla de gegevens pas op nadat de website bevestigt dat de registratie is afgerond.
  await expect(registerPage.page).toHaveURL(/\/auth\/login$/);

  const credentials = { email: email, password: password };
  await mkdir(dirname(credentialsFile), { recursive: true });
  await writeFile(resolve(credentialsFile), JSON.stringify(credentials, null, 2));

  return credentials;
}

// Meldt aan met opgeslagen gegevens en geeft de HTTP-status van de login-aanvraag terug.
async function signIn(loginPage: LoginPage, credentials: Credentials): Promise<number> {
  await loginPage.navigateTo();

  // Begin vóór het klikken met luisteren, zodat we het antwoord op deze login-aanvraag niet missen.
  const loginResponsePromise = loginPage.page.waitForResponse(response => {
    const url = new URL(response.url());
    return url.hostname === 'api.practicesoftwaretesting.com' &&
      url.pathname === '/users/login' &&
      response.request().method() === 'POST';
  });

  await loginPage.signIn(credentials.email, credentials.password);

  const loginResponse = await loginResponsePromise;
  return loginResponse.status();
}

// Deze test maakt alleen een account aan als er nog geen lokale credentials zijn opgeslagen.
test.describe('Online Toolshop - authentication setup', () => {
  // Staat credentials.json al op schijf, dan slaat Playwright deze registratie-test over.
  // De volgende setup-test probeert die gegevens te gebruiken. Verwijder het bestand om registratie opnieuw te testen.
  test.skip(existsSync(credentialsFile), 'Account already exists, reusing saved credentials');

  // MailSlurp levert een nieuw e-mailadres voor het account dat deze test aanmaakt.
  test('Register a new account and save the credentials', async ({ registerPage, mailSlurpEmail }) => {
    const email = await mailSlurpEmail();
    await registerNewAccount(registerPage, email);
  });
});

// Deze test zorgt dat er een geldige ingelogde sessie klaarstaat voor de authenticated-tests.
test.describe('Online Toolshop - authentication setup, sign in', () => {
 
  // Hergebruikt eerst een geldige sessie; anders meldt de test aan met credentials.json.
  test('Reuse a valid saved session or sign in and save a new one', async ({ browser, loginPage, registerPage, mailSlurpEmail }) => {
    const savedSessionIsValid = await hasValidSavedSession(browser);

    if (savedSessionIsValid) {
      console.log('Reusing the valid signed-in session from .auth/user.json.');
      return;
    }

    // De opgeslagen sessie is niet bruikbaar. Probeer daarom aan te melden met de lokaal opgeslagen gegevens.
    let credentials: Credentials = JSON.parse(readFileSync(credentialsFile, 'utf-8'));
    let loginStatus = await signIn(loginPage, credentials);

    // Status 401 betekent dat de opgeslagen inloggegevens niet meer werken: maak een nieuw account en probeer opnieuw.
    if (loginStatus === 401) {
      const newEmail = await mailSlurpEmail();
      credentials = await registerNewAccount(registerPage, newEmail);
      loginStatus = await signIn(loginPage, credentials);
    }

    // Elke status buiten 200-299 betekent dat de login-aanvraag is mislukt.
    if (loginStatus < 200 || loginStatus >= 300) {
      throw new Error(`Sign-in failed with HTTP ${loginStatus}.`);
    }

    // Controleer ook dat de browser na de login daadwerkelijk op een accountpagina staat.
    await expect(loginPage.page).toHaveURL(/\/account(?:\/.*)?$/);

    // Bewaar cookies en local storage; de authenticated-tests laden deze status bij het starten.
    await mkdir(dirname(authFile), { recursive: true });
    await loginPage.page.context().storageState({ path: resolve(authFile) });
  });
});
