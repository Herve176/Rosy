import { Component, computed, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { CartService } from './cart.service';

@Component({
  selector: 'app-panier',
  imports: [RouterLink],
  templateUrl: './panier.html',
  styleUrl: './panier.scss',
})
export class Panier {
  protected readonly cart = inject(CartService);
  protected readonly orderUrl = computed(() => {
    const items = this.cart.items().map(
      ({ product, quantity }) => `- ${product.name} (quantité : ${quantity})`,
    );
    const message = encodeURIComponent(
      `Bonjour, je souhaite connaître les prix et disponibilités pour :\n${items.join('\n')}`,
    );

    return `https://wa.me/393200374288?text=${message}`;
  });
}
