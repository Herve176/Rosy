import { Routes } from '@angular/router';
import { Ecommmerce } from './ecommmerce/ecommmerce';
import { Home } from './home';
import { Panier } from './panier/panier';

export const routes: Routes = [
  {
    path: '',
    component: Home,
    title: 'Prophétesse Rosy | Prières et rencontres',
  },
  {
    path: 'ecommerce',
    component: Ecommmerce,
    title: 'La boutique | Prophétesse Rosy',
  },
  {
    path: 'panier',
    component: Panier,
    title: 'Mon panier | Prophétesse Rosy',
  },
];
