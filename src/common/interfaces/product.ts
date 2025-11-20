export interface ExternalRatingProduct {
  rate: number;
  count: number;
}

export interface ExternalProduct {
  id: number;
  title: string;
  price: number;
  category: string;
  image: string;
  rating: ExternalRatingProduct;
}