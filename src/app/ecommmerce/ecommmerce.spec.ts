import { provideHttpClient } from '@angular/common/http';
import {
  provideHttpClientTesting,
  HttpTestingController,
} from '@angular/common/http/testing';
import { API_URL } from './catalogue';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';

import { Ecommmerce } from './ecommmerce';
import { CartService } from '../panier/cart.service';

describe('Ecommmerce', () => {
  let component: Ecommmerce;
  let fixture: ComponentFixture<Ecommmerce>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [Ecommmerce],
      providers: [
        provideRouter([]),
        provideHttpClient(),
        provideHttpClientTesting(),
      ],
    }).compileComponents();

    localStorage.removeItem('rosy.cart.v1');
    fixture = TestBed.createComponent(Ecommmerce);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  const request = () =>
    TestBed.inject(HttpTestingController).expectOne(API_URL + '/articles');
  afterEach(() => TestBed.inject(HttpTestingController).verify());

  it('handles a blocked catalogue and retries without replacing a valid empty result', () => {
    request().flush('Access denied', { status: 403, statusText: 'Forbidden' });
    fixture.detectChanges();
    expect(fixture.nativeElement.querySelectorAll('article').length).toBe(0);
    fixture.nativeElement.querySelector('.notice button').click();
    request().flush([]);
    fixture.detectChanges();
    expect(fixture.nativeElement.querySelectorAll('article').length).toBe(0);
    expect(fixture.nativeElement.textContent).toContain(
      'Aucun article disponible',
    );
  });

  it('searches without accents and clears an empty result', () => {
    request().flush([
      { id: 1, name: 'Huile de prière', description: 'Flacon', price: '12.50' },
    ]);
    fixture.detectChanges();
    const search = fixture.nativeElement.querySelector('input');
    for (const [value, count] of [
      ['priere', 1],
      ['bougie', 0],
    ]) {
      search.value = value;
      search.dispatchEvent(new Event('input'));
      fixture.detectChanges();
      expect(fixture.nativeElement.querySelectorAll('article').length).toBe(
        count,
      );
    }
    fixture.nativeElement.querySelector('.notice button').click();
    fixture.detectChanges();
    expect(search.value).toBe('');
    expect(fixture.nativeElement.querySelectorAll('article').length).toBe(1);
  });

  it('should create', () => {
    request().flush([]);
    expect(component).toBeTruthy();
  });

  it('adds a product and briefly shows the added state', () => {
    fixture.detectChanges();
    request().flush([
      {
        id: 7,
        name: 'Chapelet',
        description: 'En bois',
        image_url: '/images/7.jpg',
        price: '20.00',
      },
    ]);
    fixture.detectChanges();
    expect(fixture.nativeElement.querySelector('img').src).toBe(
      'https://rosy.douxtelecom.com/images/7.jpg',
    );
    const button = fixture.nativeElement.querySelector(
      'button',
    ) as HTMLButtonElement;

    button.click();
    fixture.detectChanges();

    expect(TestBed.inject(CartService).itemCount()).toBe(1);
    expect(button.textContent).toContain('Ajouté au panier');
  });

  it('renders the primary thumbnail and keeps the full image in the cart', () => {
    fixture.detectChanges();
    request().flush([
      {
        id: 8,
        name: 'Bougie',
        description: 'Cire',
        price: '10.00',
        image_url: 'https://rosy.douxtelecom.com/products/full.webp',
        images: [
          {
            id: 3,
            url: 'https://rosy.douxtelecom.com/api/images/products/full.webp',
            thumbnail_url:
              'https://rosy.douxtelecom.com/api/images/products/thumb.webp',
            is_primary: true,
            sort_order: 0,
          },
        ],
      },
    ]);
    fixture.detectChanges();
    const image = fixture.nativeElement.querySelector(
      '.product-art img',
    ) as HTMLImageElement;
    expect(image.src).toContain('/thumb.webp');
    fixture.nativeElement.querySelector('.product-link').click();
    expect(TestBed.inject(CartService).items()[0].product.imageUrl).toContain(
      '/full.webp',
    );
  });
});
