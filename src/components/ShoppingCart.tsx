import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle } from '@/components/ui/sheet';
import { Separator } from '@/components/ui/separator';
import { Plus, Minus, Trash2, ShoppingBag, CreditCard } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { PaymentOptions } from './PaymentOptions';

interface CartItem {
  id: string;
  name: string;
  price: number;
  quantity: number;
  category: string;
}

interface ShoppingCartProps {
  isOpen: boolean;
  onClose: () => void;
  cart: CartItem[];
  updateQuantity: (id: string, quantity: number) => void;
  removeFromCart: (id: string) => void;
  totalPrice: number;
}

export function ShoppingCart({ 
  isOpen, 
  onClose, 
  cart, 
  updateQuantity, 
  removeFromCart, 
  totalPrice 
}: ShoppingCartProps) {
  const { toast } = useToast();
  const [showPayment, setShowPayment] = useState(false);

  const handleCheckout = () => {
    if (cart.length === 0) return;
    setShowPayment(true);
  };

  const handlePaymentComplete = (method: string, details?: any) => {
    toast({
      title: "Order Complete! 🎉",
      description: `Payment of ₹${totalPrice.toFixed(2)} successful via ${method.toUpperCase()}. Thank you for shopping with us!`
    });
    
    // Clear cart after successful payment
    cart.forEach(item => removeFromCart(item.id));
    setShowPayment(false);
    onClose();
  };

  const getTotalItems = () => {
    return cart.reduce((total, item) => total + item.quantity, 0);
  };

  return (
    <Sheet open={isOpen} onOpenChange={onClose}>
      <SheetContent className="w-full sm:max-w-lg bg-card border-border flex flex-col h-full">
        <SheetHeader className="space-y-3 flex-shrink-0">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-gradient-to-r from-primary to-primary-glow rounded-lg">
              <ShoppingBag className="w-5 h-5 text-primary-foreground" />
            </div>
            <div>
              <SheetTitle className="text-xl">Shopping Cart</SheetTitle>
              <SheetDescription>
                {cart.length === 0 
                  ? "Your cart is empty" 
                  : `${getTotalItems()} item${getTotalItems() !== 1 ? 's' : ''} in your cart`
                }
              </SheetDescription>
            </div>
          </div>
        </SheetHeader>

        <div className="flex-1 flex flex-col min-h-0 mt-6">
          <div className="flex-1 overflow-y-auto space-y-4 pr-2">
            {cart.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-12 text-center">
                <ShoppingBag className="w-16 h-16 text-muted-foreground/50 mb-4" />
                <h3 className="text-lg font-medium text-muted-foreground mb-2">
                  Your cart is empty
                </h3>
                <p className="text-sm text-muted-foreground mb-4">
                  🛍️ Find something you love? Add it to your cart!
                </p>
                <Button variant="gaming" onClick={onClose}>
                  Continue Shopping
                </Button>
              </div>
            ) : (
              <>
                {/* Cart Items */}
                <div className="space-y-3">
                  {cart.map((item) => (
                    <Card key={item.id} className="card-gaming">
                      <CardContent className="p-4">
                        <div className="flex items-start justify-between mb-3">
                          <div className="flex-1">
                            <h4 className="font-medium text-sm">{item.name}</h4>
                            <Badge variant="outline" className="text-xs mt-1">
                              {item.category}
                            </Badge>
                          </div>
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => removeFromCart(item.id)}
                            className="text-destructive hover:text-destructive"
                          >
                            <Trash2 className="w-4 h-4" />
                          </Button>
                        </div>
                        
                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-2">
                            <Button
                              variant="outline"
                              size="sm"
                              onClick={() => updateQuantity(item.id, item.quantity - 1)}
                              className="h-8 w-8 p-0"
                            >
                              <Minus className="w-3 h-3" />
                            </Button>
                            <span className="w-8 text-center text-sm font-medium">
                              {item.quantity}
                            </span>
                            <Button
                              variant="outline"
                              size="sm"
                              onClick={() => updateQuantity(item.id, item.quantity + 1)}
                              className="h-8 w-8 p-0"
                            >
                              <Plus className="w-3 h-3" />
                            </Button>
                          </div>
                          
                          <div className="text-right">
                            <p className="font-semibold text-primary">
                              ₹{(item.price * item.quantity).toFixed(2)}
                            </p>
                            <p className="text-xs text-muted-foreground">
                              ₹{item.price.toFixed(2)} each
                            </p>
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              </>
            )}
          </div>

          {/* Fixed Footer Section - Only shown when cart has items */}
          {cart.length > 0 && (
            <div className="flex-shrink-0 space-y-4 mt-4 border-t border-border pt-4">
              {/* Cart Summary */}
              <Card className="card-gaming">
                <CardHeader>
                  <CardTitle className="text-lg">Order Summary</CardTitle>
                </CardHeader>
                <CardContent className="space-y-3">
                  <div className="flex justify-between text-sm">
                    <span>Subtotal ({getTotalItems()} items)</span>
                    <span>₹{totalPrice.toFixed(2)}</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span>Shipping</span>
                    <span className="text-green-400">Free</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span>Tax</span>
                    <span>₹{(totalPrice * 0.08).toFixed(2)}</span>
                  </div>
                  
                  <Separator />
                  
                  <div className="flex justify-between font-semibold">
                    <span>Total</span>
                    <span className="text-primary text-lg">
                      ₹{(totalPrice + totalPrice * 0.08).toFixed(2)}
                    </span>
                  </div>
                </CardContent>
              </Card>

              {/* Checkout Button */}
              <div className="space-y-2">
                <Button 
                  variant="gaming" 
                  size="lg" 
                  className="w-full gap-2"
                  onClick={handleCheckout}
                >
                  <CreditCard className="w-4 h-4" />
                  Checkout All Items
                </Button>
                <Button variant="outline" size="lg" className="w-full" onClick={onClose}>
                  Continue Shopping
                </Button>
              </div>
            </div>
          )}
        </div>
      </SheetContent>

      {/* Payment Options Dialog */}
      <PaymentOptions
        isOpen={showPayment}
        onClose={() => setShowPayment(false)}
        total={totalPrice + totalPrice * 0.08}
        onPaymentComplete={handlePaymentComplete}
      />
    </Sheet>
  );
}