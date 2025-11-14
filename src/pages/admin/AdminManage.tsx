import React, { useEffect, useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { useData } from '@/contexts/DataContext';
import { Product, Game, Category } from '@/types/product';
import { Plus, Edit, Trash2, Package, Gamepad2, Tag } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import GameLoader from '@/components/GameLoader';
import {addCategorys,listCategories,
  updateCategorys,deleteCategorys
  ,addNewGame,updategames,listGames,deletegames,
  addNewProduct,listProducts,updateProducts,deleteProducts



} from '../../api/api';
 

const AdminManage = () => {
  const { 
    product, games, categories, 
    addProduct, updateProduct, deleteProduct,
    addGame, updateGame, deleteGame,
    addCategory, updateCategory, deleteCategory
  } = useData();
  const { toast } = useToast();
  const [loading, setLoading] = useState(true);
  // Form states
  const [productForm, setProductForm] = useState({ name: '', description: '', price: '', categoryId: '', stock: '' });
  const [gameForm, setGameForm] = 
  useState({ title: '', description: '', price: '', categoryId: '', genre: '' });
  const [categoryForm, setCategoryForm] = useState({ name: '', description: '' });
  
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [editingGame, setEditingGame] = useState<Game | null>(null);
  const [editingCategory, setEditingCategory] = useState<Category | null>(null);

  const [isProductDialogOpen, setIsProductDialogOpen] = useState(false);
  const [isGameDialogOpen, setIsGameDialogOpen] = useState(false);
  const [isCategoryDialogOpen, setIsCategoryDialogOpen] = useState(false);
   const [categories1, setCategories] = useState([]);
   const [gamess, setGames] = useState([]);
   const [wonpackage, setwonPackage] = useState([]);
   const [annualpackage, setannualPackage] = useState([]);
   const [products, setProduct] = useState([]);

 const fetchData = async () => {
      try {
        const res = await listCategories(); // If no ID needed
        console.log("categories",res.data.data);
        setCategories(res.data.data); // Adjust based on API response
      } catch (err) {
        console.error("Failed to fetch categories", err);
      }
      finally{
            setLoading(false);
          }
    };

    const fetchProductData = async () => {
      try {
        
        const res = await listProducts(); // If no ID needed
        console.log("product list",res.data.data);
        setProduct(res.data.data);
        setProductForm(res.data.data); // Adjust based on API response
      } catch (err) {
        console.error("Failed to fetch categories", err);
      }
      finally{
            setLoading(false);
          }
    };
  


const fetchgameData = async (genre) => {
  try {
    // ✅ forward optional genre to listGames
     const res = await listGames(undefined, genre);
  
    console.log("single mode", res.data.data);

    // setGameForm(res.data.data); // Adjust if you need a single record
    setGames(res.data.data);
  } catch (err) {
    console.error("Failed to fetch categories", err);
  } finally {
    setLoading(false);
  }
};


const fetchwonpackages = async (genre) => {
  try {

    console.log("Dsdds",genre);
    // ✅ forward optional genre to listGames
    const res = await listGames(undefined, genre);
    console.log("fetchwonpackages", res.data.data);

    // setGameForm(res.data.data); // Adjust if you need a single record
    setwonPackage(res.data.data);
  } catch (err) {
    console.error("Failed to fetch categories", err);
  } finally {
    setLoading(false);
  }
};

const fetchannualpackages = async (genre) => {
  try {

    console.log("Dsdds",genre);
    // ✅ forward optional genre to listGames
    const res = await listGames(undefined, genre);
    console.log("fetchannualpackages", res.data.data);

    // setGameForm(res.data.data); // Adjust if you need a single record
    setannualPackage(res.data.data);
  } catch (err) {
    console.error("Failed to fetch categories", err);
  } finally {
    setLoading(false);
  }
};

    useEffect(() => {
   

    fetchData();
    fetchgameData('Single Mode');
    fetchwonpackages('Won Package');
    fetchannualpackages('Annual Package')
    fetchProductData();
  }, []);

  if (loading) {
        return <GameLoader />;
    }

  // Product handlers
  const handleSaveProduct = async() => {
    if (!productForm.name || !productForm.price ) {
      toast({ title: "Missing fields", description: "Please fill in all required fields", variant: "destructive" });
      return;
    }

    const category = categories.find(c => c.id === productForm.categoryId);
    const productData = {
      name: productForm.name,
      description: productForm.description,
      price: parseFloat(productForm.price),
      categoryId: productForm.categoryId,
      category: category?.name || '',
      stock: parseInt(productForm.stock) || 0,
      image: '/placeholder.svg'
    };

    if (editingProduct) {
      // updateProduct(editingProduct.id, productData);
      const res= await updateProducts(editingProduct.id, productData);

      if(res.status){
         console.log("update product",res);
        fetchProductData();
        toast({ title: "Product updated", description: `${productForm.name} has been updated` });
      }else{
           console.log("update product",res);
              toast({ title: res.message, description: res.message, variant: "destructive" });
      }
     
    } else {
      // addProduct(productData);

       const res=await addNewProduct(productData);

       if(res.data.status){
        console.log("product add res",res);
        fetchProductData();
        toast({ title: "Product added", description: `${res.data.message}` });
       }else{
          
        // toast({ title: "Product added", description: `${productForm.name} has been added` });
           toast({ title: res.data.message, description: res.data.message, variant: "destructive" });
       }
       
    }

    setProductForm({ name: '', description: '', price: '', categoryId: '', stock: '' });
    setEditingProduct(null);
    setIsProductDialogOpen(false);
  };

  const handleDeleteProduct =async (product: Product) => {
    // deleteProduct(product.id);
    const res=await deleteProducts(product.id);
    fetchProductData();
    toast({ title: "Product deleted", description: `${product.name} has been removed` });
  };

  const openProductDialog = (product?: Product) => {
    if (product) {
      setProductForm({
        name: product.name,
        description: product.description,
        price: product.price.toString(),
        categoryId: product.categoryId,
        stock: product.stock.toString()
      });
      setEditingProduct(product);
    } else {
      setProductForm({ name: '', description: '', price: '', categoryId: '', stock: '' });
      setEditingProduct(null);
    }
    setIsProductDialogOpen(true);
  };

  // Game handlers
  const handleSaveGame = async (typename) => {
    if (!gameForm.title || !gameForm.price || !gameForm.categoryId) {
      toast({ title: "Missing fields", description: "Please fill in all required fields", variant: "destructive" });
      return;
    }

    const category = categories1.find(c => c.id == gameForm.categoryId);
    const gameData = {
      title: gameForm.title,
      description: gameForm.description,
      price: parseFloat(gameForm.price),
      categoryId: gameForm.categoryId,
      category: category?.name || '',
      genre: typename,
      image: '/placeholder.svg'
    };

    if (editingGame) {
      
      // updateGame(editingGame.id, gameData);
      const res = await updategames(editingGame.id, gameData);
     
        fetchwonpackages('Won Package');
        fetchgameData('Single Mode');
       fetchannualpackages('Annual Package')
      // fetchgameData();
      console.log("update game res",res);


      toast({ title: "Game updated", description: `${gameForm.title} has been updated` });
    } else {
      // addGame(gameData);
     const res = await addNewGame(gameData);
  
 
      fetchwonpackages('Won Package');
    fetchgameData('Single Mode');
    fetchannualpackages('Annual Package')
    //  console.log("add game res",res);
     console.log("add game res",res);
      toast({ title: "Game added", description: `${gameForm.title} has been added` });
    }

    setGameForm({ title: '', description: '', price: '', categoryId: '', genre: '' });
    setEditingGame(null);
    setIsGameDialogOpen(false);
  };

  const handleDeleteGame = async (game: Game) => {
    // deleteGame(game.id);

    const res=await deletegames(game.id);
     fetchwonpackages('Won Package');
    fetchgameData('Single Mode');
     fetchannualpackages('Annual Package')
    console.log("game delete response",res);
    toast({ title: "Game deleted", description: `${game.title} has been removed` });
  };

  const openGameDialog = (game?: Game) => {
    console.log("dfjfkjghfkjgdf",game)
    if (game) {
      setGameForm({
        title: game.title,
        description: game.description,
        price: game.price.toString(),
        categoryId: game.categories_id,
        genre: game.genre
      });
      setEditingGame(game);
    } else {
      setGameForm({ title: '', description: '', price: '', categoryId: '', genre: '' });
      setEditingGame(null);
    }
    setIsGameDialogOpen(true);
  };

  // Category handlers
  const handleSaveCategory =  async () => {
    if (!categoryForm.name) {
      toast({ title: "Missing fields", description: "Please fill in all required fields", variant: "destructive" });
      return;
    }



    if (editingCategory) {
     const res= await updateCategorys(editingCategory.id, categoryForm);
      fetchData();
      console.log("update response",res)
      toast({ title: "Category updated", description: `${categoryForm.name} has been updated` });
    } else {
      
      const response = await addCategorys(categoryForm);
      fetchData();
      console.log("res",response);

      toast({ title: "Category added", description: `${categoryForm.name} has been added` });
    }

    setCategoryForm({ name: '', description: '' });
    setEditingCategory(null);
    setIsCategoryDialogOpen(false);
  };

  const handleDeleteCategory =async (category: Category) => {
    // Check if category is in use
    const inUseByProducts = products.some(p => p.categoryId === category.id);
    const inUseByGames = games.some(g => g.categoryId === category.id);
    
    if (inUseByProducts || inUseByGames) {
      toast({ 
        title: "Cannot delete category", 
        description: "This category is being used by products or games", 
        variant: "destructive" 
      });
      return;
    }

    // deleteCategory(category.id);
   const res = await deleteCategorys(category.id);
   console.log("delete res",res); 
   fetchData();
   toast({ title: "Category deleted", description: `${category.name} has been removed` });
  };

  const openCategoryDialog = (category?: Category) => {
    if (category) {
      setCategoryForm({ name: category.name, description: category.description });
      setEditingCategory(category);
    } else {
      setCategoryForm({ name: '', description: '' });
      setEditingCategory(null);
    }
    setIsCategoryDialogOpen(true);
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold">Manage Inventory</h1>
        <p className="text-muted-foreground">Add, edit, and organize your products, games, and categories</p>
      </div>

      <Tabs defaultValue="products" className="space-y-4">
        <TabsList>
          <TabsTrigger value="products">Products</TabsTrigger>
          <TabsTrigger value="games">Games</TabsTrigger>
          <TabsTrigger value="categories">Categories</TabsTrigger>
          <TabsTrigger value="offers">Won Packages</TabsTrigger>
          <TabsTrigger value="AnnualPackages">Annual Packages</TabsTrigger>
        </TabsList>

       <TabsContent value="offers" className="space-y-4">
          <div className="flex justify-between items-center">
            <h2 className="text-xl font-semibold">Won Packages ({wonpackage.length})</h2>
            <Dialog open={isGameDialogOpen} onOpenChange={setIsGameDialogOpen}>
              <DialogTrigger asChild>
                <Button onClick={() => openGameDialog()}>
                  <Plus className="w-4 h-4 mr-2" />
                  Add Package
                </Button>
              </DialogTrigger>
              <DialogContent>
                <DialogHeader>
                  <DialogTitle>{editingGame ? 'Edit Game' : 'Add New Game'}</DialogTitle>
                </DialogHeader>
                <div className="space-y-4">
                  <div className="space-y-2">
                    <Label htmlFor="game-title">Package Title</Label>
                    <Input
                      id="game-title"
                      value={gameForm.title}
                      onChange={(e) => setGameForm({...gameForm, title: e.target.value})}
                      placeholder="Enter game title"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="game-description">Description</Label>
                    <Textarea
                      id="game-description"
                      value={gameForm.description}
                      onChange={(e) => setGameForm({...gameForm, description: e.target.value})}
                      placeholder="Enter game description"
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label htmlFor="game-price">Price</Label>
                      <Input
                        id="game-price"
                        type="number"
                        step="0.01"
                        value={gameForm.price}
                        onChange={(e) => setGameForm({...gameForm, price: e.target.value})}
                        placeholder="0.00"
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="game-genre">Genre</Label>
                      <Input
                        id="game-genre"
                        value="Won Packages"
                        // onChange={(e) => setGameForm({...gameForm, genre: e.target.value})}
                        placeholder="Action, RPG, etc."
                      />
                    </div>
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="game-category">Category </Label>
                    
                  <Select
                      value={(gameForm.categoryId ?? '')} 
                      onValueChange={(value) =>
                        setGameForm({ ...gameForm, categoryId: value })
                      }
                    >
                          <SelectTrigger>
                            <SelectValue placeholder="Select category" />
                          </SelectTrigger>
                          <SelectContent>
                            {categories1.map((category) => (
                              <SelectItem key={category.id} value={category.id}>
                                {category.name}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>


                  </div>
                  <Button onClick={()=>handleSaveGame("Won Package")} className="w-full">
                    {editingGame ? 'Update Game' : 'Add Game'}
                  </Button>
                </div>
              </DialogContent>
            </Dialog>
          </div>

          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {wonpackage.map(game => (
              <Card key={game.id}>
                <CardHeader className="pb-3">
                  <CardTitle className="text-lg">{game.title}</CardTitle>
                  <CardDescription className="text-sm">{game.description}</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-2">
                    <div className="flex justify-between">
                      <span>Price:</span>
                      <span className="font-semibold">$ {Number(game.price || 0).toFixed(2)}</span>
                    </div>
                    <div className="flex justify-between">
                      <span>Genre:</span>
                      <span>{game.genre}</span>
                    </div>
                    <div className="flex justify-between">
                      <span>Category:</span>
                      <span className="text-sm">{game.category.name}</span>
                    </div>
                  </div>
                  <div className="flex gap-2 mt-4">
                    <Button variant="outline" size="sm" onClick={() => openGameDialog(game)}>
                      <Edit className="w-4 h-4" />
                    </Button>
                    <Button variant="outline" size="sm" onClick={() => handleDeleteGame(game)}>
                      <Trash2 className="w-4 h-4" />
                    </Button>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>

          <TabsContent value="AnnualPackages" className="space-y-4">
          <div className="flex justify-between items-center">
            <h2 className="text-xl font-semibold">Annual Packages ({annualpackage.length})</h2>
            <Dialog open={isGameDialogOpen} onOpenChange={setIsGameDialogOpen}>
              <DialogTrigger asChild>
                <Button onClick={() => openGameDialog()}>
                  <Plus className="w-4 h-4 mr-2" />
                  Add Annual Package
                </Button>
              </DialogTrigger>
              <DialogContent>
                <DialogHeader>
                  <DialogTitle>{editingGame ? 'Edit Game' : 'Add New Game'}</DialogTitle>
                </DialogHeader>
                <div className="space-y-4">
                  <div className="space-y-2">
                    <Label htmlFor="game-title">Package Title</Label>
                    <Input
                      id="game-title"
                      value={gameForm.title}
                      onChange={(e) => setGameForm({...gameForm, title: e.target.value})}
                      placeholder="Enter game title"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="game-description">Description</Label>
                    <Textarea
                      id="game-description"
                      value={gameForm.description}
                      onChange={(e) => setGameForm({...gameForm, description: e.target.value})}
                      placeholder="Enter game description"
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label htmlFor="game-price">Price</Label>
                      <Input
                        id="game-price"
                        type="number"
                        step="0.01"
                        value={gameForm.price}
                        onChange={(e) => setGameForm({...gameForm, price: e.target.value})}
                        placeholder="0.00"
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="game-genre">Genre</Label>
                      <Input
                        id="game-genre"
                        value="Annual Package"
                        // onChange={(e) => setGameForm({...gameForm, genre: e.target.value})}
                        placeholder="Action, RPG, etc."
                      />
                    </div>
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="game-category">Category </Label>
                    
                  <Select
                      value={(gameForm.categoryId ?? '')} 
                      onValueChange={(value) =>
                        setGameForm({ ...gameForm, categoryId: value })
                      }
                    >
                          <SelectTrigger>
                            <SelectValue placeholder="Select category" />
                          </SelectTrigger>
                          <SelectContent>
                            {categories1.map((category) => (
                              <SelectItem key={category.id} value={category.id}>
                                {category.name}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>


                  </div>
                  <Button onClick={()=>handleSaveGame("Annual Package")} className="w-full">
                    {editingGame ? 'Update Game' : 'Add Game'}
                  </Button>
                </div>
              </DialogContent>
            </Dialog>
          </div>

          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {annualpackage.map(game => (
              <Card key={game.id}>
                <CardHeader className="pb-3">
                  <CardTitle className="text-lg">{game.title}</CardTitle>
                  <CardDescription className="text-sm">{game.description}</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-2">
                    <div className="flex justify-between">
                      <span>Price:</span>
                      <span className="font-semibold">$ {Number(game.price || 0).toFixed(2)}</span>
                    </div>
                    <div className="flex justify-between">
                      <span>Genre:</span>
                      <span>{game.genre}</span>
                    </div>
                    <div className="flex justify-between">
                      <span>Category:</span>
                      <span className="text-sm">{game.category.name}</span>
                    </div>
                  </div>
                  <div className="flex gap-2 mt-4">
                    <Button variant="outline" size="sm" onClick={() => openGameDialog(game)}>
                      <Edit className="w-4 h-4" />
                    </Button>
                    <Button variant="outline" size="sm" onClick={() => handleDeleteGame(game)}>
                      <Trash2 className="w-4 h-4" />
                    </Button>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>
     


        <TabsContent value="products" className="space-y-4">
          <div className="flex justify-between items-center">
            <h2 className="text-xl font-semibold">Products ({products.length})</h2>
            <Dialog open={isProductDialogOpen} onOpenChange={setIsProductDialogOpen}>
              <DialogTrigger asChild>
                <Button onClick={() => openProductDialog()}>
                  <Plus className="w-4 h-4 mr-2" />
                  Add Product
                </Button>
              </DialogTrigger>
              <DialogContent>
                <DialogHeader>
                  <DialogTitle>{editingProduct ? 'Edit Product' : 'Add New Product'}</DialogTitle>
                </DialogHeader>
                <div className="space-y-4">
                  <div className="space-y-2">
                    <Label htmlFor="product-name">Product Name</Label>
                    <Input
                      id="product-name"
                      value={productForm.name}
                      onChange={(e) => setProductForm({...productForm, name: e.target.value})}
                      placeholder="Enter product name"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="product-description">Description</Label>
                    <Textarea
                      id="product-description"
                      value={productForm.description}
                      onChange={(e) => setProductForm({...productForm, description: e.target.value})}
                      placeholder="Enter product description"
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label htmlFor="product-price">Price</Label>
                      <Input
                        id="product-price"
                        type="number"
                        step="0.01"
                        value={productForm.price}
                        onChange={(e) => setProductForm({...productForm, price: e.target.value})}
                        placeholder="0.00"
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="product-stock">Stock</Label>
                      <Input
                        id="product-stock"
                        type="number"
                        value={productForm.stock}
                        onChange={(e) => setProductForm({...productForm, stock: e.target.value})}
                        placeholder="0"
                      />
                    </div>
                  </div>
                  {/* <div className="space-y-2">
                    <Label htmlFor="product-category">Category</Label>
                    <Select value={productForm.categoryId} onValueChange={(value) => setProductForm({...productForm, categoryId: value})}>
                      <SelectTrigger>
                        <SelectValue placeholder="Select category" />
                      </SelectTrigger>
                      <SelectContent>
                        {categories1.map(category => (
                          <SelectItem key={category.id} value={category.id}>
                            {category.name}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div> */}
                  <Button onClick={handleSaveProduct} className="w-full">
                    {editingProduct ? 'Update Product' : 'Add Product'}
                  </Button>
                </div>
              </DialogContent>
            </Dialog>
          </div>

          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {products.map(product => (
              <Card key={product.id}>
                <CardHeader className="pb-3">
                  <CardTitle className="text-lg">{product.name}</CardTitle>
                  {/* <CardDescription className="text-sm">{product.description}</CardDescription> */}
                </CardHeader>
                <CardContent>
                  <div className="space-y-2">
                    <div className="flex justify-between">
                      <span>Price:</span>
                      <span className="font-semibold">₹{Number(product.price || 0).toFixed(2)}</span>
                    </div>
                    <div className="flex justify-between">
                      <span>Stock:</span>
                      <span>{product.stock}</span>
                    </div>
                    {/* <div className="flex justify-between">
                      <span>Category:</span>
                      <span className="text-sm">{product.category?.name}</span>
                    </div> */}
                  </div>
                  <div className="flex gap-2 mt-4">
                    <Button variant="outline" size="sm" onClick={() => openProductDialog(product)}>
                      <Edit className="w-4 h-4" />
                    </Button>
                    <Button variant="outline" size="sm" onClick={() => handleDeleteProduct(product)}>
                      <Trash2 className="w-4 h-4" />
                    </Button>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>

        <TabsContent value="games" className="space-y-4">
          <div className="flex justify-between items-center">
            <h2 className="text-xl font-semibold">Games ({gamess.length})</h2>
            <Dialog open={isGameDialogOpen} onOpenChange={setIsGameDialogOpen}>
              <DialogTrigger asChild>
                <Button onClick={() => openGameDialog()}>
                  <Plus className="w-4 h-4 mr-2" />
                  Add Game
                </Button>
              </DialogTrigger>
              <DialogContent>
                <DialogHeader>
                  <DialogTitle>{editingGame ? 'Edit Game' : 'Add New Game'}</DialogTitle>
                </DialogHeader>
                <div className="space-y-4">
                  <div className="space-y-2">
                    <Label htmlFor="game-title">Game Title</Label>
                    <Input
                      id="game-title"
                      value={gameForm.title}
                      onChange={(e) => setGameForm({...gameForm, title: e.target.value})}
                      placeholder="Enter game title"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="game-description">Description</Label>
                    <Textarea
                      id="game-description"
                      value={gameForm.description}
                      onChange={(e) => setGameForm({...gameForm, description: e.target.value})}
                      placeholder="Enter game description"
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label htmlFor="game-price">Price</Label>
                      <Input
                        id="game-price"
                        type="number"
                        step="0.01"
                        value={gameForm.price}
                        onChange={(e) => setGameForm({...gameForm, price: e.target.value})}
                        placeholder="0.00"
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="game-genre">Genre</Label>
                      <Input
                        id="game-genre"
                        value='Single Mode'
                        // onChange={(e) => setGameForm({...gameForm, genre: e.target.value})}
                        placeholder="Action, RPG, etc."
                      />
                    </div>
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="game-category">Category </Label>
                    
                  <Select
                      value={(gameForm.categoryId ?? '')} 
                      onValueChange={(value) =>
                        setGameForm({ ...gameForm, categoryId: value })
                      }
                    >
                          <SelectTrigger>
                            <SelectValue placeholder="Select category" />
                          </SelectTrigger>
                          <SelectContent>
                            {categories1.map((category) => (
                              <SelectItem key={category.id} value={category.id}>
                                {category.name}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>


                  </div>
                  <Button onClick={()=>handleSaveGame('Single Mode')} className="w-full">
                    {editingGame ? 'Update Game' : 'Add Game'}
                  </Button>
                </div>
              </DialogContent>
            </Dialog>
          </div>

          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {gamess.map(game => (
              <Card key={game.id}>
                <CardHeader className="pb-3">
                  <CardTitle className="text-lg">{game.title}</CardTitle>
                  <CardDescription className="text-sm">{game.description}</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-2">
                    <div className="flex justify-between">
                      <span>Price:</span>
                      <span className="font-semibold">$ {Number(game.price || 0).toFixed(2)}</span>
                    </div>
                    <div className="flex justify-between">
                      <span>Genre:</span>
                      <span>{game.genre}</span>
                    </div>
                    <div className="flex justify-between">
                      <span>Category:</span>
                      <span className="text-sm">{game.category.name}</span>
                    </div>
                  </div>
                  <div className="flex gap-2 mt-4">
                    <Button variant="outline" size="sm" onClick={() => openGameDialog(game)}>
                      <Edit className="w-4 h-4" />
                    </Button>
                    <Button variant="outline" size="sm" onClick={() => handleDeleteGame(game)}>
                      <Trash2 className="w-4 h-4" />
                    </Button>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>

        <TabsContent value="categories" className="space-y-4">
          <div className="flex justify-between items-center">
            <h2 className="text-xl font-semibold">Categories ({categories1.length})</h2>
            <Dialog open={isCategoryDialogOpen} onOpenChange={setIsCategoryDialogOpen}>
              <DialogTrigger asChild>
                <Button onClick={() => openCategoryDialog()}>
                  <Plus className="w-4 h-4 mr-2" />
                  Add Category
                </Button>
              </DialogTrigger>
              <DialogContent>
                <DialogHeader>
                  <DialogTitle>{editingCategory ? 'Edit Category' : 'Add New Category'}</DialogTitle>
                </DialogHeader>
                <div className="space-y-4">
                  <div className="space-y-2">
                    <Label htmlFor="category-name">Category Name</Label>
                    <Input
                      id="category-name"
                      value={categoryForm.name}
                      onChange={(e) => setCategoryForm({...categoryForm, name: e.target.value})}
                      placeholder="Enter category name"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="category-description">Description</Label>
                    <Textarea
                      id="category-description"
                      value={categoryForm.description}
                      onChange={(e) => setCategoryForm({...categoryForm, description: e.target.value})}
                      placeholder="Enter category description"
                    />
                  </div>
                  <Button onClick={handleSaveCategory} className="w-full">
                    {editingCategory ? 'Update Category' : 'Add Category'}
                  </Button>
                </div>
              </DialogContent>
            </Dialog>
          </div>

          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {categories1.map(category => {
              const productCount = products.filter(p => p.categoryId === category.id).length;
              const gameCount = gamess.filter(g => g.categories_id == category.id).length;
              // console.log("aayabbbbbbb",gameCount);

              
              return (
                <Card key={category.id}>
                  <CardHeader className="pb-3">
                    <CardTitle className="text-lg">{category.name}</CardTitle>
                    <CardDescription className="text-sm">{category.description}</CardDescription>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-2">
                      <div className="flex justify-between">
                        <span>Products:</span>
                        <span>{productCount}</span>
                      </div>
                      <div className="flex justify-between">
                        <span>Games:</span>
                        <span>{gameCount}</span>
                      </div>
                    </div>
                    <div className="flex gap-2 mt-4">
                      <Button variant="outline" size="sm" onClick={() => openCategoryDialog(category)}>
                        <Edit className="w-4 h-4" />
                      </Button>
                      <Button 
                        variant="outline" 
                        size="sm" 
                        onClick={() => handleDeleteCategory(category)}
                        disabled={productCount > 0 || gameCount > 0}
                      >
                        <Trash2 className="w-4 h-4" />
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
};

export default AdminManage;