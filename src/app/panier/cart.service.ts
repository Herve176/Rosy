import {
  afterNextRender,
  effect,
  Injectable,
  computed,
  signal,
} from '@angular/core';
import { SpiritualProduct } from '../ecommmerce/products';

export interface CartItem {
  product: SpiritualProduct;
  quantity: number;
}

const STORAGE_KEY = 'rosy.cart.v1';

function restoreCart(): CartItem[] {
  try {
    const saved: unknown = JSON.parse(
      localStorage.getItem(STORAGE_KEY) ?? '[]',
    );
    if (!Array.isArray(saved)) return [];
    return saved.filter(
      ({ product, quantity }) =>
        Number.isSafeInteger(quantity) &&
        quantity > 0 &&
        typeof product?.id === 'string' &&
        /^[1-9][0-9]*$/.test(product.id) &&
        typeof product.name === 'string' &&
        typeof product.icon === 'string' &&
        typeof product.category === 'string' &&
        (!product.imageUrl ||
          /^https:\/\//.test(product.imageUrl) ||
          /^\/art\/[a-z-]+\.svg$/.test(product.imageUrl)),
    );
  } catch {
    return [];
  }
}

@Injectable({ providedIn: 'root' })
export class CartService {
  private readonly cartItems = signal<CartItem[]>([]);

  private readonly restored = signal(false);

  constructor() {
    afterNextRender(() => {
      this.cartItems.set(restoreCart());
      this.restored.set(true);
    });
    effect(() => {
      if (!this.restored()) return;
      const items = this.cartItems();
      try {
        if (items.length)
          localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
        else localStorage.removeItem(STORAGE_KEY);
      } catch {
        // Keep the cart usable when browser storage is disabled.
      }
    });
  }

  readonly items = this.cartItems.asReadonly();
  readonly itemCount = computed(() =>
    this.cartItems().reduce((count, item) => count + item.quantity, 0),
  );

  addProduct(product: SpiritualProduct): void {
    this.cartItems.update((items) => {
      const existingItem = items.find((item) => item.product.id === product.id);

      if (existingItem) {
        return items.map((item) =>
          item.product.id === product.id
            ? { product, quantity: item.quantity + 1 }
            : item,
        );
      }

      return [...items, { product, quantity: 1 }];
    });
  }

  decreaseProduct(productId: string): void {
    this.cartItems.update((items) =>
      items
        .map((item) =>
          item.product.id === productId
            ? { ...item, quantity: item.quantity - 1 }
            : item,
        )
        .filter((item) => item.quantity > 0),
    );
  }

  removeProduct(productId: string): void {
    this.cartItems.update((items) =>
      items.filter((item) => item.product.id !== productId),
    );
  }
}
