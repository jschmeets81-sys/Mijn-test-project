import { expect } from '@playwright/test';
import { test } from '../fixtures';
import { getRandomPriceRange } from '../pages/HomePage';
import type { ProductsResponse } from '../pages/HomePage';


// Deze tests controleren de navigatie, categorieën en filters zoals een bezoeker ze gebruikt.
test.describe('Online Toolshop - UI tests, Categories', () => {

  test('Load the homepage, and test the navigation links', async ({ page, homePage }) => {

    await homePage.navigateTo();

    await expect(page).toHaveTitle(/Practice Software Testing/);
    await expect(homePage.productGrid).toBeVisible();

    await expect(homePage.navCategories).toBeVisible();
    await homePage.navCategories.click();
    await expect(homePage.navHandTools).toBeVisible();
    await expect(homePage.navPowerTools).toBeVisible();
    await expect(homePage.navOther).toBeVisible();
    await expect(homePage.navSpecialTools).toBeVisible();
    await expect(homePage.navRentals).toBeVisible();

    await expect(homePage.navContact).toBeVisible();
    await homePage.navContact.click();
    await expect(homePage.contactForm).toBeVisible();

  });

  test('Hand Tools category only displays hand tools', async ({ homePage, request }) => {
    await homePage.checkCategory(request, 'Hand Tools', 'hand-tools', homePage.navHandTools);
  });

  test('Power Tools category only displays power tools', async ({ homePage, request }) => {
    await homePage.checkCategory(request, 'Power Tools', 'power-tools', homePage.navPowerTools);
  });

  test('Other category only displays other products', async ({ homePage, request }) => {
    await homePage.checkCategory(request, 'Other', 'other', homePage.navOther);
  });

  test('Special Tools category only displays special tools', async ({ homePage, request }) => {
    await homePage.checkCategory(request, 'Special Tools', 'special-tools', homePage.navSpecialTools);
  });

  test('Category checkboxes filter products', async ({ homePage, request }) => {
    test.setTimeout(120000);
    await homePage.checkCategoryCheckboxes(request);
  });

  test('ForgeFlex Tools checkbox filters products on 1 page', async ({ page,homePage }) => {
    await homePage.navigateTo();

    const brandId = await homePage.brandForgeFlexTools.getAttribute('value');

    expect(brandId).not.toBeNull();

    if (!brandId) {
      throw new Error('ForgeFlex Tools checkbox has no brand ID');
    }

    // Wacht op de productenaanvraag met dit merk-ID, zodat we het juiste antwoord controleren.
    const responsePromise = page.waitForResponse(response => {
      const url = new URL(response.url());

      if (
        url.hostname !== 'api.practicesoftwaretesting.com' ||
        url.pathname !== '/products'
      ) {
        return false;
      }

      const requestBody: unknown = response.request().postDataJSON();

      if (typeof requestBody !== 'object' || requestBody === null) {
        return false;
      }

      if (!('by_brand' in requestBody)) {
        return false;
      }

      return requestBody.by_brand === brandId;
    });

    await homePage.brandForgeFlexTools.check();
    await expect(homePage.brandForgeFlexTools).toBeChecked();

    const response = await responsePromise;
    expect(response.ok()).toBeTruthy();

    // Controleer zowel de merk-ID's in de API als de namen die de pagina toont.
    const products = ((await response.json()) as ProductsResponse).data;

    expect(products.length).toBeGreaterThan(0);

    for (const product of products) {
      expect(product.brand.id).toBe(brandId);
    }

    const expectedNames: string[] = [];
    for (const product of products) {
      expectedNames.push(product.name);
    }
    await expect(homePage.productNames).toHaveText(expectedNames);
  });

  test('MightyCraft Hardware checkbox filters products on 1 page', async ({ page, homePage }) => {
    await homePage.navigateTo();

    const brandId = await homePage.brandMightyCraftHardware.getAttribute('value');

    expect(brandId).not.toBeNull();

    if (!brandId) {
      throw new Error('MightyCraft Hardware checkbox has no brand ID');
    }

    // De request-body laat zien of de website het juiste merkfilter heeft meegestuurd.
    const responsePromise = page.waitForResponse(response => {
      const url = new URL(response.url());

      if (
        url.hostname !== 'api.practicesoftwaretesting.com' ||
        url.pathname !== '/products'
      ) {
        return false;
      }

      const requestBody: unknown = response.request().postDataJSON();

      if (typeof requestBody !== 'object' || requestBody === null) {
        return false;
      }

      if (!('by_brand' in requestBody)) {
        return false;
      }

      return requestBody.by_brand === brandId;
    });

    await homePage.brandMightyCraftHardware.check();
    await expect(homePage.brandMightyCraftHardware).toBeChecked();

    const response = await responsePromise;
    expect(response.ok()).toBeTruthy();

    // Vergelijk de resultaten van de API met het geselecteerde merk en de zichtbare productnamen.
    const products = ((await response.json()) as ProductsResponse).data;

    expect(products.length).toBeGreaterThan(0);

    for (const product of products) {
      expect(product.brand.id).toBe(brandId);
    }

    const expectedNames: string[] = [];
    for (const product of products) {
      expectedNames.push(product.name);
    }
    await expect(homePage.productNames).toHaveText(expectedNames);
  });

  test('Show only eco-friendly products checkbox filters products on 1 page', async ({ page, homePage }) => {
    await homePage.navigateTo();

    // Filter op de eco-friendly-vlag in de request-body om de juiste reactie af te wachten.
    const responsePromise = page.waitForResponse(response => {
      const url = new URL(response.url());

      if (
        url.hostname !== 'api.practicesoftwaretesting.com' ||
        url.pathname !== '/products'
      ) {
        return false;
      }

      const requestBody: unknown = response.request().postDataJSON();

      if (typeof requestBody !== 'object' || requestBody === null) {
        return false;
      }

      if (!('eco_friendly' in requestBody)) {
        return false;
      }

      return requestBody.eco_friendly === 'true';
    });

    await homePage.showOnlyEcoFriendly.check();
    await expect(homePage.showOnlyEcoFriendly).toBeChecked();

    const response = await responsePromise;
    expect(response.ok()).toBeTruthy();

    // Elk API-product moet als milieuvriendelijk gemarkeerd zijn en ook in de UI verschijnen.
    const products = ((await response.json()) as ProductsResponse).data;

    expect(products.length).toBeGreaterThan(0);

    for (const product of products) {
      expect(product.is_eco_friendly).toBe(true);
    }

    const expectedNames: string[] = [];
    for (const product of products) {
      expectedNames.push(product.name);
    }
    await expect(homePage.productNames).toHaveText(expectedNames);
  });

  test('ForgeFlex Tools checkbox filters products on all pages', async ({ homePage }) => {
    await homePage.checkBrandProductsOnAllPages('ForgeFlex Tools');
  });

  test('MightyCraft Hardware checkbox filters products on all pages', async ({ homePage }) => {
    await homePage.checkBrandProductsOnAllPages('MightyCraft Hardware');
  });

  test('Show only eco-friendly products checkbox filters products on all pages', async ({ homePage }) => {
    test.setTimeout(120000);
    await homePage.checkEcoFriendlyProductsOnAllPages();
  });

});

// Deze tests controleren de zoekfunctie
test.describe('Online Toolshop - UI tests, Search results', () => {
  test('Search results only contain products matching the keyword', async ({ homePage }) => {
    await homePage.navigateTo();

    const keyword = 'Hammer';
    const names = await homePage.searchAndGetResultNames(keyword);

    // Controleer dat de zoekresultaten niet alleen bestaan, maar ook echt bij het zoekwoord passen.
    expect(names.length).toBeGreaterThan(0);
    for (const name of names) {
      expect(name.toLowerCase()).toContain(keyword.toLowerCase());
    }
    console.log(names);
  });

  test('Search for a non-existing product shows no results', async ({ homePage }) => {
    await homePage.navigateTo();

    const names = await homePage.searchAndGetResultNames('zzzxqy123');

    expect(names).toHaveLength(0);
    await expect(homePage.productCards).toHaveCount(0);
    await expect(homePage.noResultsMessage).toBeVisible();
  });

  test('Search results in the UI match the API response', async ({ homePage, request }) => {
    await homePage.navigateTo();

    const keyword = 'Hammer';
    const uiNames = await homePage.searchAndGetResultNames(keyword);

    const response = await request.get(
      `https://api.practicesoftwaretesting.com/products/search?q=${keyword}`
    );
    expect(response.ok()).toBeTruthy();
    const apiProducts = (await response.json()) as ProductsResponse;
    const apiNames: string[] = [];
    for (const product of apiProducts.data) {
      apiNames.push(product.name.trim());
    }

    // Sorteer kopieën zodat alleen de inhoud wordt vergeleken, niet de volgorde van de API-reactie.
    expect(uiNames.length).toBeGreaterThan(0);
    expect([...uiNames].sort()).toEqual([...apiNames].sort());
  });
});

test.describe('Online Toolshop - UI tests, Contact form', () => {
  test('Contact form shows validation messages for required fields', async ({ homePage }) => {
    await homePage.navigateTo();
    await homePage.navContact.click();
    await expect(homePage.contactForm).toBeVisible();

    await homePage.contactForm.getByRole('button', { name: 'Send' }).click();

    await expect(homePage.contactForm.getByRole('alert')).toHaveText([
      'First name is required',
      'Last name is required',
      'Email is required',
      'Subject is required',
      'Message is required',
    ]);
  });
});

test.describe('Online Toolshop - UI tests, Login errors', () => {
  test('Reject incorrect login credentials', async ({ loginPage }) => {
    await loginPage.navigateTo();
    await loginPage.signIn(
      'invalid-login-test@example.com',
      'WrongPassword123!'
    );

    await expect(loginPage.page).toHaveURL(/\/auth\/login$/);
    await expect(loginPage.errorMessage).toBeVisible();
  });
});

// Deze tests controleren de sorteerfunctie van producten op naam
test.describe('Online Toolshop - UI tests, products in alphabetical ascendant and descendant order', () => {
  test('Sort the prducts A-Z on page 1', async ({ page,homePage }) => {
    await homePage.navigateTo();

    await homePage.selectSortAndWaitForProducts(
      page,
      'name,asc',
      homePage.productNames,
      (left, right) => left.localeCompare(right)
    );

    // Productnamen ophalen
    const productNames = await homePage.productNames.allTextContents();
    const products: string[] = [];
    for (const name of productNames) {
      products.push(name.trim());
    }

    // Verwachte volgorde maken (met [...products] maken we een kopie van de array, zodat we de originele array niet wijzigen)
    const sorted = [...products].sort((a, b) => a.localeCompare(b));

    // Vergelijken
    expect(products).toEqual(sorted);

    console.log(products);
  });

  test('Sort the products Z-A on page 1', async ({ page, homePage }) => {
    await homePage.navigateTo();

    await homePage.selectSortAndWaitForProducts(
      page,
      'name,desc',
      homePage.productNames,
      (left, right) => right.localeCompare(left)
    );

    // Productnamen ophalen
    const productNames = await homePage.productNames.allTextContents();
    const products: string[] = [];
    for (const name of productNames) {
      products.push(name.trim());
    }

    // Verwachte volgorde maken (met [...products] maken we een kopie van de array, zodat we de originele array niet wijzigen)
    const sorted = [...products].sort((a, b) => b.localeCompare(a));

    // Vergelijken
    expect(products).toEqual(sorted);

    console.log(products);

  });

  test('Sort the products A-Z on all pages', async ({ page, homePage }) => {
    await homePage.navigateTo();
    await homePage.selectSortAndWaitForProducts(
      page,
      'name,asc',
      homePage.productNames,
      (left, right) => left.localeCompare(right)
    );

    const products = await homePage.collectAllProductNames();
    const sorted = [...products].sort((a, b) => a.localeCompare(b));

    expect(products).toEqual(sorted);

    console.log(products);

  });

  test('Sort the products Z-A on all pages', async ({ page, homePage }) => {
    await homePage.navigateTo();
    await homePage.selectSortAndWaitForProducts(
      page,
      'name,desc',
      homePage.productNames,
      (left, right) => right.localeCompare(left)
    );

    const products = await homePage.collectAllProductNames();
    const sorted = [...products].sort((a, b) => b.localeCompare(a));

    expect(products).toEqual(sorted);

    console.log(products);

  });
});

// Deze tests controleren de sorteerfunctie van producten op prijs
test.describe('Online Toolshop - UI tests, prices in ascending and descending order', () => {
  test('Sort products by price ascending on page 1', async ({ page,homePage }) => {
    await homePage.navigateTo();

    await homePage.selectSortAndWaitForProducts(
      page,
      'price,asc',
      homePage.productPrices,
      homePage.comparePrices
    );

    const priceTexts = await homePage.productPrices.allTextContents();
    const prices: string[] = [];
    for (const price of priceTexts) {
      prices.push(price.trim());
    }
    const sorted = [...prices].sort(homePage.comparePrices);

    expect(prices).toEqual(sorted);

    console.log(prices);
  });

  test('Sort products by price descending on page 1', async ({ page, homePage }) => {
    await homePage.navigateTo();

    await homePage.selectSortAndWaitForProducts(
      page,
      'price,desc',
      homePage.productPrices,
      (left, right) => homePage.comparePrices(right, left)
    );

    const priceTexts = await homePage.productPrices.allTextContents();
    const prices: string[] = [];
    for (const price of priceTexts) {
      prices.push(price.trim());
    }
    const sorted = [...prices].sort((left, right) =>
      homePage.comparePrices(right, left)
    );

    expect(prices).toEqual(sorted);

    console.log(prices);
  });

  test('Sort products by price ascending on all pages', async ({ page, homePage }) => {
    await homePage.navigateTo();
    await homePage.selectSortAndWaitForProducts(
      page,
      'price,asc',
      homePage.productPrices,
      homePage.comparePrices
    );

    const prices = await homePage.collectAllPrices();
    const sorted = [...prices].sort(homePage.comparePrices);

    expect(prices).toEqual(sorted);

    console.log(prices);
  });

  test('Sort products by price descending on all pages', async ({ page, homePage }) => {
    await homePage.navigateTo();
    await homePage.selectSortAndWaitForProducts(
      page,
      'price,desc',
      homePage.productPrices,
      (left, right) => homePage.comparePrices(right, left)
    );

    const prices = await homePage.collectAllPrices();
    const sorted = [...prices].sort((a, b) => homePage.comparePrices(b, a));

    expect(prices).toEqual(sorted);

    console.log(prices);

  });
});

// Deze tests controleren de sorteerfunctie van producten op CO2-rating
test.describe('Online Toolshop - UI tests, CO2 ratings', () => {
  const compareRatings = (left: string, right: string): number =>
    left.localeCompare(right);

  test('Sort products by CO2 rating (A-E), on 1 page', async ({ page,homePage }) => {
    await homePage.navigateTo();
    await homePage.selectSortAndWaitForProducts(
      page,
      'co2_rating,asc',
      homePage.co2Ratings,
      compareRatings
    );

    const ratingTexts = await homePage.co2Ratings.allTextContents();
    const ratings: string[] = [];
    for (const rating of ratingTexts) {
      ratings.push(rating.trim());
    }
    expect(ratings).toEqual([...ratings].sort(compareRatings));
    console.log(ratings);
  });

  test('Sort products by CO2 rating (E-A), on 1 page', async ({ page, homePage }) => {
    await homePage.navigateTo();
    await homePage.selectSortAndWaitForProducts(
      page,
      'co2_rating,desc',
      homePage.co2Ratings,
      (left, right) => compareRatings(right, left)
    );

    const ratingTexts = await homePage.co2Ratings.allTextContents();
    const ratings: string[] = [];
    for (const rating of ratingTexts) {
      ratings.push(rating.trim());
    }
    expect(ratings).toEqual(
      [...ratings].sort((left, right) => compareRatings(right, left))
    );
    console.log(ratings);
  });

  test('Sort products by CO2 rating (A-E), on all pages', async ({ page, homePage }) => {
    await homePage.navigateTo();
    await homePage.selectSortAndWaitForProducts(
      page,
      'co2_rating,asc',
      homePage.co2Ratings,
      compareRatings
    );

    const ratings = await homePage.collectAllCo2Ratings();
    expect(ratings).toEqual([...ratings].sort(compareRatings));
    console.log(ratings);
  });

  test('Sort products by CO2 rating (E-A), on all pages', async ({ page, homePage }) => {
    await homePage.navigateTo();
    await homePage.selectSortAndWaitForProducts(
      page,
      'co2_rating,desc',
      homePage.co2Ratings,
      (left, right) => compareRatings(right, left)
    );

    const ratings = await homePage.collectAllCo2Ratings();
    expect(ratings).toEqual(
      [...ratings].sort((left, right) => compareRatings(right, left))
    );
    console.log(ratings);
  });
});

// Deze tests controleren de prijsfilterfunctie van producten via de prijsrange-slider
test.describe('Online Toolshop - UI tests, price range slider', () => {

  test('Price range slider filters products on page 1', async ({ homePage }) => {
    const priceRange = getRandomPriceRange();
    await homePage.navigateTo();
    await homePage.setPriceRange(priceRange.minPrice, priceRange.maxPrice);

    const priceTexts = await homePage.productPrices.allTextContents();
    const prices: number[] = [];
    for (const price of priceTexts) {
      prices.push(homePage.parsePrice(price.trim()));
    }

    if (prices.length === 0) {
      await expect(homePage.noResultsMessage).toBeVisible();
    } else {
      for (const price of prices) {
        expect(price).toBeGreaterThanOrEqual(priceRange.minPrice);
        expect(price).toBeLessThanOrEqual(priceRange.maxPrice);
      }
    }
    console.log(prices);
  });

  test('Price range slider filters products on all pages', async ({ homePage }) => {
    const priceRange = getRandomPriceRange();
    await homePage.navigateTo();
    await homePage.setPriceRange(priceRange.minPrice, priceRange.maxPrice);

    const prices = await homePage.collectAllPrices();
    const parsedPrices: number[] = [];
    for (const price of prices) {
      parsedPrices.push(homePage.parsePrice(price.trim()));
    }

    if (parsedPrices.length === 0) {
      await expect(homePage.noResultsMessage).toBeVisible();
    } else {
      for (const price of parsedPrices) {
        expect(price).toBeGreaterThanOrEqual(priceRange.minPrice);
        expect(price).toBeLessThanOrEqual(priceRange.maxPrice);
      }
    }
    console.log(parsedPrices);
  });

  test('Price range by drag filters products on page 1', async ({ homePage }) => {
    const priceRange = getRandomPriceRange();
    await homePage.navigateTo();
    await homePage.setPriceRangeByDrag(priceRange.minPrice, priceRange.maxPrice);

    const priceTexts = await homePage.productPrices.allTextContents();
    const prices: number[] = [];
    for (const price of priceTexts) {
      prices.push(homePage.parsePrice(price.trim()));
    }

    if (prices.length === 0) {
      await expect(homePage.noResultsMessage).toBeVisible();
    } else {
      for (const price of prices) {
        expect(price).toBeGreaterThanOrEqual(priceRange.minPrice);
        expect(price).toBeLessThanOrEqual(priceRange.maxPrice);
      }
    }
    console.log(prices);
  });

  test('Price range by drag filters products on all pages', async ({ homePage }) => {
    const priceRange = getRandomPriceRange();
    await homePage.navigateTo();
    await homePage.setPriceRangeByDrag(priceRange.minPrice, priceRange.maxPrice);

    const prices = await homePage.collectAllPrices();
    const parsedPrices: number[] = [];
    for (const price of prices) {
      parsedPrices.push(homePage.parsePrice(price.trim()));
    }

    if (parsedPrices.length === 0) {
      await expect(homePage.noResultsMessage).toBeVisible();
    } else {
      for (const price of parsedPrices) {
        expect(price).toBeGreaterThanOrEqual(priceRange.minPrice);
        expect(price).toBeLessThanOrEqual(priceRange.maxPrice);
      }
    }
    console.log(parsedPrices);
  });

  test('accessibility test pricerange by keyboard on 1 page', async ({ homePage }) => {
    const priceRange = getRandomPriceRange();
    await homePage.navigateTo();

    await homePage.setPriceByKeyboard(priceRange.minPrice, priceRange.maxPrice);

    const priceTexts = await homePage.productPrices.allTextContents();
    const prices: number[] = [];
    for (const price of priceTexts) {
      prices.push(homePage.parsePrice(price.trim()));
    }

    if (prices.length === 0) {
      await expect(homePage.noResultsMessage).toBeVisible();
    } else {
      for (const price of prices) {
        expect(price).toBeGreaterThanOrEqual(priceRange.minPrice);
        expect(price).toBeLessThanOrEqual(priceRange.maxPrice);
      }
    }
    console.log(prices);
  });

  test('accessibility test pricerange by keyboard on all pages', async ({ homePage }) => {
    const priceRange = getRandomPriceRange();
    await homePage.navigateTo();

    await homePage.setPriceByKeyboard(priceRange.minPrice, priceRange.maxPrice);

    const prices = await homePage.collectAllPrices();
    const parsedPrices: number[] = [];
    for (const price of prices) {
      parsedPrices.push(homePage.parsePrice(price.trim()));
    }

    if (parsedPrices.length === 0) {
      await expect(homePage.noResultsMessage).toBeVisible();
    } else {
      for (const price of parsedPrices) {
        expect(price).toBeGreaterThanOrEqual(priceRange.minPrice);
        expect(price).toBeLessThanOrEqual(priceRange.maxPrice);
      }
    }
    console.log(parsedPrices);
  });

});

test.describe('Online Toolshop - UI tests, Cart, normal flows', () => {
  test.use({
    storageState: {
      cookies: [],
      origins: [],
    },
  });

  test('Add two different products from their detail pages and remove one', async ({
    page,
    homePage,
    checkoutPage,
  }) => {
    await homePage.navigateTo();
    await expect(page).toHaveTitle(/Practice Software Testing - Toolshop/);
    await expect(homePage.productGrid).toBeVisible();
    await expect(homePage.cartQuantity).toHaveCount(0);

    await homePage.getProductCardByName('Combination Pliers').first().click();
    await expect(page).toHaveURL(/\/product\//);
    await expect(homePage.getProductHeading('Combination Pliers')).toBeVisible();
    await expect(homePage.getProductPrice('$14.15')).toBeVisible();

    await expect(homePage.productQuantityInput).toHaveValue('1');
    await checkoutPage.addToCartButton.click();
    await expect(homePage.productAddedAlert).toContainText('Product added to shopping cart.');
    await expect(homePage.cartQuantity).toHaveText('1');

    await homePage.navigateTo();
    await expect(homePage.productGrid).toBeVisible();
    await homePage.productCards.nth(1).click();
    await expect(page).toHaveURL(/\/product\//);
    await expect(homePage.getProductHeading('Pliers')).toBeVisible();
    await expect(homePage.getProductPrice('$12.01')).toBeVisible();

    await expect(homePage.productQuantityInput).toHaveValue('1');
    await checkoutPage.addToCartButton.click();
    await expect(homePage.productAddedAlert).toContainText('Product added to shopping cart.');
    await expect(homePage.cartQuantity).toHaveText('2');

    await homePage.shoppingCart.click();
    await expect(page).toHaveURL(/\/checkout$/);
    await expect(checkoutPage.cartTable).toBeVisible();
    await expect(checkoutPage.cartRows).toHaveCount(2);

    const combinationPliersRow = checkoutPage.getCartRow('Combination Pliers');
    const pliersRow = checkoutPage.getCartRow('Pliers');

    await expect(combinationPliersRow).toHaveCount(1);
    await expect(checkoutPage.getCartProductQuantity('Combination Pliers')).toHaveValue('1');
    await expect(checkoutPage.getCartProductPrice('Combination Pliers')).toHaveText('$14.15');
    await expect(pliersRow).toHaveCount(1);
    await expect(checkoutPage.getCartProductQuantity('Pliers')).toHaveValue('1');
    await expect(checkoutPage.getCartProductPrice('Pliers')).toHaveText('$12.01');
    await expect(checkoutPage.cartTotal).toHaveText('$26.16');

    await checkoutPage.getCartRemoveButton('Pliers').click();
    await expect(pliersRow).toHaveCount(0);
    await expect(combinationPliersRow).toHaveCount(1);
    await expect(checkoutPage.getCartProductQuantity('Combination Pliers')).toHaveValue('1');
    await expect(checkoutPage.getCartLinePrice('Combination Pliers')).toHaveText('$14.15');
    await expect(checkoutPage.cartTotal).toHaveText('$14.15');
    await expect(homePage.cartQuantity).toHaveText('1');

    await homePage.shoppingCart.click();
    await expect(page).toHaveURL(/\/checkout$/);
    await expect(checkoutPage.cartRows).toHaveCount(1);
    await expect(combinationPliersRow).toHaveCount(1);
    await expect(pliersRow).toHaveCount(0);
    await expect(checkoutPage.cartTotal).toHaveText('$14.15');
  });

  test('Add two products from the homepage, continue shopping, and remove one', async ({
    page,
    homePage,
    checkoutPage,
  }) => {
    await homePage.navigateTo();
    await expect(homePage.productGrid).toBeVisible();
    await expect(homePage.cartQuantity).toHaveCount(0);

    const hammerCard = homePage.getProductCardByName('Hammer');
    await expect(hammerCard).toHaveCount(1);
    await hammerCard.click();
    await expect(page).toHaveURL(/\/product\//);
    await expect(homePage.getProductHeading('Hammer')).toBeVisible();
    await expect(homePage.getProductPrice('$12.58')).toBeVisible();
    await expect(homePage.productQuantityInput).toHaveValue('1');
    await checkoutPage.addToCartButton.click();
    await expect(homePage.productAddedAlert).toContainText('Product added to shopping cart.');
    await expect(homePage.cartQuantity).toHaveText('1');

    await homePage.navigateTo();
    await expect(homePage.productGrid).toBeVisible();
    const clawHammerCard = homePage.getProductCardByName('Claw Hammer');
    await expect(clawHammerCard).toHaveCount(1);
    await clawHammerCard.click();
    await expect(homePage.getProductHeading('Claw Hammer')).toBeVisible();
    await expect(homePage.getProductPrice('$11.48')).toBeVisible();

    await expect(homePage.productQuantityInput).toHaveValue('1');
    await checkoutPage.addToCartButton.click();
    await expect(homePage.productAddedAlert).toContainText('Product added to shopping cart.');
    await expect(homePage.cartQuantity).toHaveText('2');

    await homePage.shoppingCart.click();
    await expect(page).toHaveURL(/\/checkout$/);
    await expect(checkoutPage.cartRows).toHaveCount(2);

    const hammerRow = checkoutPage.getCartRow('Hammer');
    const clawHammerRow = checkoutPage.getCartRow('Claw Hammer');

    await expect(hammerRow).toHaveCount(1);
    await expect(checkoutPage.getCartProductQuantity('Hammer')).toHaveValue('1');
    await expect(checkoutPage.getCartProductPrice('Hammer')).toHaveText('$12.58');
    await expect(clawHammerRow).toHaveCount(1);
    await expect(checkoutPage.getCartProductQuantity('Claw Hammer')).toHaveValue('1');
    await expect(checkoutPage.getCartProductPrice('Claw Hammer')).toHaveText('$11.48');
    await expect(checkoutPage.cartTotal).toHaveText('$24.06');

    await checkoutPage.getCartRemoveButton('Claw Hammer').click();
    await expect(clawHammerRow).toHaveCount(0);
    await expect(hammerRow).toHaveCount(1);
    await expect(checkoutPage.getCartProductQuantity('Hammer')).toHaveValue('1');
    await expect(checkoutPage.getCartLinePrice('Hammer')).toHaveText('$12.58');
    await expect(checkoutPage.cartTotal).toHaveText('$12.58');
    await expect(homePage.cartQuantity).toHaveText('1');

    await page.reload();
    await expect(clawHammerRow).toHaveCount(0);
    await expect(hammerRow).toHaveCount(1);
    await expect(checkoutPage.getCartProductQuantity('Hammer')).toHaveValue('1');
    await expect(checkoutPage.cartTotal).toHaveText('$12.58');
  });

  test('Changing a cart quantity updates prices and persists after reload', async ({
    page,
    homePage,
    checkoutPage,
  }) => {
    await homePage.navigateTo();
    const productCard = homePage.getProductCardByName('Combination Pliers');
    await expect(productCard).toHaveCount(1);
    await productCard.click();
    await expect(homePage.getProductHeading('Combination Pliers')).toBeVisible();
    await expect(homePage.getProductPrice('$14.15')).toBeVisible();
    await checkoutPage.addToCartButton.click();
    await expect(homePage.productAddedAlert).toContainText('Product added to shopping cart.');

    await checkoutPage.navigateToCart();
    const productRow = checkoutPage.getCartRow('Combination Pliers');
    const quantityInput = checkoutPage.getCartProductQuantity('Combination Pliers');

    await expect(productRow).toHaveCount(1);
    await expect(quantityInput).toHaveValue('1');
    await expect(checkoutPage.getCartLinePrice('Combination Pliers')).toHaveText('$14.15');
    await expect(checkoutPage.cartTotal).toHaveText('$14.15');

    await quantityInput.fill('2');
    await quantityInput.press('Tab');

    await expect(quantityInput).toHaveValue('2');
    await expect(checkoutPage.getCartLinePrice('Combination Pliers')).toHaveText('$28.30');
    await expect(checkoutPage.cartTotal).toHaveText('$28.30');
    await expect(homePage.cartQuantity).toHaveText('2');

    await page.reload();

    await expect(productRow).toHaveCount(1);
    await expect(quantityInput).toHaveValue('2');
    await expect(checkoutPage.getCartLinePrice('Combination Pliers')).toHaveText('$28.30');
    await expect(checkoutPage.cartTotal).toHaveText('$28.30');
  });
});

test.describe('Online Toolshop - UI tests, Cart, error scenarios', () => {
  test.use({
    storageState: {
      cookies: [],
      origins: [],
    },
  });

  test('Reject zero as a cart quantity', async ({ page, homePage, checkoutPage }) => {
    await homePage.navigateTo();
    await expect(homePage.productGrid).toBeVisible();
    const combinationPliersCard = homePage.getProductCardByName('Combination Pliers');
    await expect(combinationPliersCard).toHaveCount(1);
    await combinationPliersCard.click();
    await expect(homePage.getProductHeading('Combination Pliers')).toBeVisible();
    await checkoutPage.addToCartButton.click();
    await expect(homePage.productAddedAlert).toContainText('Product added to shopping cart.');
    await homePage.shoppingCart.click();
    await expect(page).toHaveURL(/\/checkout$/);

    const combinationPliersRow = checkoutPage.getCartRow('Combination Pliers');
    const quantityInput = checkoutPage.getCartProductQuantity('Combination Pliers');

    await expect(checkoutPage.cartRows).toHaveCount(1);
    await expect(combinationPliersRow).toHaveCount(1);
    await expect(quantityInput).toHaveValue('1');
    await expect(checkoutPage.cartTotal).toHaveText('$14.15');

    await quantityInput.fill('0');
    await quantityInput.press('Tab');

    await expect(quantityInput).toHaveValue('1');
    await expect(combinationPliersRow).toHaveCount(1);
    await expect(checkoutPage.cartTotal).toHaveText('$14.15');
  });

  test('Empty cart has no product removal action', async ({ page, homePage, checkoutPage }) => {
    await checkoutPage.navigateToCart();
    await expect(page).toHaveURL(/\/checkout$/);
    await expect(page).toHaveTitle(/Checkout - Practice Software Testing - Toolshop/);

    await expect(checkoutPage.cartRows).toHaveCount(0);
    await expect(checkoutPage.cartRemoveButtons).toHaveCount(0);
    await expect(checkoutPage.continueShoppingButton).toHaveCount(0);

    await checkoutPage.shopHomeLink.click();
    await expect(page).toHaveURL('/');
    await expect(homePage.productGrid).toBeVisible();
  });
});

// Deze test dient alleen om de UI te openen
test('go to page', async ({ homePage }) => {
  await homePage.navigateTo();
});