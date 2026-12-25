export interface SpiritualProduct {
  id: string;
  name: string;
  category: string;
  description: string;
  icon: string;
  imageUrl?: string;
  imageThumbnailUrl?: string;
  images?: ProductImage[];
  price?: string;
}

export interface ProductImage {
  id: number;
  url: string;
  thumbnail_url: string;
  is_primary: boolean;
  sort_order: number;
}

export interface Article {
  id: number;
  user_id: number;
  name: string;
  description: string;
  price: string;
  image_url: string | null;
  images?: ProductImage[];
  published_at: string | null;
  created_at: string;
  updated_at: string;
}
