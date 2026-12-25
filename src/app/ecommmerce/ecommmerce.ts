import { Auth } from '../account/auth';
import { apiError } from '../api-error';
import { Subscription, map } from 'rxjs';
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
import { ActivatedRoute, RouterLink } from '@angular/router';
import { CartService } from '../panier/cart.service';
import { type SpiritualProduct } from './products';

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

  readonly auth = inject(Auth);
  private readonly route = inject(ActivatedRoute);
  readonly detail = signal(this.route.snapshot.paramMap.get('id'));
  readonly message = signal('');
  protected readonly activeImage = signal<string | null>(null);
  private request?: Subscription;

  constructor() {
    afterNextRender(() =>
      this.route.paramMap
        .pipe(takeUntilDestroyed(this.destroyRef))
        .subscribe((params) => {
          this.detail.set(params.get('id'));
          this.refresh();
        }),
    );
  }

  protected refresh(): void {
    this.request?.unsubscribe();
    this.products.set([]);
    this.activeImage.set(null);
    this.state.set('loading');
    const id = this.detail();
    if (
      id !== null &&
      (!/^[1-9]\d*$/.test(id) || !Number.isSafeInteger(Number(id)))
    ) {
      this.message.set('Article introuvable.');
      this.state.set('offline');
      return;
    }
    const source = id
      ? this.catalogue.get(id).pipe(map((item) => [item]))
      : this.catalogue.load();
    this.request = source.pipe(takeUntilDestroyed(this.destroyRef)).subscribe({
      next: (products) => {
        this.products.set(products);
        this.state.set('ready');
      },
      error: (err) => {
        this.message.set(apiError(err));
        this.state.set('offline');
      },
    });
  }

  protected selectImage(url: string): void {
    this.activeImage.set(url);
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
