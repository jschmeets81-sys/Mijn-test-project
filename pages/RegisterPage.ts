import { expect, Locator, Page } from '@playwright/test';

// Bevat de formulierlocators en acties voor het aanmaken van een testaccount.
export class RegisterPage {
  page: Page;
  firstName: Locator;
  lastName: Locator;
  dateOfBirth: Locator;
  country: Locator;
  postalCode: Locator;
  houseNumber: Locator;
  street: Locator;
  city: Locator;
  state: Locator;
  phone: Locator;
  email: Locator;
  password: Locator;
  registerButton: Locator;

  constructor(page: Page) {
    this.page = page;
    this.firstName = page.getByLabel('First name');
    this.lastName = page.getByLabel('Last name');
    this.dateOfBirth = page.getByLabel('Date of Birth');
    this.country = page.getByLabel('Country');
    this.postalCode = page.getByLabel('Postal code');
    this.houseNumber = page.getByLabel('House number');
    this.street = page.getByLabel('Street');
    this.city = page.getByLabel('City');
    this.state = page.getByLabel('State');
    this.phone = page.getByLabel('Phone');
    this.email = page.getByLabel('Email address');
    this.password = page.getByLabel('Password', { exact: true });
    this.registerButton = page.getByRole('button', { name: 'Register' });
  }

  async navigateTo() {
    await this.page.goto('/auth/register');
  }

  async enterPostcode(country: string, postalCode: string, houseNumber: string) {
    await this.country.selectOption(country);
    await this.postalCode.fill(postalCode);

    // Het invullen van het huisnummer start op de website de postcode-opzoeking.
    const postcodeResponse = this.page.waitForResponse(response => {
      const url = new URL(response.url());
      return url.hostname === 'api.practicesoftwaretesting.com' &&
        url.pathname === '/postcode-lookup';
    });

    await this.houseNumber.fill(houseNumber);
    // Wacht ook tot de laadindicator weg is: dan kan de lookup het formulier hebben bijgewerkt.
    await postcodeResponse;
    await expect(this.page.locator('[data-test="postcode-lookup-loading"]')).toBeHidden();
  }
}

