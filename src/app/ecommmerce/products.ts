export interface SpiritualProduct {
  id: string;
  name: string;
  category: string;
  description: string;
  icon: string;
  artClass: string;
}

export const SPIRITUAL_PRODUCTS: SpiritualProduct[] = [
  {
    id: 'huile-priere',
    name: 'Huile de prière',
    category: 'Recueillement',
    description: 'Un article pour accompagner vos temps de prière et de méditation.',
    icon: '🕊️',
    artClass: 'art-oil',
  },
  {
    id: 'bougie-priere',
    name: 'Bougie de prière',
    category: 'Prière',
    description: 'Une lumière douce pour créer un espace calme de recueillement.',
    icon: '🕯️',
    artClass: 'art-candle',
  },
  {
    id: 'bracelet-priere',
    name: 'Bracelet de prière',
    category: 'Foi au quotidien',
    description: 'Un rappel discret pour garder un moment de foi dans votre journée.',
    icon: '📿',
    artClass: 'art-bracelet',
  },
  {
    id: 'carnet-prieres',
    name: 'Carnet de prières',
    category: 'Méditation',
    description: 'Un espace pour noter vos prières, pensées et intentions.',
    icon: '📖',
    artClass: 'art-journal',
  },
];
