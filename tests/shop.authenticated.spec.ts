import { readFileSync } from 'node:fs';
import { expect } from '@playwright/test';
import { test } from '../fixtures';
import { CheckoutPage } from '../pages/CheckoutPage';

// In playwright.config.ts gebruikt dit project de opgeslagen browsersessie uit auth.setup.ts. (Indien aanwezig) 
// Anders wordt er ingelogd bij het openen van de pagina. En als dat niet meer lukt, (want de account is verwijderd) 
// doorloopt de test het registratieproces opnieuw.
// Daardoor zijn deze tests al ingelogd wanneer de pagina wordt geopend.
test.describe('Online Toolshop - UI tests, account page (signed in)', () => {

  // Account overzicht test
  test('Account overview shows the account links', async ({ accountPage }) => {
    await accountPage.navigateTo();

    // Controleer zowel de accountpagina zelf als de links die daar beschikbaar moeten zijn.
    await expect(accountPage.page).toHaveURL(/\/account$/);
    await expect(accountPage.heading).toBeVisible();
    await expect(accountPage.favoritesLink).toBeVisible();
    await expect(accountPage.profileLink).toBeVisible();
    await expect(accountPage.invoicesLink).toBeVisible();
    await expect(accountPage.messagesLink).toBeVisible();
  });

  // Navigatiebalk test (controleert of de naam van de ingelogde gebruiker zichtbaar is)
  test('Navigation shows the name of the signed-in user', async ({ accountPage }) => {
    await accountPage.navigateTo();

    await expect(accountPage.userMenu).toBeVisible();
  });

  // Profielpagina test (controleert of de profielpagina correct opent)
  test('Profile link opens the profile page', async ({ accountPage }) => {
    await accountPage.navigateTo();
    await accountPage.profileLink.click();

    await expect(accountPage.page).toHaveURL(/\/account\/profile$/);
    await expect(accountPage.profileHeading).toBeVisible();
  });

  // Profielgegevens test (controleert of de profielpagina de juiste detail gegevens toont)
  test('Profile page shows the registered details', async ({ accountPage }) => {
    // auth.setup.ts maakt een e-mailadres aan en bewaart het in dit bestand.
    // Zo vergelijkt de test het profiel met het e-mailadres van precies dit account.
    const credentials = JSON.parse(readFileSync('.auth/credentials.json', 'utf-8'));

    await accountPage.navigateToProfile();

    // Deze gegevens zijn bij het aanmaken van het testaccount ingevuld.
    await expect(accountPage.firstName).toHaveValue('Test');
    await expect(accountPage.lastName).toHaveValue('User');
    await expect(accountPage.email).toHaveValue(credentials.email);
    await expect(accountPage.phone).toHaveValue('0612345678');
    // De postcode-opzoeking van de website kan het straatveld aanpassen.
    // Daarom controleren we alleen dat er een straat is ingevuld.
    await expect(accountPage.street).not.toHaveValue('');
    await expect(accountPage.postalCode).toHaveValue('1234 AB');
    await expect(accountPage.city).toHaveValue('Amsterdam');
    await expect(accountPage.state).toHaveValue('Noord-Holland');
    await expect(accountPage.country).toHaveValue('NL');
  });

  // Favorietenpagina test (controleert of toegevoegde producten correct worden weergegeven)
  test('Added products appear on the favorites page', async ({ homePage, accountPage }) => {
    const productsToAdd = 2;
    const addedNames: string[] = [];

    // Dezelfde accountgegevens worden hergebruikt tussen runs.
    // Verwijder eerst oude favorieten zodat deze test alleen de twee nieuwe producten controleert.
    await accountPage.clearFavorites();

    for (let i = 0; i < productsToAdd; i++) {
      await homePage.navigateTo();
      await homePage.productCards.nth(i).click();

      // Bewaar de naam van het product, zodat we later kunnen controleren dat het favoriet is.
      await expect(accountPage.productName).toBeVisible();
      const name = (await accountPage.productName.textContent())?.trim() ?? '';
      expect(name).not.toBe('');
      addedNames.push(name);

      // Start met wachten voordat we klikken; zo missen we de snelle API-reactie niet.
      const favoriteResponse = accountPage.page.waitForResponse(response => {
        const url = new URL(response.url());
        return url.hostname === 'api.practicesoftwaretesting.com' &&
          url.pathname === '/favorites' &&
          response.request().method() === 'POST';
      });

      await accountPage.addToFavouritesButton.click();

      const response = await favoriteResponse;
      // Controleer dat de API een succesvolle 2xx-statuscode teruggeeft.
      expect(response.ok(), await response.text()).toBe(true);
    }

    // Open de favorietenpagina en controleer eerst dat het verwachte aantal producten staat opgeslagen.
    await accountPage.navigateToFavorites();
    await expect(accountPage.page).toHaveURL(/\/account\/favorites$/);

    await expect(accountPage.favoriteCards).toHaveCount(productsToAdd);

    // Controleer ook de namen, zodat twee andere oude/onjuiste producten niet voor de juiste tellen.
    const favoriteNames = await accountPage.favoriteNames.allTextContents();
    for (const name of addedNames) {
      expect(favoriteNames).toContain(name);
    }
  });

  test('Removed products no longer appear on the favorites page', async ({
    homePage,
    accountPage,
  }) => {
    await accountPage.clearFavorites();

    await homePage.navigateTo();
    const hammerCard = homePage.getProductCardByName('Hammer');
    await expect(hammerCard).toHaveCount(1);
    await hammerCard.click();
    await expect(accountPage.productName).toHaveText('Hammer');

    const addFavoriteResponsePromise = accountPage.page.waitForResponse(response => {
      const url = new URL(response.url());
      return url.hostname === 'api.practicesoftwaretesting.com' &&
        url.pathname === '/favorites' &&
        response.request().method() === 'POST';
    });

    await accountPage.addToFavouritesButton.click();
    const addFavoriteResponse = await addFavoriteResponsePromise;
    expect(addFavoriteResponse.ok(), await addFavoriteResponse.text()).toBe(true);

    const favoritesResponsePromise = accountPage.page.waitForResponse(response => {
      const url = new URL(response.url());
      return url.hostname === 'api.practicesoftwaretesting.com' &&
        url.pathname === '/favorites' &&
        response.request().method() === 'GET';
    });

    await accountPage.navigateToFavorites();
    const favoritesResponse = await favoritesResponsePromise;
    expect(favoritesResponse.ok(), await favoritesResponse.text()).toBe(true);
    await expect(accountPage.favoriteNames).toHaveText(['Hammer']);

    const removeFavoriteResponsePromise = accountPage.page.waitForResponse(response => {
      const url = new URL(response.url());
      return url.hostname === 'api.practicesoftwaretesting.com' &&
        url.pathname.startsWith('/favorites') &&
        response.request().method() === 'DELETE';
    });

    await accountPage.favoriteCards.first().getByRole('button').click();
    const removeFavoriteResponse = await removeFavoriteResponsePromise;
    expect(removeFavoriteResponse.ok(), await removeFavoriteResponse.text()).toBe(true);
    await expect(accountPage.favoriteCards).toHaveCount(0);

    const refreshedFavoritesResponsePromise = accountPage.page.waitForResponse(response => {
      const url = new URL(response.url());
      return url.hostname === 'api.practicesoftwaretesting.com' &&
        url.pathname === '/favorites' &&
        response.request().method() === 'GET';
    });

    await accountPage.page.reload();
    const refreshedFavoritesResponse = await refreshedFavoritesResponsePromise;
    expect(refreshedFavoritesResponse.ok(), await refreshedFavoritesResponse.text()).toBe(true);
    await expect(accountPage.favoriteCards).toHaveCount(0);
  });

  // Checkout test voor ingelogde gebruiker (inloggen of registreren voor de checkout)
  test('Signed-in user can checkout five random products', async ({
    accountPage,
    checkoutPage,
    request,
  }) => {
    test.setTimeout(120000);

    await accountPage.navigateTo();
    await expect(accountPage.userMenu).toBeVisible();

    const products = await CheckoutPage.getRandomInStockProducts(request, 5);
    await checkoutPage.addProductsToCart(products);
    await checkoutPage.navigateToCart();
    await checkoutPage.expectProductsInCart(products);

    await checkoutPage.proceedFromCart();
    await expect(checkoutPage.loginHeading).toBeHidden();
    await expect(checkoutPage.signedInCheckoutMessage).toBeVisible();
    await checkoutPage.continueToBillingAddress();

    await checkoutPage.completeCheckout();
  });

});

// Checkout test voor uitgelogde gebruiker (inloggen of registreren tijdens checkout)
test.describe('Signed-out checkout', () => {
  // Voor deze testgroep zetten we geen opgeslagen browsersessie in.
  // Zo begint de test echt uitgelogd, ook wanneer auth.setup.ts een sessie heeft opgeslagen.
  test.use({
    storageState: {
      cookies: [],
      origins: [],
    },
  });

  test('Signed-out user signs in during checkout for five random products', async ({
    checkoutPage,
    homePage,
    request,
  }) => {
    test.setTimeout(120000);

    await homePage.navigateTo();
    await expect(homePage.navSignIn).toBeVisible();

    const products = await CheckoutPage.getRandomInStockProducts(request, 5);
    await checkoutPage.addProductsToCart(products);
    await checkoutPage.navigateToCart();
    await checkoutPage.expectProductsInCart(products);

    await checkoutPage.proceedFromCart();
    await expect(checkoutPage.loginHeading).toBeVisible();

    const credentials: { email: string; password: string } = JSON.parse(
      readFileSync('.auth/credentials.json', 'utf-8')
    );
    await checkoutPage.signInDuringCheckout(
      credentials.email,
      credentials.password
    );

    await checkoutPage.completeCheckout();
  });
});
