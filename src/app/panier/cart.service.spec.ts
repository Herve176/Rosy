import { CartService } from './cart.service';
import { SPIRITUAL_PRODUCTS } from '../ecommmerce/products';

describe('CartService', () => {
  it('adds products and increments the quantity of an existing product', () => {
    const cart = new CartService();
    const product = SPIRITUAL_PRODUCTS[0];

    cart.addProduct(product);
    cart.addProduct(product);

    expect(cart.itemCount()).toBe(2);
    expect(cart.items()).toEqual([{ product, quantity: 2 }]);
  });

  it('removes a product when its quantity is decreased to zero', () => {
    const cart = new CartService();
    const product = SPIRITUAL_PRODUCTS[0];

    cart.addProduct(product);
    cart.decreaseProduct(product.id);

    expect(cart.itemCount()).toBe(0);
    expect(cart.items()).toEqual([]);
  });
});
