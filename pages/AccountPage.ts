import { expect, Locator, Page } from '@playwright/test';

// Bevat de locators en acties die bij de ingelogde accountpagina horen.
export class AccountPage {
  page: Page;
  heading: Locator;
  favoritesLink: Locator;
  profileLink: Locator;
  invoicesLink: Locator;
  messagesLink: Locator;
  userMenu: Locator;

  profileHeading: Locator;
  firstName: Locator;
  lastName: Locator;
  email: Locator;
  phone: Locator;
  street: Locator;
  postalCode: Locator;
  city: Locator;
  state: Locator;
  country: Locator;

  productName: Locator;
  addToFavouritesButton: Locator;
  favoritesHeading: Locator;
  favoriteCards: Locator;
  favoriteNames: Locator;

  constructor(page: Page) {
    this.page = page;
    this.heading = page.getByRole('heading', { name: 'My account' });
    this.favoritesLink = page.getByRole('link', { name: 'Favorites' });
    this.profileLink = page.getByRole('link', { name: 'Profile' });
    this.invoicesLink = page.getByRole('link', { name: 'Invoices' });
    this.messagesLink = page.getByRole('link', { name: 'Messages' });
    this.userMenu = page.getByRole('button', { name: 'Test User' });

    this.profileHeading = page.getByRole('heading', { name: 'Profile', level: 1 });
    this.firstName = page.getByLabel('First name');
    this.lastName = page.getByLabel('Last name');
    this.email = page.getByLabel('Email address');
    this.phone = page.getByLabel('Phone');
    this.street = page.getByLabel('Street');
    this.postalCode = page.getByLabel('Postal code');
    this.city = page.getByLabel('City');
    this.state = page.getByLabel('State');
    this.country = page.getByLabel('Country');

    this.productName = page.getByRole('heading', { level: 1 });
    this.addToFavouritesButton = page.getByRole('button', { name: 'Add to favourites' });
    this.favoritesHeading = page.getByRole('heading', { name: 'Favorites' });
    this.favoriteCards = page.locator('.card');
    this.favoriteNames = page.getByRole('heading', { level: 5 });
  }

  async navigateTo() {
    await this.page.goto('/account');
  }

  async navigateToProfile() {
    await this.page.goto('/account/profile');
  }

  async navigateToFavorites() {
    await this.page.goto('/account/favorites');
  }

  // Verwijdert alle favorieten, zodat een hergebruikt account met een schone lijst begint
  async clearFavorites() {
    // Wacht tot de lijst met favorieten is geladen, anders tellen we te vroeg 0 kaarten
    const favoritesResponse = this.page.waitForResponse(response => {
      const url = new URL(response.url());
      return url.hostname === 'api.practicesoftwaretesting.com' &&
        url.pathname === '/favorites' &&
        response.request().method() === 'GET';
    });

    await this.navigateToFavorites();
    await favoritesResponse;
    await expect(this.favoritesHeading).toBeVisible();

    // Na elke verwijdering wordt de lijst korter; controleer dat voordat je de volgende verwijdert.
    let count = await this.favoriteCards.count();
    while (count > 0) {
      await this.favoriteCards.first().getByRole('button').click();
      count = count - 1;
      await expect(this.favoriteCards).toHaveCount(count);
    }
  }
}
