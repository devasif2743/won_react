import React, {useEffect, createContext, useContext, useState, ReactNode } from 'react';
import { Product, Game, Category } from '@/types/product';
import { Order, Return, CartItem } from '@/types/order';

interface DataContextType {
  // Products
  products: Product[];
  addProduct: (product: Omit<Product, 'id'>) => void;
  updateProduct: (id: string, product: Partial<Product>) => void;
  deleteProduct: (id: string) => void;
  
  // Games
  games: Game[];
  addGame: (game: Omit<Game, 'id'>) => void;
  updateGame: (id: string, game: Partial<Game>) => void;
  deleteGame: (id: string) => void;
  
  // Categories
  categories: Category[];
  addCategory: (category: Omit<Category, 'id'>) => void;
  updateCategory: (id: string, category: Partial<Category>) => void;
  deleteCategory: (id: string) => void;
  
  // Orders
  orders: Order[];
  addOrder: (order: Omit<Order, 'id'>) => void;
  updateOrderStatus: (id: string, status: Order['status']) => void;
  
  // Returns
  returns: Return[];
  addReturn: (returnData: Omit<Return, 'id'>) => void;
  updateReturn: (id: string, returnData: Partial<Return>) => void;
  
  // Cart
  cart: CartItem[];
  addToCart: (item: Omit<CartItem, 'id'>) => void;
  removeFromCart: (id: string) => void;
  updateCartItem: (id: string, quantity: number) => void;
  clearCart: () => void;
}

const DataContext = createContext<DataContextType | undefined>(undefined);

// Mock data
const mockCategories: Category[] = [
  { id: '1', name: 'Action Games', description: 'Fast-paced action games' },
  { id: '2', name: 'RPG Games', description: 'Role-playing games' },
  { id: '3', name: 'Electronics', description: 'Gaming electronics and accessories' },
  { id: '4', name: 'Merchandise', description: 'Gaming merchandise and collectibles' },
];

const mockProducts: Product[] = [
  { id: '1', name: 'Gaming Headset', description: 'High-quality gaming headset', price: 99.99, categoryId: '3', category: 'Electronics', stock: 25, image: '/placeholder.svg' },
  { id: '2', name: 'Gaming Mouse', description: 'Precision gaming mouse', price: 49.99, categoryId: '3', category: 'Electronics', stock: 30, image: '/placeholder.svg' },
  { id: '3', name: 'T-Shirt', description: 'Gaming-themed t-shirt', price: 24.99, categoryId: '4', category: 'Merchandise', stock: 50, image: '/placeholder.svg' },
];

const mockGames: Game[] = [
  { id: '1', title: 'Cyber Adventure', description: 'Futuristic action game', price: 59.99, categoryId: '1', category: 'Action Games', image: '/placeholder.svg', genre: 'Action' },
  { id: '2', title: 'Fantasy Quest', description: 'Epic fantasy RPG', price: 69.99, categoryId: '2', category: 'RPG Games', image: '/placeholder.svg', genre: 'RPG' },
];

export const DataProvider = ({ children }: { children: ReactNode }) => {
  const [products, setProducts] = useState<Product[]>(mockProducts);
  const [games, setGames] = useState<Game[]>(mockGames);
  const [categories, setCategories] = useState<Category[]>(mockCategories);
  const [orders, setOrders] = useState<Order[]>([]);
  const [returns, setReturns] = useState<Return[]>([]);
  const [cart, setCart] = useState<CartItem[]>([]);



    useEffect(() => {
    const savedCart = localStorage.getItem('cart');
    if (savedCart) {
      try {
        setCart(JSON.parse(savedCart));
      } catch (error) {
        console.error('Error parsing cart from localStorage:', error);
      }
    }
  }, []);

  // ✅ Save cart to localStorage on any change
  useEffect(() => {
    localStorage.setItem('cart', JSON.stringify(cart));
  }, [cart]);




  // Product operations
  const addProduct = (product: Omit<Product, 'id'>) => {
    const newProduct = { ...product, id: Date.now().toString() };
    setProducts(prev => [...prev, newProduct]);
  };

  const updateProduct = (id: string, productData: Partial<Product>) => {
    setProducts(prev => prev.map(p => p.id === id ? { ...p, ...productData } : p));
  };

  const deleteProduct = (id: string) => {
    setProducts(prev => prev.filter(p => p.id !== id));
  };

  // Game operations
  const addGame = (game: Omit<Game, 'id'>) => {
    const newGame = { ...game, id: Date.now().toString() };
    setGames(prev => [...prev, newGame]);
  };

  const updateGame = (id: string, gameData: Partial<Game>) => {
    setGames(prev => prev.map(g => g.id === id ? { ...g, ...gameData } : g));
  };

  const deleteGame = (id: string) => {
    setGames(prev => prev.filter(g => g.id !== id));
  };

  // Category operations
  const addCategory = (category: Omit<Category, 'id'>) => {
    const newCategory = { ...category, id: Date.now().toString() };
    setCategories(prev => [...prev, newCategory]);
  };

  const updateCategory = (id: string, categoryData: Partial<Category>) => {
    setCategories(prev => prev.map(c => c.id === id ? { ...c, ...categoryData } : c));
  };

  const deleteCategory = (id: string) => {
    setCategories(prev => prev.filter(c => c.id !== id));
  };

  // Order operations
  const addOrder = (order: Omit<Order, 'id'>) => {
    const newOrder = { ...order, id: Date.now().toString() };
    setOrders(prev => [...prev, newOrder]);
  };

  const updateOrderStatus = (id: string, status: Order['status']) => {
    setOrders(prev => prev.map(o => o.id === id ? { ...o, status } : o));
  };

  // Return operations
  const addReturn = (returnData: Omit<Return, 'id'>) => {
    const newReturn = { ...returnData, id: Date.now().toString() };
    setReturns(prev => [...prev, newReturn]);
  };

  const updateReturn = (id: string, returnData: Partial<Return>) => {
    setReturns(prev => prev.map(r => r.id === id ? { ...r, ...returnData } : r));
  };

  // Cart operations
  const addToCart = (item: Omit<CartItem, 'id'>) => {
    const existingItem = cart.find(i => 
      (i.productId && i.productId === item.productId) || 
      (i.gameId && i.gameId === item.gameId)
    );
    
    if (existingItem) {
      updateCartItem(existingItem.id, existingItem.quantity + item.quantity);
    } else {
      const newItem = { ...item, id: Date.now().toString() };
      setCart(prev => [...prev, newItem]);
    }
  };

  const removeFromCart = (id: string) => {
    setCart(prev => prev.filter(i => i.id !== id));
  };

  const updateCartItem = (id: string, quantity: number) => {
    if (quantity <= 0) {
      removeFromCart(id);
      return;
    }
    setCart(prev => prev.map(i => i.id === id ? { ...i, quantity } : i));
  };

  const clearCart = () => {
    setCart([]);
    localStorage.removeItem('cart');
  };
  return (

    <DataContext.Provider value={{
      products, addProduct, updateProduct, deleteProduct,
      games, addGame, updateGame, deleteGame,
      categories, addCategory, updateCategory, deleteCategory,
      orders, addOrder, updateOrderStatus,
      returns, addReturn, updateReturn,
      cart, addToCart, removeFromCart, updateCartItem, clearCart
    }}>
      {children}
    </DataContext.Provider>
  );
};

export const useData = () => {
  const context = useContext(DataContext);
  if (context === undefined) {
    throw new Error('useData must be used within a DataProvider');
  }
  return context;
};