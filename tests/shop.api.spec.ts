import { test, expect } from '@playwright/test';
import { HomePage, type ProductsResponse } from '../pages/HomePage';

// API-tests controleren de sortering rechtstreeks, zonder de browserinterface te gebruiken

test.describe('Online Toolshop - API Tests, product response', () => {
  test('Products response contains the required product data', async ({ request }) => {
    const response = await request.get(
      'https://api.practicesoftwaretesting.com/products?page=1'
    );
    expect(response.ok()).toBeTruthy();

    const productsResponse = (await response.json()) as ProductsResponse;

    expect(productsResponse.current_page).toBe(1);
    expect(productsResponse.last_page).toBeGreaterThanOrEqual(1);
    expect(productsResponse.data.length).toBeGreaterThan(0);

    for (const product of productsResponse.data) {
      expect(product.id).not.toBe('');
      expect(product.name.trim().length).toBeGreaterThan(0);
      expect(Number.isFinite(product.price)).toBe(true);
      expect(product.price).toBeGreaterThanOrEqual(0);
      expect(typeof product.in_stock).toBe('boolean');
      expect(product.category.id).not.toBe('');
      expect(product.brand.id).not.toBe('');
    }
  });
});

// Deze tests controleren de sortering van producten op naam via de API
test.describe('Online Toolshop - API Tests, products in alphabetical ascendant and descendant order', () => {
  
  test('Products alphabetical ascendant A-Z, on 1 page', async ({ request }) => {
    const productNames: string[] = [];
    const apiUrl = 'https://api.practicesoftwaretesting.com/products';

    const firstResponse = await request.get(`${apiUrl}?sort=name%2Casc&page=1`);
    expect(firstResponse.ok()).toBeTruthy();

    const firstPage = (await firstResponse.json()) as ProductsResponse;
    for (const product of firstPage.data) {
      productNames.push(product.name);
    }

    // Vergelijk de API-volgorde met een gesorteerde kopie van dezelfde productnamen.
    const alphabeticallySorted = [...productNames].sort((a, b) =>
      a.localeCompare(b)
    );

    expect(productNames).toEqual(alphabeticallySorted);

    console.log(productNames);
  });
  
test('Products alphabetical descendant Z-A, on 1 page', async ({ request }) => {
    const productNames: string[] = [];
    const apiUrl = 'https://api.practicesoftwaretesting.com/products';

    const firstResponse = await request.get(`${apiUrl}?sort=name%2Cdesc&page=1`);
    expect(firstResponse.ok()).toBeTruthy();

    const firstPage = (await firstResponse.json()) as ProductsResponse;
    for (const product of firstPage.data) {
      productNames.push(product.name);
    }

    const alphabeticallySorted = [...productNames].sort((a, b) =>
      b.localeCompare(a)
    );

    expect(productNames).toEqual(alphabeticallySorted);

    console.log(productNames);
  });

  test('Products alphabetical ascendant A-Z, on all pages', async ({ request }) => {
    const productNames: string[] = [];
    const apiUrl = 'https://api.practicesoftwaretesting.com/products';

    const firstResponse = await request.get(`${apiUrl}?sort=name%2Casc&page=1`);
    expect(firstResponse.ok()).toBeTruthy();

    const firstPage = (await firstResponse.json()) as ProductsResponse;
    for (const product of firstPage.data) {
      productNames.push(product.name);
    }

    // last_page uit het eerste antwoord vertelt hoeveel extra pagina's opgehaald moeten worden.
    for (let pageNumber = 2; pageNumber <= firstPage.last_page; pageNumber++) {
      const response = await request.get(
        `${apiUrl}?sort=name%2Casc&page=${pageNumber}`
      );
      expect(response.ok()).toBeTruthy();

      const page = (await response.json()) as ProductsResponse;
      for (const product of page.data) {
        productNames.push(product.name);
      }
    }

    const alphabeticallySorted = [...productNames].sort((a, b) =>
      a.localeCompare(b)
    );

    expect(productNames).toEqual(alphabeticallySorted);

    console.log(productNames);
  });

  test('Products alphabetical descendant Z-A, on all pages', async ({ request }) => {
    const productNames: string[] = [];
    const apiUrl = 'https://api.practicesoftwaretesting.com/products';

    const firstResponse = await request.get(`${apiUrl}?sort=name%2Cdesc&page=1`);
    expect(firstResponse.ok()).toBeTruthy();

    const firstPage = (await firstResponse.json()) as ProductsResponse;
    for (const product of firstPage.data) {
      productNames.push(product.name);
    }

    for (let pageNumber = 2; pageNumber <= firstPage.last_page; pageNumber++) {
      const response = await request.get(
        `${apiUrl}?sort=name%2Cdesc&page=${pageNumber}`
      );
      expect(response.ok()).toBeTruthy();

      const page = (await response.json()) as ProductsResponse;
      for (const product of page.data) {
        productNames.push(product.name);
      }
    }

    const alphabeticallyDescendantSorted = [...productNames].sort((a, b) =>
      b.localeCompare(a)
    );

    expect(productNames).toEqual(alphabeticallyDescendantSorted);

    console.log(productNames);
  });
});

// Deze tests controleren de sortering van producten op prijs via de API
test.describe('Online Toolshop - API Tests, prices in ascendant and descendant order', () => {
  
  test('Products prices ascending, on 1 page', async ({ request }) => {
    const productPrices: string[] = [];
    const apiUrl = 'https://api.practicesoftwaretesting.com/products';

    const firstResponse = await request.get(
      `${apiUrl}?sort=price%2Casc&page=1`
    );
    expect(firstResponse.ok()).toBeTruthy();

    const firstPage = (await firstResponse.json()) as ProductsResponse;
    // Gebruik dezelfde prijsnotatie en numerieke vergelijking als de UI-tests.
    for (const product of firstPage.data) {
      productPrices.push(HomePage.formatPrice(product.price));
    }

    const sortedPrices = [...productPrices].sort(HomePage.comparePrices);
    expect(productPrices).toEqual(sortedPrices);

    console.log(productPrices);
  });

  test('Products prices descending, on 1 page', async ({ request }) => {
    const productPrices: string[] = [];
    const apiUrl = 'https://api.practicesoftwaretesting.com/products';

    const firstResponse = await request.get(
      `${apiUrl}?sort=price%2Cdesc&page=1`
    );
    expect(firstResponse.ok()).toBeTruthy();

    const firstPage = (await firstResponse.json()) as ProductsResponse;
    for (const product of firstPage.data) {
      productPrices.push(HomePage.formatPrice(product.price));
    }

    const sortedPrices = [...productPrices].sort((a, b) => HomePage.comparePrices(b, a));
    expect(productPrices).toEqual(sortedPrices);

    console.log(productPrices);
  });
  
  test('Products prices ascending, on all pages', async ({ request }) => {
    const productPrices: string[] = [];
    const apiUrl = 'https://api.practicesoftwaretesting.com/products';

    const firstResponse = await request.get(
      `${apiUrl}?sort=price%2Casc&page=1`
    );
    expect(firstResponse.ok()).toBeTruthy();

    const firstPage = (await firstResponse.json()) as ProductsResponse;
    for (const product of firstPage.data) {
      productPrices.push(HomePage.formatPrice(product.price));
    }

    // Haal de overige pagina's op zodat de sortering over de volledige productlijst wordt gecontroleerd.
    for (
      let pageNumber = 2;
      pageNumber <= firstPage.last_page;
      pageNumber++
    ) {
      const response = await request.get(
        `${apiUrl}?sort=price%2Casc&page=${pageNumber}`
      );
      expect(response.ok()).toBeTruthy();

      const page = (await response.json()) as ProductsResponse;
      for (const product of page.data) {
        productPrices.push(HomePage.formatPrice(product.price));
      }
    }

    const sortedPrices = [...productPrices].sort(HomePage.comparePrices);
    expect(productPrices).toEqual(sortedPrices);

    console.log(productPrices);
  });

  test('Products prices descending, on all pages', async ({ request }) => {
    const productPrices: string[] = [];
    const apiUrl = 'https://api.practicesoftwaretesting.com/products';

    const firstResponse = await request.get(
      `${apiUrl}?sort=price%2Cdesc&page=1`
    );
    expect(firstResponse.ok()).toBeTruthy();

    const firstPage = (await firstResponse.json()) as ProductsResponse;
    for (const product of firstPage.data) {
      productPrices.push(HomePage.formatPrice(product.price));
    }

    for (
      let pageNumber = 2;
      pageNumber <= firstPage.last_page;
      pageNumber++
    ) {
      const response = await request.get(
        `${apiUrl}?sort=price%2Cdesc&page=${pageNumber}`
      );
      expect(response.ok()).toBeTruthy();

      const page = (await response.json()) as ProductsResponse;
      for (const product of page.data) {
        productPrices.push(HomePage.formatPrice(product.price));
      }
    }

    const sortedPrices = [...productPrices].sort((a, b) => HomePage.comparePrices(b, a));
    expect(productPrices).toEqual(sortedPrices);

    console.log(productPrices);
  });
});

// Deze tests controleren de sortering van producten op CO2-rating via de API
test.describe('Online Toolshop - API Tests, CO2 ratings', () => {
  const compareRatings = (left: string, right: string): number =>
    left.localeCompare(right);

  test('Products CO2 ratings ascending, on 1 page', async ({ request }) => {
    const apiUrl = 'https://api.practicesoftwaretesting.com/products';
    const response = await request.get(
      `${apiUrl}?sort=co2_rating%2Casc&page=1`
    );
    expect(response.ok()).toBeTruthy();

    const firstPage = (await response.json()) as ProductsResponse;
    const ratings: string[] = [];
    for (const product of firstPage.data) {
      ratings.push(product.co2_rating);
    }

    expect(ratings).toEqual([...ratings].sort(compareRatings));
    console.log(ratings);
  });

  test('Products CO2 ratings descending, on 1 page', async ({ request }) => {
    const apiUrl = 'https://api.practicesoftwaretesting.com/products';
    const response = await request.get(
      `${apiUrl}?sort=co2_rating%2Cdesc&page=1`
    );
    expect(response.ok()).toBeTruthy();

    const firstPage = (await response.json()) as ProductsResponse;
    const ratings: string[] = [];
    for (const product of firstPage.data) {
      ratings.push(product.co2_rating);
    }

    expect(ratings).toEqual(
      [...ratings].sort((left, right) => compareRatings(right, left))
    );
    console.log(ratings);
  });

  test('Products CO2 ratings ascending, on all pages', async ({ request }) => {
    const apiUrl = 'https://api.practicesoftwaretesting.com/products';
    const firstResponse = await request.get(
      `${apiUrl}?sort=co2_rating%2Casc&page=1`
    );
    expect(firstResponse.ok()).toBeTruthy();

    const firstPage = (await firstResponse.json()) as ProductsResponse;
    const ratings: string[] = [];
    for (const product of firstPage.data) {
      ratings.push(product.co2_rating);
    }

    for (let pageNumber = 2; pageNumber <= firstPage.last_page; pageNumber++) {
      const response = await request.get(
        `${apiUrl}?sort=co2_rating%2Casc&page=${pageNumber}`
      );
      expect(response.ok()).toBeTruthy();

      const page = (await response.json()) as ProductsResponse;
      for (const product of page.data) {
        ratings.push(product.co2_rating);
      }
    }

    expect(ratings).toEqual([...ratings].sort(compareRatings));
    console.log(ratings);
  });

  test('Products CO2 ratings descending, on all pages', async ({ request }) => {
    const apiUrl = 'https://api.practicesoftwaretesting.com/products';
    const firstResponse = await request.get(
      `${apiUrl}?sort=co2_rating%2Cdesc&page=1`
    );
    expect(firstResponse.ok()).toBeTruthy();

    const firstPage = (await firstResponse.json()) as ProductsResponse;
    const ratings: string[] = [];
    for (const product of firstPage.data) {
      ratings.push(product.co2_rating);
    }

    for (let pageNumber = 2; pageNumber <= firstPage.last_page; pageNumber++) {
      const response = await request.get(
        `${apiUrl}?sort=co2_rating%2Cdesc&page=${pageNumber}`
      );
      expect(response.ok()).toBeTruthy();

      const page = (await response.json()) as ProductsResponse;
      for (const product of page.data) {
        ratings.push(product.co2_rating);
      }
    }

    expect(ratings).toEqual(
      [...ratings].sort((left, right) => compareRatings(right, left))
    );
    console.log(ratings);
  });
});