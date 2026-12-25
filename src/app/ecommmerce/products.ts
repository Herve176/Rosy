export interface SpiritualProduct {
  id: string;
  name: string;
  category: string;
  description: string;
  icon: string;
  imageUrl?: string;
  price?: string;
}

export interface Article {
  id: number;
  user_id: number;
  name: string;
  description: string;
  price: string;
  image_url: string | null;
  published_at: string | null;
  created_at: string;
  updated_at: string;
}
