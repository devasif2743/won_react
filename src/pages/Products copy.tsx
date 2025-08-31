import React, { useState,useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { useData } from '@/contexts/DataContext';
import { Product } from '@/types/product';
import { Search, ShoppingCart, Package } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import GameLoader from '@/components/GameLoader';
import {addCategorys,listCategories,
  updateCategorys,deleteCategorys
  ,addNewGame,updategames,listGames,deletegames,
  addNewProduct,listProducts,updateProducts,deleteProducts



} from '../api/api';


const Products = () => {
const [loading, setLoading] = useState(true);
    const [productss, setProducts] = useState([]);
const [categoryList, setCategoryList] = useState([]);

    
  const { products, categories, addToCart } = useData();

  const { toast } = useToast();
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('all');

  
  
  const fetchProductData = async () => {
        try {
          
          const res = await listProducts(); // If no ID needed
          console.log("product list",res.data.data);
          setProducts(res.data.data);
        
        } catch (err) {
          console.error("Failed to fetch categories", err);
        }
        finally{
            setLoading(false);
          }
      };

      
      const fetchData = async () => {
            try {
              const res = await listCategories(); // If no ID needed
              console.log("categories",res.data.data);
             ; 
              
                setCategoryList(res.data.data || []);
              // Adjust based on API response
            } catch (err) {
              console.error("Failed to fetch categories", err);
            }
          };
    
    useEffect(() => {
     
      fetchData();
    
      fetchProductData();
    }, []);
  
  
  if (loading) {
        return <GameLoader />;
    }
  
  const filteredProducts = productss.filter(product => {
    const matchesSearch = product.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         product.description.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesCategory = selectedCategory === 'all' || product.categoryId == selectedCategory;
    return matchesSearch && matchesCategory;
  });


  console.log("fp",productss);

  




  const handleAddToCart = (product: Product) => {
    addToCart({
      productId: product.id,
      name: product.name,
      price: product.price,
      quantity: 1,
      type: 'product'
    });
    
    toast({
      title: "Added to cart",
      description: `${product.name} has been added to your cart`,
    });
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold">Products</h1>
        <p className="text-muted-foreground">Browse and manage products in your inventory</p>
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

        
        {/* <Select value={selectedCategory} onValueChange={setSelectedCategory}>
          <SelectTrigger className="w-full sm:w-[200px]">
            <SelectValue placeholder="Select category" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Categories</SelectItem>
            {categories.map(category => (
              <SelectItem key={category.id} value={category.id}>
                {category.name}
              </SelectItem>
            ))}
          </SelectContent>
        </Select> */}
      
          
      </div>

      {/* Products Grid */}
      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
        {filteredProducts.map(product => (
          <Card key={product.id} className="flex flex-col">
            <CardHeader className="pb-4">
              <div className="aspect-square bg-muted rounded-lg flex items-center justify-center mb-4">
                <Package className="w-12 h-12 text-muted-foreground" />
              </div>
              <CardTitle className="text-lg">{product.name}</CardTitle>
              <CardDescription className="text-sm">{product.description}</CardDescription>
            </CardHeader>
            <CardContent className="flex-1 flex flex-col justify-between">
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-2xl font-bold">₹{Number(product.price).toFixed(2)}</span>
                  <Badge variant="secondary">{product.category?.name || 'No Category'}</Badge>
                </div>
                <div className="flex items-center gap-2">
                  <span className="text-sm text-muted-foreground">Stock:</span>
                  <Badge variant={product.stock > 10 ? "default" : product.stock > 0 ? "secondary" : "destructive"}>
                    {product.stock}
                  </Badge>
                </div>
              </div>
              <Button 
                className="w-full mt-4" 
                onClick={() => handleAddToCart(product)}
                disabled={product.stock === 0}
              >
                <ShoppingCart className="w-4 h-4 mr-2" />
                {product.stock === 0 ? 'Out of Stock' : 'Add to Cart'}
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