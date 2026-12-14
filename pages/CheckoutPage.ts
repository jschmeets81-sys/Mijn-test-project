import {
  expect,
  type APIRequestContext,
  type Locator,
  type Page,
} from '@playwright/test';
import type { ProductsResponse, ShopProduct } from './HomePage';

export class CheckoutPage {
  page: Page;
  addToCartButton: Locator;
  cartTable: Locator;
  cartRows: Locator;
  cartTotal: Locator;
  cartRemoveButtons: Locator;
  continueShoppingButton: Locator;
  shopHomeLink: Locator;
  proceedFromCartButton: Locator;
  loginHeading: Locator;
  loginEmail: Locator;
  loginPassword: Locator;
  loginButton: Locator;
  signedInCheckoutMessage: Locator;
  continueCheckoutButton: Locator;
  billingHeading: Locator;
  country: Locator;
  postalCode: Locator;
  houseNumber: Locator;
  street: Locator;
  city: Locator;
  state: Locator;
  billingProceedButton: Locator;
  paymentMethod: Locator;
  checkPaymentButton: Locator;
  paymentSuccessMessage: Locator;
  confirmOrderButton: Locator;
  orderConfirmation: Locator;

  constructor(page: Page) {
    this.page = page;
    this.addToCartButton = page.getByRole('button', { name: 'Add to cart' });
    this.cartTable = page.getByRole('table');
    this.cartRows = this.cartTable.locator('tbody tr');
    this.cartTotal = page.locator('[data-test="cart-total"]');
    this.cartRemoveButtons = page.locator('a.btn-danger, button.btn-danger');
    this.continueShoppingButton = page.getByRole('button', {
      name: 'Continue Shopping',
    });
    this.shopHomeLink = page.getByRole('link', {
      name: 'Practice Software Testing - Toolshop',
    });
    this.proceedFromCartButton = page.locator('[data-test="proceed-1"]');
    this.loginHeading = page.getByRole('heading', { name: 'Login', exact: true });
    this.loginEmail = page.locator('[data-test="email"]');
    this.loginPassword = page.locator('[data-test="password"]');
    this.loginButton = page.getByRole('button', { name: 'Login' });
    this.signedInCheckoutMessage = page.getByText(
      'you are already logged in. You can proceed to checkout.'
    );
    this.continueCheckoutButton = page.getByRole('button', {
      name: 'Proceed to checkout',
      exact: true,
    });
    this.billingHeading = page.getByRole('heading', { name: 'Billing Address' });
    this.country = page.locator('[data-test="country"]');
    this.postalCode = page.locator('[data-test="postal_code"]');
    this.houseNumber = page.locator('[data-test="house_number"]');
    this.street = page.locator('[data-test="street"]');
    this.city = page.locator('[data-test="city"]');
    this.state = page.locator('[data-test="state"]');
    this.billingProceedButton = page.locator('[data-test="proceed-3"]');
    this.paymentMethod = page.locator('[data-test="payment-method"]');
    this.checkPaymentButton = page.getByRole('button', { name: 'Check payment' });
    this.paymentSuccessMessage = page.getByText('Payment was successful');
    this.confirmOrderButton = page.getByRole('button', { name: 'Confirm', exact: true });
    this.orderConfirmation = page.getByText('Thanks for your order!');
  }

  getCartRow(productName: string): Locator {
    const productTitle = this.page.locator('[data-test="product-title"]', {
      hasText: new RegExp(`^${productName}`),
    });

    return this.cartRows.filter({ has: productTitle });
  }

  getCartProductQuantity(productName: string): Locator {
    return this.getCartRow(productName).locator('[data-test="product-quantity"]');
  }

  getCartProductPrice(productName: string): Locator {
    return this.getCartRow(productName).locator('[data-test="product-price"]');
  }

  getCartLinePrice(productName: string): Locator {
    return this.getCartRow(productName).locator('[data-test="line-price"]');
  }

  getCartRemoveButton(productName: string): Locator {
    return this.getCartRow(productName).locator('a.btn-danger');
  }

  static async getRandomInStockProducts(
    request: APIRequestContext,
    productCount: number
  ): Promise<ShopProduct[]> {
    if (productCount < 1) {
      throw new Error('The number of products to buy must be at least one.');
    }

    const apiUrl = 'https://api.practicesoftwaretesting.com/products';
    const firstResponse = await request.get(`${apiUrl}?page=1`);

    if (!firstResponse.ok()) {
      throw new Error(`Could not load products (HTTP ${firstResponse.status()}).`);
    }

    const firstPage = (await firstResponse.json()) as ProductsResponse;
    const availableProducts: ShopProduct[] = [];

    for (const product of firstPage.data) {
      if (product.in_stock) {
        availableProducts.push(product);
      }
    }

    for (let pageNumber = 2; pageNumber <= firstPage.last_page; pageNumber++) {
      const response = await request.get(`${apiUrl}?page=${pageNumber}`);

      if (!response.ok()) {
        throw new Error(
          `Could not load products on page ${pageNumber} (HTTP ${response.status()}).`
        );
      }

      const page = (await response.json()) as ProductsResponse;

      for (const product of page.data) {
        if (product.in_stock) {
          availableProducts.push(product);
        }
      }
    }

    if (availableProducts.length < productCount) {
      throw new Error(
        `Only ${availableProducts.length} in-stock products are available; ${productCount} are required.`
      );
    }

    const selectedProducts: ShopProduct[] = [];

    for (let productNumber = 0; productNumber < productCount; productNumber++) {
      const randomIndex = Math.floor(Math.random() * availableProducts.length);
      const selectedProduct = availableProducts[randomIndex];

      if (!selectedProduct) {
        throw new Error('Could not select an in-stock product.');
      }

      selectedProducts.push(selectedProduct);
      availableProducts.splice(randomIndex, 1);
    }

    return selectedProducts;
  }

  async addProductsToCart(products: ShopProduct[]) {
    for (const product of products) {
      await this.page.goto(`/product/${product.id}`);
      await expect(this.addToCartButton).toBeEnabled();
      await this.addToCartButton.click();
      await expect(this.page.getByRole('alert')).toContainText(
        'Product added to shopping cart.'
      );
    }
  }

  async navigateToCart() {
    await this.page.goto('/checkout');
  }

  async expectProductsInCart(products: ShopProduct[]) {
    await expect(this.cartTable).toBeVisible();

    for (const product of products) {
      await expect(
        this.cartTable.getByText(product.name, { exact: true })
      ).toBeVisible();
    }
  }

  async proceedFromCart() {
    await this.proceedFromCartButton.click();
  }

  async signInDuringCheckout(email: string, password: string) {
    await this.loginEmail.fill(email);
    await this.loginPassword.fill(password);
    await this.loginButton.click();
    await expect(this.signedInCheckoutMessage).toBeVisible();
    await this.continueToBillingAddress();
  }

  async continueToBillingAddress() {
    await this.continueCheckoutButton.click();
    await expect(this.billingHeading).toBeVisible();
  }

  async completeCheckout() {
    const countryValue = await this.country.inputValue();
    const postalCodeValue = await this.postalCode.inputValue();
    const streetValue = await this.street.inputValue();
    const cityValue = await this.city.inputValue();
    const stateValue = await this.state.inputValue();

    const addressIsAlreadyFilled =
      countryValue === 'NL' &&
      postalCodeValue === '1234 AB' &&
      streetValue !== '' &&
      cityValue !== '' &&
      stateValue !== '';

    if (!addressIsAlreadyFilled) {
      await this.country.selectOption('NL');
      await this.postalCode.fill('');
      await this.postalCode.fill('1234 AB');

      const postcodeResponsePromise = this.page.waitForResponse(
        response => {
          const url = new URL(response.url());
          return (
            url.hostname === 'api.practicesoftwaretesting.com' &&
            url.pathname === '/postcode-lookup'
          );
        },
        { timeout: 15000 }
      );

      await this.houseNumber.fill('1');
      const postcodeResponse = await postcodeResponsePromise;

      if (!postcodeResponse.ok()) {
        throw new Error(
          `The postcode lookup failed (HTTP ${postcodeResponse.status()}).`
        );
      }

      await expect(
        this.page.locator('[data-test="postcode-lookup-loading"]')
      ).toBeHidden();
    } else {
      const houseNumberValue = await this.houseNumber.inputValue();
      if (houseNumberValue !== '1') {
        await this.houseNumber.fill('1');
      }
    }

    await expect(this.street).not.toHaveValue('');
    await expect(this.city).not.toHaveValue('');
    await expect(this.state).not.toHaveValue('');
    await expect(this.houseNumber).toHaveValue('1');
    await expect(this.billingProceedButton).toBeEnabled();

    await this.billingProceedButton.click();
    await this.paymentMethod.selectOption({ label: 'Cash on Delivery' });
    await this.checkPaymentButton.click();
    await expect(this.paymentSuccessMessage).toBeVisible();

    const orderResponsePromise = this.page.waitForResponse(
      response => {
        const url = new URL(response.url());
        return (
          url.hostname === 'api.practicesoftwaretesting.com' &&
          response.request().method() === 'POST'
        );
      },
      { timeout: 15000 }
    );

    await this.confirmOrderButton.click();
    const orderResponse = await orderResponsePromise;

    if (!orderResponse.ok()) {
      const orderPath = new URL(orderResponse.url()).pathname;
      throw new Error(
        `Order submission to ${orderPath} failed (HTTP ${orderResponse.status()}).`
      );
    }

    await expect(this.orderConfirmation).toBeVisible();
  }
}
