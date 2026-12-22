import { Routes } from '@angular/router';
import { Ecommmerce } from './ecommmerce/ecommmerce';
import { Home } from './home';
import { Panier } from './panier/panier';

export const routes: Routes = [
  {
    path: '',
    component: Home,
  },
  {
    path: 'ecommerce',
    component: Ecommmerce,
  },
  {
    path: 'panier',
    component: Panier,
  },
];
