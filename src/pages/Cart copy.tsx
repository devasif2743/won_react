import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Separator } from '@/components/ui/separator';
import { useData } from '@/contexts/DataContext';
import { useAuth } from '@/contexts/AuthContext';
import { Minus, Plus, Trash2, ShoppingCart } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';

import {addCategorys,listCategories,
  updateCategorys,deleteCategorys
  ,addNewGame,updategames,listGames,deletegames,
  addNewProduct,listProducts,updateProducts,deleteProducts,
  addNewOrder



} from '../api/api';

const Cart = () => {
  const { cart, updateCartItem, removeFromCart, clearCart, addOrder } = useData();
  const { user } = useAuth();
  const { toast } = useToast();
  const [customerName, setCustomerName] = useState('');
  const [customerMobile, setCustomerMobile] = useState('');
  const [isProcessing, setIsProcessing] = useState(false);

  const subtotal = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
  const tax = subtotal * 0.18; // 10% tax
  const total = subtotal + tax;

  const handleQuantityChange = (itemId: string, newQuantity: number) => {
    if (newQuantity < 1) {
      removeFromCart(itemId);
    } else {
      updateCartItem(itemId, newQuantity);
    }
  };

  // const handleCheckout = async () => {
  //   if (!customerName.trim()) {
  //     toast({
  //       title: "Customer name required",
  //       description: "Please enter the customer's name",
  //       variant: "destructive",
  //     });
  //     return;
  //   }

  //   if (cart.length === 0) {
  //     toast({
  //       title: "Cart is empty",
  //       description: "Add items to cart before checkout",
  //       variant: "destructive",
  //     });
  //     return;
  //   }

  //   setIsProcessing(true);
    
  //   try {
  //     // Simulate processing delay
  //     await new Promise(resolve => setTimeout(resolve, 1000));
      
  //     addOrder({
  //       customerId: Date.now().toString(),
  //       customerName: customerName.trim(),
  //       items: [...cart],
  //       total,
  //       status: 'completed',
  //       createdAt: new Date(),
  //       staffId: user?.id || '',
  //       staffName: user?.name || '',
  //     });

  //     clearCart();
  //     setCustomerName('');
      
  //     toast({
  //       title: "Order completed",
  //       description: `Order for ${customerName} has been processed successfully`,
  //     });
  //   } catch (error) {
  //     toast({
  //       title: "Error",
  //       description: "Failed to process order",
  //       variant: "destructive",
  //     });
  //   } finally {
  //     setIsProcessing(false);
  //   }
  // };

  const handleCheckout = async () => {
  if (!customerName.trim()) {
    toast({
      title: "Customer name required",
      description: "Please enter the customer's name",
      variant: "destructive",
    });
    return;
  }

  if (!customerMobile.trim()) {
    toast({
      title: "Mobile number required",
      description: "Please enter the customer's mobile number",
      variant: "destructive",
    });
    return;
  }

  // Validate mobile number: 10 digits, all numeric
  const isValidMobile = /^\d{10}$/.test(customerMobile.trim());

  if (!isValidMobile) {
    toast({
      title: "Invalid mobile number",
      description: "Please enter a valid 10-digit mobile number",
      variant: "destructive",
    });
    return;
  }

  if (cart.length === 0) {
    toast({
      title: "Cart is empty",
      description: "Add items to cart before checkout",
      variant: "destructive",
    });
    return;
  }

  setIsProcessing(true);

  try {
    await new Promise(resolve => setTimeout(resolve, 1000)); // Simulated delay

    // addOrder({
    //   customerId: Date.now().toString(),
    //   customerName: customerName.trim(),
    //   items: [...cart],
    //   total,
    //   status: 'completed',
    //   createdAt: new Date(),
    //   staffId: user?.id || '',
    //   staffName: user?.name || '',
    // });

    const order = {
  customerId: Date.now().toString(),
  customerName: customerName.trim(),
  customerMobile: customerMobile.trim(),
  items: [...cart],
  total,
  status: 'completed',
  // createdAt: new Date(),
  staffId: user?.id || '',
  staffName: user?.name || '',
};

addOrder(order);


    const res=await addNewOrder(order);

    console.log("Submitting order:", res);

    clearCart();
    setCustomerName('');
    setCustomerMobile('');

    toast({
      title: "Order completed",
      description: `Order for ${customerName} has been processed successfully`,
    });
  } catch (error) {
    toast({
      title: "Error",
      description: "Failed to process order",
      variant: "destructive",
    });
  } finally {
    setIsProcessing(false);
  }
};


  if (cart.length === 0) {
    return (
      <div className="space-y-6">
        <div>
          <h1 className="text-3xl font-bold">Shopping Cart</h1>
          <p className="text-muted-foreground">Your cart is currently empty</p>
        </div>
        
        <Card>
          <CardContent className="text-center py-12">
            <ShoppingCart className="w-16 h-16 text-muted-foreground mx-auto mb-4" />
            <h3 className="text-lg font-semibold mb-2">Your cart is empty</h3>
            <p className="text-muted-foreground mb-6">
              Add some products or games to get started with your order
            </p>
            <div className="flex gap-4 justify-center">
              <Button variant="outline" onClick={() => window.history.back()}>
                Continue Shopping
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold">Shopping Cart</h1>
        <p className="text-muted-foreground">Review your items and complete the purchase</p>
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        {/* Cart Items */}
        <div className="lg:col-span-2 space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Cart Items ({cart.length})</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              {cart.map(item => (
                <div key={item.id}>
                  <div className="flex items-center gap-4">
                    <div className="flex-1">
                      <h4 className="font-medium">{item.name}</h4>
                      <p className="font-medium"> ₹ {(Number(item.price) * Number(item.quantity)).toFixed(2)} </p>

                    </div>
                    
                    <div className="flex items-center gap-2">
                      <Button
                        variant="outline"
                        size="icon"
                        onClick={() => handleQuantityChange(item.id, item.quantity - 1)}
                      >
                        <Minus className="w-4 h-4" />
                      </Button>
                      <span className="w-12 text-center">{item.quantity}</span>
                      <Button
                        variant="outline"
                        size="icon"
                        onClick={() => handleQuantityChange(item.id, item.quantity + 1)}
                      >
                        <Plus className="w-4 h-4" />
                      </Button>
                    </div>
                    
                    <div className="text-right">
                      
                      <p className="font-medium"> ₹ {(Number(item.price) * Number(item.quantity)).toFixed(2)}</p>

                    </div>
                    
                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={() => removeFromCart(item.id)}
                    >
                      <Trash2 className="w-4 h-4" />
                    </Button>
                  </div>
                  <Separator className="mt-4" />
                </div>
              ))}
              
              <div className="flex gap-2 pt-4">
                <Button variant="outline" onClick={clearCart}>
                  Clear Cart
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Order Summary */}
        <div className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Order Summary</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <div className="flex justify-between">
                  <span>Subtotal</span>
                \

                  <span> ₹ {Number(subtotal).toFixed(2)}</span>

                </div>
                <div className="flex justify-between">
                  <span>Tax (18%)</span>
                  <span> ₹ {Number(tax.toFixed(2))}</span>
                </div>
                <Separator />
                <div className="flex justify-between font-semibold text-lg">
                  <span>Total</span>
                  <span> ₹ {Number(total.toFixed(2))}</span>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Customer Information</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="customerName">Customer Name</Label>
                <Input
                  id="customerName"
                  placeholder="Enter customer name"
                  value={customerName}
                  onChange={(e) => setCustomerName(e.target.value)}
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="customerName">Customer Mobile</Label>
                <Input
                  id="customerMobile"
                  placeholder="Enter customer Mobile"
                  value={customerMobile}
                  onChange={(e) => setCustomerMobile(e.target.value)}
                />
              </div>
              
              <Button 
                className="w-full" 
                onClick={handleCheckout}
                disabled={isProcessing || !customerName.trim()}
              >
                {isProcessing ? 'Processing...' : `Checkout -  ₹ ${Number(total.toFixed(2))}`}
              </Button>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
};

export default Cart;