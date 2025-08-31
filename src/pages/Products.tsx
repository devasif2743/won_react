import React, { useState, useEffect, useMemo } from 'react';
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

import {
  listCategories,
  listProducts,
} from '../api/api';

// dialog + label
import {
  Dialog,
  DialogContent,
  DialogFooter,
} from '@/components/ui/dialog';
import { Label } from '@/components/ui/label';

type AnyCategory = { id: string | number; name: string };

const INTERACTIVE_SLOTS = [
  '10:30 AM – 11:45 AM',
  '11:45 AM – 1:00 PM',
  '1:00 PM – 2:15 PM',
  '2:15 PM – 3:30 PM',
  '3:30 PM – 4:45 PM',
  '4:45 PM – 6:00 PM',
  '6:00 PM – 7:15 PM',
  '7:15 PM – 8:30 PM',
  '8:30 PM – 9:45 PM',
];

const NEON_SPLATTER_SLOTS = [
  '10:30 AM – 11:15 AM',
  '11:15 AM – 12:00 PM',
  '12:00 PM – 12:45 PM',
  '12:45 PM – 1:30 PM',
  '1:30 PM – 2:15 PM',
  '2:15 PM – 3:00 PM',
  '3:00 PM – 3:45 PM',
  '3:45 PM – 4:30 PM',
  '4:30 PM – 5:15 PM',
  '5:15 PM – 6:00 PM',
  '6:00 PM – 6:45 PM',
  '6:45 PM – 7:30 PM',
  '7:30 PM – 8:15 PM',
  '8:15 PM – 9:00 PM',
  '9:00 PM – 9:45 PM',
];

// --- helpers: parse start time & disable past slots (for today)
const startMinutesFromLabel = (label: string): number => {
  // Handles "HH:mm" OR "10:30 AM – 11:45 AM"
  const start = label.includes('–') ? label.split('–')[0].trim() : label.trim();

  const ampmMatch = start.match(/^(\d{1,2}):(\d{2})\s*(AM|PM)$/i);
  if (ampmMatch) {
    let hh = parseInt(ampmMatch[1], 10);
    const mm = parseInt(ampmMatch[2], 10);
    const ampm = ampmMatch[3].toUpperCase();
    if (ampm === 'PM' && hh !== 12) hh += 12;
    if (ampm === 'AM' && hh === 12) hh = 0;
    return hh * 60 + mm;
  }

  const twentyFour = start.match(/^(\d{1,2}):(\d{2})$/);
  if (twentyFour) {
    const hh = parseInt(twentyFour[1], 10);
    const mm = parseInt(twentyFour[2], 10);
    return hh * 60 + mm;
  }

  return 0;
};

const isSlotPastForDate = (dateStr: string, slotLabel: string): boolean => {
  const todayIso = new Date().toISOString().slice(0, 10);
  if (dateStr !== todayIso) return false;
  const now = new Date();
  const nowMins = now.getHours() * 60 + now.getMinutes();
  return startMinutesFromLabel(slotLabel) <= nowMins;
};

// --- type detection
const isInteractiveProduct = (p: any): boolean => {
  if (p?.type && String(p.type).toLowerCase() === 'interactive') return true;
  if (p?.isInteractive === true) return true;
  const cat = String(p?.category?.name || '').toLowerCase();
  const name = String(p?.name || '').toLowerCase();
  return cat.includes('interactive') || name.includes('interactive');
};

const isNeonSplatterProduct = (p: any): boolean => {
  const title = String(p?.name || '').toLowerCase();
  const cat = String(p?.category?.name || '').toLowerCase();
  return title.includes('neon splatter zone') || cat.includes('neon splatter zone');
};

const Products = () => {
  const [loading, setLoading] = useState(true);
  const [productss, setProducts] = useState<any[]>([]);
  const [categoryList, setCategoryList] = useState<AnyCategory[]>([]);

  const { addToCart } = useData();
  const { toast } = useToast();

  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory] = useState('all');

  // dialog state
  const [slotDialogOpen, setSlotDialogOpen] = useState(false);
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [slotDate, setSlotDate] = useState<string>(() => {
    const d = new Date();
    const yyyy = d.getFullYear();
    const mm = String(d.getMonth() + 1).padStart(2, '0');
    const dd = String(d.getDate()).padStart(2, '0');
    return `${yyyy}-${mm}-${dd}`;
  });
  const [slotTime, setSlotTime] = useState<string>('');

  // fallback business hours for non-special products
  const openHour = 10; // 10:00
  const closeHour = 20; // 20:00

  // 30-min fallback slots
  const halfHourSlots = useMemo(() => {
    const slots: string[] = [];
    for (let h = openHour; h <= closeHour; h++) {
      for (let m of [0, 30]) {
        if (h === closeHour && m > 0) continue;
        const hh = String(h).padStart(2, '0');
        const mm = String(m).padStart(2, '0');
        slots.push(`${hh}:${mm}`);
      }
    }
    return slots;
  }, [openHour, closeHour]);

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

  // OPEN dialog on Add button
  const handleOpenSlotDialog = (product: Product) => {
    setSelectedProduct(product);
    setSlotTime('');
    setSlotDialogOpen(true);
  };

  // slot options based on product kind
  const effectiveTimeOptions = (
    p: Product | null,
    dateStr: string
  ): { value: string; label: string; disabled?: boolean }[] => {
    if (!p) return [];
    if (isNeonSplatterProduct(p)) {
      return NEON_SPLATTER_SLOTS.map(label => ({
        value: label,
        label,
        disabled: isSlotPastForDate(dateStr, label),
      }));
    }
    if (isInteractiveProduct(p)) {
      return INTERACTIVE_SLOTS.map(label => ({
        value: label,
        label,
        disabled: isSlotPastForDate(dateStr, label),
      }));
    }
    // fallback 30-min grid
    return halfHourSlots.map(t => ({
      value: t,
      label: t,
      disabled: (() => {
        if (dateStr !== new Date().toISOString().slice(0, 10)) return false;
        const [hh, mm] = t.split(':').map(Number);
        const now = new Date();
        const nowMins = now.getHours() * 60 + now.getMinutes();
        return (hh * 60 + mm) <= nowMins;
      })(),
    }));
  };

  const timeOptions = effectiveTimeOptions(selectedProduct, slotDate);

  // CONFIRM add with slot
  const handleConfirmAdd = () => {
    if (!selectedProduct || !slotDate || !slotTime) return;

    addToCart({
      productId: selectedProduct.id,
      name: selectedProduct.name,
      price: selectedProduct.price,
      quantity: 1,
      type: 'product',
      slot: {
        date: slotDate, // 'YYYY-MM-DD'
        time: slotTime, // 'HH:mm' or '10:30 AM – 11:15 AM'
      }
    });

    toast({
      title: 'Added to cart',
      description: `${selectedProduct.name} scheduled for ${slotDate} at ${slotTime}`,
    });

    setSlotDialogOpen(false);
    setSelectedProduct(null);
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
        {/* Category filter (optional)
        <Select value={selectedCategory} onValueChange={setSelectedCategory}>
          <SelectTrigger className="w-full sm:w-[200px]">
            <SelectValue placeholder="Select category" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Categories</SelectItem>
            {categoryList.map((c:any) => (
              <SelectItem key={c.id} value={String(c.id)}>
                {c.name}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
        */}
      </div>

      {/* Products Grid */}
      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
        {filteredProducts.map((product: any) => (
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
                  <Badge variant={product.stock > 10 ? 'default' : product.stock > 0 ? 'secondary' : 'destructive'}>
                    {product.stock}
                  </Badge>
                </div>
              </div>
              <Button
                className="w-full mt-4"
                onClick={() => handleOpenSlotDialog(product)}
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

      {/* Time Slot Dialog */}
      <Dialog open={slotDialogOpen} onOpenChange={setSlotDialogOpen}>
        <DialogContent className="sm:max-w-md">
          <div className="space-y-4">
            {/* If you want the user to choose another date, uncomment this block */}
            {/*
            <div className="grid gap-2">
              <Label htmlFor="slot-date">Date</Label>
              <Input
                id="slot-date"
                type="date"
                value={slotDate}
                onChange={(e) => setSlotDate(e.target.value)}
                min={new Date().toISOString().slice(0, 10)}
              />
            </div>
            */}
            <div className="grid gap-2">
              <Label>Time</Label>
              <Select value={slotTime} onValueChange={setSlotTime}>
                <SelectTrigger>
                  <SelectValue placeholder="Choose a time" />
                </SelectTrigger>
                <SelectContent>
                  {timeOptions.map((opt) => (
                    <SelectItem key={opt.value} value={opt.value} disabled={opt.disabled}>
                      {opt.label}{opt.disabled ? ' (past)' : ''}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>

          <DialogFooter className="gap-2 sm:gap-0">
            <Button variant="secondary" onClick={() => setSlotDialogOpen(false)}>
              Cancel
            </Button>
            <Button onClick={handleConfirmAdd} disabled={!slotTime || !slotDate}>
              Confirm & Add
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default Products;
