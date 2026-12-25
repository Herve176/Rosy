import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { Catalogue } from './catalogue';
import {
  afterNextRender,
  computed,
  DestroyRef,
  Component,
  inject,
  OnDestroy,
  signal,
} from '@angular/core';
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
  private readonly catalogue = inject(Catalogue);
  private readonly destroyRef = inject(DestroyRef);
  protected readonly products = signal<SpiritualProduct[]>([]);
  protected readonly state = signal<'loading' | 'ready' | 'offline'>('loading');
  protected readonly query = signal('');
  protected readonly results = computed(() => {
    const normalize = (text: string) =>
      text.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase();
    const term = normalize(this.query().trim());
    return this.products().filter((p) =>
      normalize([p.name, p.category, p.description].join(' ')).includes(term),
    );
  });

  constructor() {
    afterNextRender(() => this.refresh());
  }

  protected refresh(): void {
    this.state.set('loading');
    this.catalogue
      .load()
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: (products) => {
          this.products.set(products);
          this.state.set('ready');
        },
        error: () => {
          this.products.set(SPIRITUAL_PRODUCTS);
          this.state.set('offline');
        },
      });
  }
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
