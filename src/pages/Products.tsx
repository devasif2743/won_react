import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { useData } from '@/contexts/DataContext';
import { Product } from '@/types/product';
import { Search, ShoppingCart, Package } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import GameLoader from '@/components/GameLoader';

import { listCategories, listProducts } from '../api/api';

type AnyCategory = { id: string | number; name: string };

const Products = () => {
  const [loading, setLoading] = useState(true);
  const [productss, setProducts] = useState<any[]>([]);
  const [categoryList, setCategoryList] = useState<AnyCategory[]>([]);

  const { addToCart } = useData();
  const { toast } = useToast();

  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory] = useState('all');

  const fetchProductData = async () => {
    try {
      const res = await listProducts();
      setProducts(res.data?.data || []);
    } catch (err) {
      console.error('Failed to fetch products', err);
    } finally {
      setLoading(false);
    }
  };

  const fetchData = async () => {
    try {
      const res = await listCategories();
      setCategoryList(res.data?.data || []);
    } catch (err) {
      console.error('Failed to fetch categories', err);
    }
  };

  useEffect(() => {
    fetchData();
    fetchProductData();
  }, []);

  if (loading) {
    return <GameLoader />;
  }

  const filteredProducts = productss.filter((product: any) => {
    const matchesSearch =
      (product.name || '').toLowerCase().includes(searchTerm.toLowerCase()) ||
      (product.description || '').toLowerCase().includes(searchTerm.toLowerCase());
    const matchesCategory =
      selectedCategory === 'all' || String(product.categoryId) === String(selectedCategory);
    return matchesSearch && matchesCategory;
  });

  // Direct add to cart
  const handleConfirmAdd = (product: Product) => {
    addToCart({
      productId: product.id,
      name: product.name,
      price: product.price,
      quantity: 1,
      type: 'product',
    });

    toast({
      title: 'Added to cart',
      description: `${product.name} has been added to your cart.`,
    });
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold">Products</h1>
        <p className="text-muted-foreground">
          Browse and manage products in your inventory
        </p>
      </div>

      {/* Filters */}
      <div className="flex flex-col sm:flex-row gap-4">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground w-4 h-4" />
          <Input
            placeholder="Search products..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="pl-10"
          />
        </div>
      </div>

      {/* Products Grid - compact design */}
      <div className="grid gap-3 sm:gap-4 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5">
        {filteredProducts.map((product: any) => (
          <Card key={product.id} className="flex flex-col border hover:border-primary/40 transition-colors">
            <CardHeader className="p-3">
              <div className="flex items-center justify-center mb-2">
                <Package className="w-8 h-8 text-muted-foreground" />
              </div>
              <CardTitle className="text-sm font-semibold line-clamp-1">{product.name}</CardTitle>
              <CardDescription className="text-xs text-muted-foreground line-clamp-2">
                {product.description}
              </CardDescription>
            </CardHeader>
            <CardContent className="p-3 flex flex-col justify-between flex-1">
              <div className="space-y-1">
                <div className="flex items-center justify-between">
                  <span className="text-sm font-bold text-primary">
                    ₹{Number(product.price).toFixed(2)}
                  </span>
                </div>
                <div className="flex items-center gap-1">
                  <span className="text-[10px] text-muted-foreground">Stock:</span>
                  <Badge
                    variant={
                      product.stock > 10
                        ? 'default'
                        : product.stock > 0
                        ? 'secondary'
                        : 'destructive'
                    }
                    className="text-[10px]"
                  >
                    {product.stock}
                  </Badge>
                </div>
              </div>
              <Button
                size="sm"
                className="w-full mt-2 text-xs"
                onClick={() => handleConfirmAdd(product)}
                disabled={product.stock === 0}
              >
                <ShoppingCart className="w-3 h-3 mr-1" />
                {product.stock === 0 ? 'Out of Stock' : 'Add'}
              </Button>
            </CardContent>
          </Card>
        ))}
      </div>

      {filteredProducts.length === 0 && (
        <Card>
          <CardContent className="text-center py-8">
            <Package className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
            <h3 className="text-lg font-semibold mb-2">No products found</h3>
            <p className="text-muted-foreground">
              {searchTerm || selectedCategory !== 'all'
                ? 'Try adjusting your search or filter criteria.'
                : 'No products available in the inventory.'}
            </p>
          </CardContent>
        </Card>
      )}
    </div>
  );
};

export default Products;
