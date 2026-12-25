import { authGuard } from './account/auth';
import { Account } from './account/account';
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
  {
    path: 'ecommerce/:id',
    component: Ecommmerce,
    title: 'Détail de l’article | Prophétesse Rosy',
  },
  {
    path: 'connexion',
    component: Account,
    title: 'Connexion | Prophétesse Rosy',
  },
  {
    path: 'compte',
    component: Account,
    canActivate: [authGuard],
    title: 'Mon compte | Prophétesse Rosy',
  },
];
