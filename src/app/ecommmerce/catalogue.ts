import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { map } from 'rxjs';
import { Article, ProductImage, SpiritualProduct } from './products';

import { environment } from '../../environments/environment';
export const API_URL = environment.apiUrl;

function imageUrl(value: unknown): string | undefined {
  if (typeof value !== 'string' || !value.trim()) return;
  try {
    const url = new URL(value, API_URL);
    const api = new URL(API_URL);
    const localHttp =
      api.protocol === 'http:' &&
      ['localhost', '127.0.0.1', '[::1]'].includes(api.hostname);
    if (
      url.protocol === 'https:' ||
      (localHttp && url.origin === api.origin)
    )
      return url.href;
  } catch {
    // Use the illustration when an image address is invalid.
  }
  return undefined;
}

const formatter = new Intl.NumberFormat('fr-FR', {
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
});

function product(article: Article): SpiritualProduct {
  if (
    !Number.isSafeInteger(article?.id) ||
    article.id <= 0 ||
    typeof article.name !== 'string' ||
    !article.name.trim() ||
    typeof article.description !== 'string' ||
    typeof article.price !== 'string' ||
    !/^\d+(\.\d{1,2})?$/.test(article.price)
  )
    throw new Error('Invalid article');
  const images = Array.isArray(article.images)
    ? article.images
        .filter(
          (image): image is ProductImage =>
            Number.isSafeInteger(image?.id) &&
            image.id > 0 &&
            typeof image.is_primary === 'boolean' &&
            Number.isSafeInteger(image.sort_order),
        )
        .map((image) => ({
          ...image,
          url: imageUrl(image.url),
          thumbnail_url: imageUrl(image.thumbnail_url),
        }))
        .filter(
          (image): image is ProductImage =>
            !!image.url && !!image.thumbnail_url,
        )
        .sort((a, b) => a.sort_order - b.sort_order)
    : [];
  const primary = images.find((image) => image.is_primary);
  return {
    id: String(article.id),
    name: article.name.trim(),
    description: article.description,
    category: 'Boutique Rosy',
    icon: '✧',
    imageUrl: primary?.url ?? imageUrl(article.image_url),
    imageThumbnailUrl: primary?.thumbnail_url,
    images,
    price: formatter.format(Number(article.price)),
  };
}

@Injectable({ providedIn: 'root' })
export class Catalogue {
  private readonly http = inject(HttpClient);
  load() {
    return this.http
      .get<Article[]>(API_URL + '/articles', { timeout: 10000 })
      .pipe(
        map((items) => {
          if (!Array.isArray(items)) throw new Error('Invalid catalogue');
          const products = items.map(product);
          if (new Set(products.map((item) => item.id)).size !== products.length)
            throw new Error('Duplicate article');
          return products;
        }),
      );
  }
  get(id: string) {
    return this.http
      .get<Article>(API_URL + '/articles/' + id, { timeout: 10000 })
      .pipe(
        map((item) => {
          const result = product(item);
          if (result.id !== id) throw new Error('Wrong article');
          return result;
        }),
      );
  }
}
