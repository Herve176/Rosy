import { TestBed } from '@angular/core/testing';
import { CartService } from './cart.service';
const sample = {
  id: '1',
  name: 'Huile',
  category: 'Rosy',
  description: 'Flacon',
  icon: '✧',
};

describe('CartService', () => {
  beforeEach(() => {
    localStorage.removeItem('rosy.cart.v1');
    TestBed.inject(CartService);
    TestBed.tick();
  });

  it('restores quantities across sessions', () => {
    TestBed.inject(CartService).addProduct(sample);
    TestBed.tick();
    TestBed.resetTestingModule();
    const restored = TestBed.inject(CartService);
    TestBed.tick();
    expect(restored.itemCount()).toBe(1);
  });

  it('adds products and increments the quantity of an existing product', () => {
    const cart = TestBed.inject(CartService);
    const product = sample;

    cart.addProduct(product);
    cart.addProduct(product);

    expect(cart.itemCount()).toBe(2);
    expect(cart.items()).toEqual([{ product, quantity: 2 }]);
  });

  it('removes a product when its quantity is decreased to zero', () => {
    const cart = TestBed.inject(CartService);
    const product = sample;

    cart.addProduct(product);
    cart.decreaseProduct(product.id);

    expect(cart.itemCount()).toBe(0);
    expect(cart.items()).toEqual([]);
  });
});
