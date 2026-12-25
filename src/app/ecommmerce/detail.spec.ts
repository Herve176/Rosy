import { provideHttpClient } from '@angular/common/http';
import {
  HttpTestingController,
  provideHttpClientTesting,
} from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';
import { routes } from '../app.routes';
import { API_URL } from './catalogue';

describe('Product detail', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        provideRouter(routes),
        provideHttpClient(),
        provideHttpClientTesting(),
      ],
    });
  });
  afterEach(() => TestBed.inject(HttpTestingController).verify());
  it('shows the public product gallery and handles a missing product', async () => {
    const page = await RouterTestingHarness.create('/ecommerce/1');
    const http = TestBed.inject(HttpTestingController);
    http.expectOne({ method: 'GET', url: API_URL + '/articles/1' }).flush({
      id: 1,
      name: 'Rosy',
      description: 'Test',
      price: '29.99',
      image_url: null,
      images: [
        {
          id: 4,
          url: 'https://rosy.douxtelecom.com/api/images/products/front.webp',
          thumbnail_url:
            'https://rosy.douxtelecom.com/api/images/products/front-thumb.webp',
          is_primary: true,
          sort_order: 0,
        },
        {
          id: 5,
          url: 'https://rosy.douxtelecom.com/api/images/products/back.webp',
          thumbnail_url:
            'https://rosy.douxtelecom.com/api/images/products/back-thumb.webp',
          is_primary: false,
          sort_order: 1,
        },
      ],
    });
    page.detectChanges();
    expect(page.routeNativeElement?.textContent).toContain('29,99');
    expect(
      page.routeNativeElement?.querySelector('.product-art > span'),
    ).toBeTruthy();
    const mainImage = page.routeNativeElement?.querySelector(
      '.product-art img',
    ) as HTMLImageElement;
    expect(mainImage.src).toContain('/front.webp');
    const thumbnails = page.routeNativeElement?.querySelectorAll(
      '.gallery-thumbnails button',
    );
    expect(thumbnails).toHaveLength(2);
    thumbnails?.[1].dispatchEvent(new Event('click'));
    page.detectChanges();
    expect(mainImage.src).toContain('/back.webp');
    await page.navigateByUrl('/ecommerce/2');
    http
      .expectOne(API_URL + '/articles/2')
      .flush({}, { status: 404, statusText: 'Missing' });
    page.detectChanges();
    expect(page.routeNativeElement?.textContent).toContain('introuvable');
    expect(page.routeNativeElement?.querySelector('article')).toBeNull();
  });
  it('rejects invalid IDs without making a request', async () => {
    const page = await RouterTestingHarness.create('/ecommerce/bad');
    expect(page.routeNativeElement?.textContent).toContain('introuvable');
  });
});
