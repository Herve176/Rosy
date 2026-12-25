import { TestBed } from '@angular/core/testing';
import { CartService } from './cart.service';
import { SPIRITUAL_PRODUCTS } from '../ecommmerce/products';

describe('CartService', () => {
  beforeEach(() => {
    localStorage.removeItem('rosy.cart.v1');
    TestBed.inject(CartService);
    TestBed.tick();
  });

  it('restores quantities across sessions', () => {
    TestBed.inject(CartService).addProduct(SPIRITUAL_PRODUCTS[1]);
    TestBed.tick();
    TestBed.resetTestingModule();
    const restored = TestBed.inject(CartService);
    TestBed.tick();
    expect(restored.itemCount()).toBe(1);
  });

  it('adds products and increments the quantity of an existing product', () => {
    const cart = TestBed.inject(CartService);
    const product = SPIRITUAL_PRODUCTS[0];

    cart.addProduct(product);
    cart.addProduct(product);

    expect(cart.itemCount()).toBe(2);
    expect(cart.items()).toEqual([{ product, quantity: 2 }]);
  });

  it('removes a product when its quantity is decreased to zero', () => {
    const cart = TestBed.inject(CartService);
    const product = SPIRITUAL_PRODUCTS[0];

    cart.addProduct(product);
    cart.decreaseProduct(product.id);

    expect(cart.itemCount()).toBe(0);
    expect(cart.items()).toEqual([]);
  });
});
