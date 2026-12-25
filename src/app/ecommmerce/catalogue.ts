import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { map } from 'rxjs';
import { SpiritualProduct } from './products';

export const API_URL = 'https://rosy.douxtelecom.com/api';

function imageUrl(value: unknown): string | undefined {
  if (typeof value !== 'string' || !value.trim()) return;
  try {
    const url = new URL(value, API_URL);
    if (url.protocol === 'https:') return url.href;
  } catch {
    // Use the illustration when an image address is invalid.
  }
  return undefined;
}

function parseArticles(data: unknown): SpiritualProduct[] {
  if (!Array.isArray(data)) throw new Error('Invalid catalogue');
  const ids = new Set<number>();
  return data.map((article) => {
    if (
      !Number.isSafeInteger(article?.id) ||
      article.id <= 0 ||
      ids.has(article.id) ||
      typeof article.name !== 'string' ||
      !article.name.trim() ||
      typeof article.description !== 'string'
    )
      throw new Error('Invalid article');
    ids.add(article.id);
    // The API has no currency field. Only show a price when its currency is known.
    const amount = String(article.price);
    const price =
      /^\d+(\.\d{1,2})?$/.test(amount) &&
      /^[A-Z]{3}$/.test(article.currency ?? '')
        ? new Intl.NumberFormat('fr-FR', {
            style: 'currency',
            currency: article.currency,
          }).format(Number(amount))
        : undefined;
    return {
      id: String(article.id),
      name: article.name.trim(),
      description: article.description,
      category:
        typeof article.category === 'string'
          ? article.category
          : 'Boutique Rosy',
      icon: '✧',
      imageUrl: imageUrl(article.image_url),
      price,
    };
  });
}

@Injectable({ providedIn: 'root' })
export class Catalogue {
  private readonly http = inject(HttpClient);
  load() {
    return this.http
      .get<unknown>(API_URL + '/articles', { timeout: 7000 })
      .pipe(map(parseArticles));
  }
}
