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
  it('loads one public product by id and handles a missing image and a new id', async () => {
    const page = await RouterTestingHarness.create('/ecommerce/1');
    const http = TestBed.inject(HttpTestingController);
    http.expectOne({ method: 'GET', url: API_URL + '/articles/1' }).flush({
      id: 1,
      name: 'Rosy',
      description: 'Test',
      price: '29.99',
      image_url: null,
    });
    page.detectChanges();
    expect(page.routeNativeElement?.textContent).toContain('29,99');
    expect(
      page.routeNativeElement?.querySelector('.product-art span'),
    ).toBeTruthy();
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
