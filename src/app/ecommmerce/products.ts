export interface SpiritualProduct {
  id: string;
  name: string;
  category: string;
  description: string;
  icon: string;
  imageUrl?: string;
  price?: string;
}

export const SPIRITUAL_PRODUCTS: SpiritualProduct[] = [
  {
    id: 'huile-priere',
    imageUrl: '/art/huile-priere.svg',
    name: 'Huile de prière',
    category: 'Recueillement',
    description: 'Un article pour accompagner vos temps de prière et de méditation.',
    icon: '🕊️',
  },
  {
    id: 'bougie-priere',
    imageUrl: '/art/bougie-priere.svg',
    name: 'Bougie de prière',
    category: 'Prière',
    description: 'Une lumière douce pour créer un espace calme de recueillement.',
    icon: '🕯️',
  },
  {
    id: 'bracelet-priere',
    imageUrl: '/art/bracelet-priere.svg',
    name: 'Bracelet de prière',
    category: 'Foi au quotidien',
    description: 'Un rappel discret pour garder un moment de foi dans votre journée.',
    icon: '📿',
  },
  {
    id: 'carnet-prieres',
    imageUrl: '/art/carnet-prieres.svg',
    name: 'Carnet de prières',
    category: 'Méditation',
    description: 'Un espace pour noter vos prières, pensées et intentions.',
    icon: '📖',
  },
];
