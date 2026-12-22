import { Component, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { CartService } from '../panier/cart.service';
import { SPIRITUAL_PRODUCTS } from './products';

@Component({
  selector: 'app-ecommmerce',
  imports: [RouterLink],
  templateUrl: './ecommmerce.html',
  styleUrl: './ecommmerce.scss',
})
export class Ecommmerce {
  protected readonly products = SPIRITUAL_PRODUCTS;
  protected readonly cart = inject(CartService);
}
