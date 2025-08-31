export interface Category {
  id: string;
  name: string;
  description: string;
}

export interface Product {
  id: string;
  name: string;
  description: string;
  price: number;
  categoryId: string;
  category: string;
  stock: number;
  image: string;
}

export interface Game {
  id: string;
  title: string;
  description: string;
  price: number;
  categoryId: string;
  category: string;
  image: string;
  genre: string;
}