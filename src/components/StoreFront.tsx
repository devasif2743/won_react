import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { ShoppingCart } from './ShoppingCart';
import { OrderHistory } from './OrderHistory';
import { Plus, Minus, ShoppingBag, Star, Package, Gamepad2, ShoppingCart as ShoppingCartIcon, History } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';

interface Product {
  id: string;
  name: string;
  category: string;
  price: number;
  image: string;
  rating: number;
  inStock: boolean;
  description: string;
}

interface CartItem extends Product {
  quantity: number;
}

export function StoreFront() {
  const { toast } = useToast();
  const [cart, setCart] = useState<CartItem[]>([]);
  const [showCart, setShowCart] = useState(false);
  const [showOrders, setShowOrders] = useState(false);

  const products: Product[] = [
    {
      id: '1',
      name: 'Gaming Headset Pro',
      category: 'Gaming Gear',
      price: 89.99,
      image: '/placeholder.svg',
      rating: 4.8,
      inStock: true,
      description: 'Premium gaming headset with 7.1 surround sound'
    },
    {
      id: '2',
      name: 'Mechanical Keyboard',
      category: 'Gaming Gear',
      price: 129.99,
      image: '/placeholder.svg',
      rating: 4.9,
      inStock: true,
      description: 'RGB mechanical keyboard with cherry switches'
    },
    {
      id: '3',
      name: 'Limited Edition T-Shirt',
      category: 'Merchandise',
      price: 24.99,
      image: '/placeholder.svg',
      rating: 4.5,
      inStock: true,
      description: 'Comfortable cotton gaming t-shirt'
    },
    {
      id: '4',
      name: 'Gaming Mouse Pad',
      category: 'Gaming Gear',
      price: 19.99,
      image: '/placeholder.svg',
      rating: 4.3,
      inStock: false,
      description: 'Large RGB gaming mouse pad'
    },
    {
      id: '5',
      name: 'Digital Game Bundle',
      category: 'Game Keys',
      price: 39.99,
      image: '/placeholder.svg',
      rating: 4.7,
      inStock: true,
      description: '5 popular indie games bundle'
    },
    {
      id: '6',
      name: 'Collectible Figure',
      category: 'Merchandise',
      price: 49.99,
      image: '/placeholder.svg',
      rating: 4.6,
      inStock: true,
      description: 'Limited edition character figure'
    }
  ];

  const categories = ['All', 'Gaming Gear', 'Merchandise', 'Game Keys'];
  const [selectedCategory, setSelectedCategory] = useState('All');

  const filteredProducts = selectedCategory === 'All' 
    ? products 
    : products.filter(product => product.category === selectedCategory);

  const addToCart = (product: Product) => {
    setCart(currentCart => {
      const existingItem = currentCart.find(item => item.id === product.id);
      if (existingItem) {
        return currentCart.map(item =>
          item.id === product.id 
            ? { ...item, quantity: item.quantity + 1 }
            : item
        );
      }
      return [...currentCart, { ...product, quantity: 1 }];
    });

    toast({
      title: "Added to cart! 🛍️",
      description: `${product.name} - Find something you love? Your next favorite thing is just a click away!`
    });
  };

  const updateQuantity = (id: string, newQuantity: number) => {
    if (newQuantity <= 0) {
      setCart(cart.filter(item => item.id !== id));
    } else {
      setCart(cart.map(item =>
        item.id === id ? { ...item, quantity: newQuantity } : item
      ));
    }
  };

  const removeFromCart = (id: string) => {
    setCart(cart.filter(item => item.id !== id));
  };

  const getTotalItems = () => {
    return cart.reduce((total, item) => total + item.quantity, 0);
  };

  const getTotalPrice = () => {
    return cart.reduce((total, item) => total + (item.price * item.quantity), 0);
  };

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <div className="border-b border-border/50 bg-card/50 backdrop-blur-sm sticky top-0 z-40">
        <div className="max-w-7xl mx-auto px-6 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-gradient-to-r from-primary to-primary-glow rounded-lg">
                <Gamepad2 className="w-6 h-6 text-primary-foreground" />
              </div>
              <div>
                <h1 className="text-xl font-bold glow-text">Gaming Store</h1>
                <p className="text-sm text-muted-foreground">Find your next favorite thing!</p>
              </div>
            </div>
            <div className="flex gap-2">
              <Button 
                variant="outline" 
                onClick={() => setShowOrders(true)}
                className="gap-2"
              >
                <History className="w-4 h-4" />
                Orders
              </Button>
              <Button 
                variant="gaming" 
                onClick={() => setShowCart(true)}
                className="gap-2 relative"
              >
                <ShoppingBag className="w-4 h-4" />
                Cart ({getTotalItems()})
                {getTotalItems() > 0 && (
                  <Badge className="absolute -top-2 -right-2 bg-accent text-accent-foreground px-1 text-xs">
                    {getTotalItems()}
                  </Badge>
                )}
              </Button>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-6 py-8">
        {/* Category Filter */}
        <div className="mb-8">
          <h2 className="text-2xl font-bold mb-4">Browse Products</h2>
          <Tabs value={selectedCategory} onValueChange={setSelectedCategory}>
            <TabsList className="grid w-full grid-cols-4 lg:w-[500px]">
              {categories.map((category) => (
                <TabsTrigger key={category} value={category} className="text-sm">
                  {category}
                </TabsTrigger>
              ))}
            </TabsList>
          </Tabs>
        </div>

        {/* Products Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredProducts.map((product) => (
            <Card key={product.id} className="card-gaming group overflow-hidden">
              <div className="aspect-video bg-gradient-to-br from-primary/20 to-accent/20 flex items-center justify-center">
                <Package className="w-16 h-16 text-muted-foreground/50" />
              </div>
              
              <CardHeader className="pb-2">
                <div className="flex items-start justify-between">
                  <div className="space-y-1">
                    <CardTitle className="text-lg group-hover:text-primary transition-colors">
                      {product.name}
                    </CardTitle>
                    <Badge variant="outline" className="text-xs">
                      {product.category}
                    </Badge>
                  </div>
                    <div className="text-right">
                      <p className="text-2xl font-bold text-primary">₹{product.price}</p>
                      <div className="flex items-center gap-1 text-sm">
                        <Star className="w-3 h-3 fill-yellow-400 text-yellow-400" />
                        <span>{product.rating}</span>
                      </div>
                    </div>
                </div>
              </CardHeader>
              
              <CardContent className="pt-0">
                <CardDescription className="mb-4">
                  {product.description}
                </CardDescription>
                
                <div className="flex items-center justify-between">
                  {cart.find(item => item.id === product.id) ? (
                    <div className="flex items-center gap-2">
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => updateQuantity(product.id, (cart.find(item => item.id === product.id)?.quantity || 0) - 1)}
                      >
                        <Minus className="w-3 h-3" />
                      </Button>
                      <span className="w-8 text-center font-medium">
                        {cart.find(item => item.id === product.id)?.quantity || 0}
                      </span>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => updateQuantity(product.id, (cart.find(item => item.id === product.id)?.quantity || 0) + 1)}
                      >
                        <Plus className="w-3 h-3" />
                      </Button>
                    </div>
                  ) : (
                    <Button
                      variant="glow"
                      size="sm"
                      onClick={() => addToCart(product)}
                      disabled={!product.inStock}
                      className="gap-2"
                    >
                      <ShoppingCartIcon className="w-4 h-4" />
                      {product.inStock ? 'Add to Cart' : 'Out of Stock'}
                    </Button>
                  )}
                  
                  <Badge 
                    variant={product.inStock ? "default" : "secondary"}
                    className={product.inStock ? 'bg-green-500/20 text-green-400 border-green-500/30' : ''}
                  >
                    {product.inStock ? 'In Stock' : 'Out of Stock'}
                  </Badge>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>

        {filteredProducts.length === 0 && (
          <div className="text-center py-12">
            <Package className="w-16 h-16 text-muted-foreground mx-auto mb-4" />
            <h3 className="text-lg font-medium text-muted-foreground">No products found</h3>
            <p className="text-muted-foreground">Try selecting a different category</p>
          </div>
        )}
      </div>

      {/* Shopping Cart Sidebar */}
      <ShoppingCart
        isOpen={showCart}
        onClose={() => setShowCart(false)}
        cart={cart}
        updateQuantity={updateQuantity}
        removeFromCart={removeFromCart}
        totalPrice={getTotalPrice()}
      />

      {/* Order History Modal */}
      {showOrders && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
          <div className="bg-card rounded-lg border border-border max-w-4xl w-full max-h-[90vh] overflow-auto">
            <div className="p-6">
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-xl font-bold">Order History</h2>
                <Button variant="outline" onClick={() => setShowOrders(false)}>
                  Close
                </Button>
              </div>
              <OrderHistory />
            </div>
          </div>
        </div>
      )}
    </div>
  );
}