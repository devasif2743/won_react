import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Switch } from '@/components/ui/switch';
import { Plus, Edit2, Trash2, Package, DollarSign, Eye, EyeOff } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';

interface Product {
  id: string;
  name: string;
  category: string;
  price: number;
  inventory: number;
  visible: boolean;
  status: 'active' | 'inactive';
}

interface ProductCategory {
  id: string;
  name: string;
  description: string;
  productCount: number;
}

export function ProductManager() {
  const { toast } = useToast();
  const [categories, setCategories] = useState<ProductCategory[]>([
    { id: '1', name: 'Gaming Gear', description: 'Controllers, headsets, and accessories', productCount: 25 },
    { id: '2', name: 'Merchandise', description: 'T-shirts, mugs, and collectibles', productCount: 40 },
    { id: '3', name: 'Game Keys', description: 'Digital game licenses and DLCs', productCount: 91 }
  ]);

  const [products, setProducts] = useState<Product[]>([
    { id: '1', name: 'Gaming Headset Pro', category: 'Gaming Gear', price: 89.99, inventory: 50, visible: true, status: 'active' },
    { id: '2', name: 'Limited Edition T-Shirt', category: 'Merchandise', price: 24.99, inventory: 15, visible: true, status: 'active' },
    { id: '3', name: 'Digital Game Bundle', category: 'Game Keys', price: 39.99, inventory: 100, visible: false, status: 'inactive' }
  ]);

  const [newCategory, setNewCategory] = useState({ name: '', description: '' });
  const [newProduct, setNewProduct] = useState({
    name: '',
    category: '',
    price: 0,
    inventory: 0,
    visible: true
  });

  const addCategory = () => {
    if (newCategory.name) {
      const category: ProductCategory = {
        id: Date.now().toString(),
        name: newCategory.name,
        description: newCategory.description,
        productCount: 0
      };
      setCategories([...categories, category]);
      setNewCategory({ name: '', description: '' });
      toast({
        title: "Category Added! 🛍️",
        description: `${newCategory.name} category has been created successfully.`
      });
    }
  };

  const addProduct = () => {
    if (newProduct.name && newProduct.category && newProduct.price > 0) {
      const product: Product = {
        id: Date.now().toString(),
        name: newProduct.name,
        category: newProduct.category,
        price: newProduct.price,
        inventory: newProduct.inventory,
        visible: newProduct.visible,
        status: 'active'
      };
      setProducts([...products, product]);
      setNewProduct({ name: '', category: '', price: 0, inventory: 0, visible: true });
      toast({
        title: "Product Added! 📦",
        description: `${newProduct.name} has been added to your catalog.`
      });
    }
  };

  const toggleProductVisibility = (id: string) => {
    setProducts(products.map(product => 
      product.id === id 
        ? { ...product, visible: !product.visible }
        : product
    ));
  };

  const deleteProduct = (id: string) => {
    setProducts(products.filter(product => product.id !== id));
    toast({
      title: "Product Removed",
      description: "Product has been removed from your catalog."
    });
  };

  return (
    <div className="space-y-6">
      {/* Categories Section */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="text-lg font-semibold text-accent">Product Categories</h3>
          <Dialog>
            <DialogTrigger asChild>
              <Button variant="neon" size="sm" className="gap-2">
                <Plus className="w-4 h-4" />
                Add Category
              </Button>
            </DialogTrigger>
            <DialogContent className="bg-card border-border">
              <DialogHeader>
                <DialogTitle>Add New Product Category</DialogTitle>
                <DialogDescription>
                  Create a new category to organize your products.
                </DialogDescription>
              </DialogHeader>
              <div className="space-y-4">
                <div>
                  <Label htmlFor="categoryName">Category Name</Label>
                  <Input
                    id="categoryName"
                    value={newCategory.name}
                    onChange={(e) => setNewCategory({ ...newCategory, name: e.target.value })}
                    placeholder="e.g., Gaming Gear, Merchandise"
                  />
                </div>
                <div>
                  <Label htmlFor="categoryDescription">Description</Label>
                  <Input
                    id="categoryDescription"
                    value={newCategory.description}
                    onChange={(e) => setNewCategory({ ...newCategory, description: e.target.value })}
                    placeholder="Brief description of the category"
                  />
                </div>
              </div>
              <DialogFooter>
                <Button variant="gaming" onClick={addCategory}>
                  Create Category
                </Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {categories.map((category) => (
            <Card key={category.id} className="card-gaming">
              <CardHeader className="pb-3">
                <CardTitle className="text-base flex items-center justify-between">
                  {category.name}
                  <Badge variant="secondary" className="text-xs">
                    {category.productCount} products
                  </Badge>
                </CardTitle>
                <CardDescription className="text-sm">
                  {category.description}
                </CardDescription>
              </CardHeader>
            </Card>
          ))}
        </div>
      </div>

      {/* Products Section */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="text-lg font-semibold text-accent">Product Management</h3>
          <Dialog>
            <DialogTrigger asChild>
              <Button variant="gaming" size="sm" className="gap-2">
                <Plus className="w-4 h-4" />
                Add Product
              </Button>
            </DialogTrigger>
            <DialogContent className="bg-card border-border">
              <DialogHeader>
                <DialogTitle>Add New Product</DialogTitle>
                <DialogDescription>
                  Add a new product to your store catalog.
                </DialogDescription>
              </DialogHeader>
              <div className="space-y-4">
                <div>
                  <Label htmlFor="productName">Product Name</Label>
                  <Input
                    id="productName"
                    value={newProduct.name}
                    onChange={(e) => setNewProduct({ ...newProduct, name: e.target.value })}
                    placeholder="Enter product name"
                  />
                </div>
                <div>
                  <Label htmlFor="productCategory">Category</Label>
                  <Select value={newProduct.category} onValueChange={(value) => setNewProduct({ ...newProduct, category: value })}>
                    <SelectTrigger>
                      <SelectValue placeholder="Select category" />
                    </SelectTrigger>
                    <SelectContent>
                      {categories.map((cat) => (
                        <SelectItem key={cat.id} value={cat.name}>
                          {cat.name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="productPrice">Price ($)</Label>
                    <Input
                      id="productPrice"
                      type="number"
                      step="0.01"
                      min="0"
                      value={newProduct.price}
                      onChange={(e) => setNewProduct({ ...newProduct, price: parseFloat(e.target.value) || 0 })}
                      placeholder="0.00"
                    />
                  </div>
                  <div>
                    <Label htmlFor="productInventory">Inventory</Label>
                    <Input
                      id="productInventory"
                      type="number"
                      min="0"
                      value={newProduct.inventory}
                      onChange={(e) => setNewProduct({ ...newProduct, inventory: parseInt(e.target.value) || 0 })}
                      placeholder="0"
                    />
                  </div>
                </div>
                <div className="flex items-center space-x-2">
                  <Switch
                    id="productVisible"
                    checked={newProduct.visible}
                    onCheckedChange={(checked) => setNewProduct({ ...newProduct, visible: checked })}
                  />
                  <Label htmlFor="productVisible">Visible to customers</Label>
                </div>
              </div>
              <DialogFooter>
                <Button variant="gaming" onClick={addProduct}>
                  Add Product
                </Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>
        </div>

        <div className="space-y-3">
          {products.map((product) => (
            <Card key={product.id} className="card-gaming">
              <CardContent className="p-4">
                <div className="flex items-center justify-between">
                  <div className="space-y-1">
                    <div className="flex items-center gap-3">
                      <h4 className="font-medium">{product.name}</h4>
                      <Badge variant="outline" className="text-xs">
                        {product.category}
                      </Badge>
                      <Badge 
                        variant={product.status === 'active' ? 'default' : 'secondary'}
                        className={product.status === 'active' ? 'bg-green-500/20 text-green-400 border-green-500/30' : ''}
                      >
                        {product.status}
                      </Badge>
                      {!product.visible && (
                        <Badge variant="secondary" className="bg-orange-500/20 text-orange-400 border-orange-500/30">
                          Hidden
                        </Badge>
                      )}
                    </div>
                    <div className="flex items-center gap-4 text-sm text-muted-foreground">
                      <span className="flex items-center gap-1">
                        <DollarSign className="w-3 h-3" />
                        ${product.price}
                      </span>
                      <span className="flex items-center gap-1">
                        <Package className="w-3 h-3" />
                        {product.inventory} in stock
                      </span>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <Button 
                      variant="ghost" 
                      size="sm"
                      onClick={() => toggleProductVisibility(product.id)}
                    >
                      {product.visible ? (
                        <Eye className="w-4 h-4" />
                      ) : (
                        <EyeOff className="w-4 h-4" />
                      )}
                    </Button>
                    <Button variant="ghost" size="sm">
                      <Edit2 className="w-4 h-4" />
                    </Button>
                    <Button variant="ghost" size="sm" onClick={() => deleteProduct(product.id)}>
                      <Trash2 className="w-4 h-4 text-destructive" />
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    </div>
  );
}