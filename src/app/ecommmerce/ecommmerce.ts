import { Component, inject, OnDestroy, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { CartService } from '../panier/cart.service';
import { SPIRITUAL_PRODUCTS, type SpiritualProduct } from './products';

@Component({
  selector: 'app-ecommmerce',
  imports: [RouterLink],
  templateUrl: './ecommmerce.html',
  styleUrl: './ecommmerce.scss',
})
export class Ecommmerce implements OnDestroy {
  protected readonly products = SPIRITUAL_PRODUCTS;
  protected readonly cart = inject(CartService);
  protected readonly addedProductId = signal<string | null>(null);
  private feedbackTimer: ReturnType<typeof setTimeout> | undefined;

  protected addToCart(product: SpiritualProduct): void {
    this.cart.addProduct(product);
    this.addedProductId.set(product.id);

    if (this.feedbackTimer) {
      clearTimeout(this.feedbackTimer);
    }

    this.feedbackTimer = setTimeout(() => {
      this.addedProductId.set(null);
      this.feedbackTimer = undefined;
    }, 1000);
  }

  ngOnDestroy(): void {
    if (this.feedbackTimer) {
      clearTimeout(this.feedbackTimer);
    }
  }
}
