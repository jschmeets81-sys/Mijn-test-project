import { Locator, Page } from '@playwright/test';

// Bevat de velden en acties van het inlogscherm, zodat tests de selectors niet zelf hoeven te kennen.
export class LoginPage {
  page: Page;
  email: Locator;
  password: Locator;
  loginButton: Locator;
  errorMessage: Locator;

  constructor(page: Page) {
    this.page = page;
    this.email = page.getByLabel('Email address *');
    this.password = page.getByLabel('Password *');
    this.loginButton = page.getByRole('button', { name: 'Login' });
    this.errorMessage = page.getByText('Invalid email or password', { exact: true });
  }

  async navigateTo() {
    // Dit relatieve pad wordt aangevuld met de baseURL uit playwright.config.ts.
    await this.page.goto('/auth/login');
  }

  async signIn(email: string, password: string) {
    // Vul de gegevens in en verstuur het formulier via de normale gebruikersactie.
    await this.email.fill(email);
    await this.password.fill(password);
    await this.loginButton.click();
  }
}
