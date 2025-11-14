import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Separator } from '@/components/ui/separator';
import { useData } from '@/contexts/DataContext';
import { useAuth } from '@/contexts/AuthContext';
import { Minus, Plus, Trash2, ShoppingCart, Printer } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { addNewOrder } from '../api/api';

const Cart = () => {
  const { cart, updateCartItem, removeFromCart, clearCart, addOrder } = useData();
  const { user } = useAuth();
  const { toast } = useToast();

  const [customerName, setCustomerName] = useState('');
  const [customerMobile, setCustomerMobile] = useState('');
  const [customerEmail, setCustomerEmail] = useState('');
  const [isProcessing, setIsProcessing] = useState(false);

  // discount state
  const [discountType, setDiscountType] = useState<'percent' | 'value'>('percent');
  const [discountValue, setDiscountValue] = useState(0);

  const subtotal = cart.reduce((sum, item) => sum + item.price * item.quantity, 0);

  // discount calculation
  const discountAmount =
    discountType === 'percent'
      ? (subtotal * discountValue) / 100
      : discountValue;

  const afterDiscount = Math.max(subtotal - discountAmount, 0);

  // GST applied after discount
  const tax = afterDiscount * 0.18;
  // const total = afterDiscount + tax;
  const total = afterDiscount ;

  const handleQuantityChange = (itemId: string, newQuantity: number) => {
    if (newQuantity < 1) {
      removeFromCart(itemId);
    } else {
      updateCartItem(itemId, newQuantity);
    }
  };

  const handleCheckout = async () => {
    if (!customerName.trim() || !customerMobile.trim() || !customerEmail.trim()) {
      toast({ title: 'Missing info', description: 'Fill all customer details', variant: 'destructive' });
      return;
    }

    if (!/^\d{10}$/.test(customerMobile.trim())) {
      toast({ title: 'Invalid mobile number', description: 'Enter valid 10-digit mobile number', variant: 'destructive' });
      return;
    }

    setIsProcessing(true);
    try {
      const order = {
        customerId: Date.now().toString(),
        customerName,
        customerMobile,
        customerEmail,
        items: [...cart],
        subtotal,
        discountType,
        discountValue,
        discountAmount,
        afterDiscount,
        tax,
        total,
        status: 'completed',
        staffId: user?.id || '',
        staffName: user?.name || '',
      };

      addOrder(order);
      await addNewOrder(order);

      clearCart();
      setCustomerName('');
      setCustomerMobile('');
      setCustomerEmail('');
      setDiscountValue(0);

      toast({ title: 'Order completed', description: `Receipt sent to ${customerEmail}` });

      handlePrint(order, "a4"); // default print as A4
    } catch (error) {
      console.error(error);
      toast({ title: 'Error', description: 'Failed to process order', variant: 'destructive' });
    } finally {
      setIsProcessing(false);
    }
  };

  const handlePrint = (order?: any, format: "a4" | "pos" = "a4") => {
    const win = window.open("", "_blank", "width=800,height=900");
    if (!win) return;

    const itemsHtml = order?.items?.map((item: any) => `
      <tr>
        <td>${item.name}</td>
        <td>${item.quantity}</td>
        <td>₹${(item.price * item.quantity).toFixed(2)}</td>
        <td>${item?.slot?.date || ""} ${item?.slot?.time || ""}</td>
      </tr>
    `).join("") || "";

    const styles = format === "pos"
      ? `
        body { font-family: monospace; font-size: 12px; width: 80mm; }
        h2 { text-align: center; margin-bottom: 8px; }
        table { width: 100%; border-collapse: collapse; }
        td, th { padding: 4px; border-bottom: 1px dashed #000; }
        .total { font-weight: bold; margin-top: 8px; }
      `
      : `
        body { font-family: Arial, sans-serif; padding: 20px; font-size: 14px; }
        h2 { text-align: center; margin-bottom: 16px; }
        table { width: 100%; border-collapse: collapse; margin-top: 10px; }
        td, th { border: 1px solid #ddd; padding: 8px; }
        th { background: #f5f5f5; }
        .total { font-weight: bold; font-size: 16px; margin-top: 10px; }
      `;

    win.document.write(`
      <html>
        <head>
          <title>Receipt</title>
          <style>${styles}</style>
        </head>
        <body>
          <h2>WON GAMES - Order Receipt</h2>
          <p><b>Order ID:</b> ${order?.customerId}</p>
          <p><b>Customer:</b> ${order?.customerName} (+91 ${order?.customerMobile})</p>
          <p><b>Email:</b> ${order?.customerEmail}</p>
          <p><b>Date:</b> ${new Date().toLocaleString()}</p>
          <table>
            <thead>
              <tr><th>Item</th><th>Qty</th><th>Price</th><th>Slot</th></tr>
            </thead>
            <tbody>${itemsHtml}</tbody>
          </table>
          <p>Subtotal: ₹${order?.subtotal.toFixed(2)}</p>
          <p>Discount: -₹${order?.discountAmount.toFixed(2)} (${order?.discountType === "percent" ? order?.discountValue + "%" : "₹"})</p>
          <p>GST (18%): ₹${order?.tax.toFixed(2)}</p>
          <p class="total">TOTAL: ₹${order?.total.toFixed(2)}</p>
        </body>
      </html>
    `);
    win.document.close();
    setTimeout(() => win.print(), 500);
  };

  if (cart.length === 0) {
    return (
      <div className="space-y-6">
        <h1 className="text-3xl font-bold">Shopping Cart</h1>
        <p className="text-muted-foreground">Your cart is empty</p>
        <Card>
          <CardContent className="text-center py-12">
            <ShoppingCart className="w-16 h-16 text-muted-foreground mx-auto mb-4" />
            <h3 className="text-lg font-semibold mb-2">No items</h3>
            <Button variant="outline" onClick={() => window.history.back()}>Continue Shopping</Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <h1 className="text-3xl font-bold">Shopping Cart</h1>

      <div className="grid gap-6 lg:grid-cols-3">
        {/* Cart Items */}
        <div className="lg:col-span-2 space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Items ({cart.length})</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              {cart.map(item => (
                <div key={item.id} className="flex items-center justify-between">
                  <div>
                    <h4 className="font-medium">{item.name}</h4>
                    {item.slot && <p className="text-sm text-muted-foreground">{item.slot.date} — {item.slot.time}</p>}
                    <p className="font-medium">₹ {(item.price * item.quantity).toFixed(2)}</p>
                  </div>
                  <div className="flex items-center gap-2">
                    <Button variant="outline" size="icon" onClick={() => handleQuantityChange(item.id, item.quantity - 1)}><Minus /></Button>
                    <span className="w-8 text-center">{item.quantity}</span>
                    <Button variant="outline" size="icon" onClick={() => handleQuantityChange(item.id, item.quantity + 1)}><Plus /></Button>
                  </div>
                  <Button variant="ghost" size="icon" onClick={() => removeFromCart(item.id)}><Trash2 /></Button>
                </div>
              ))}
              <Separator className="mt-4" />
              <Button variant="outline" onClick={clearCart}>Clear Cart</Button>
              <div className="flex gap-2">
                <Button variant="outline" onClick={() => handlePrint({ items: cart, customerName, customerMobile, customerEmail, subtotal, discountType, discountValue, discountAmount, afterDiscount, tax, total }, "a4")}><Printer className="w-4 h-4 mr-2" /> Print A4</Button>
                <Button variant="outline" onClick={() => handlePrint({ items: cart, customerName, customerMobile, customerEmail, subtotal, discountType, discountValue, discountAmount, afterDiscount, tax, total }, "pos")}><Printer className="w-4 h-4 mr-2" /> Print 80mm</Button>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Order Summary + Customer Info */}
        <div className="space-y-4">
          <Card>
            <CardHeader><CardTitle>Order Summary</CardTitle></CardHeader>
            <CardContent className="space-y-2">
              <div className="flex justify-between"><span>Subtotal</span><span>₹ {subtotal.toFixed(2)}</span></div>

              {/* Discount */}
              <div className="flex items-center gap-2">
              <select
                className="border rounded px-2 py-1 bg-black text-white border-gray-600 focus:outline-none focus:ring-2 focus:ring-blue-500"
                value={discountType}
                onChange={(e) => setDiscountType(e.target.value as "percent" | "value")}
              >
                <option value="percent">%</option>
                <option value="value">₹</option>
              </select>

                <Input
                  type="number"
                  placeholder="Discount"
                  value={discountValue}
                  onChange={(e) => setDiscountValue(Number(e.target.value))}
                />
              </div>

              <div className="flex justify-between"><span>Discount</span><span>- ₹ {discountAmount.toFixed(2)}</span></div>

              <div className="flex justify-between"><span>GST (18%)</span><span>₹ {tax.toFixed(2)}</span></div>
              <Separator />
              <div className="flex justify-between font-semibold text-lg"><span>Total</span><span>₹ {total.toFixed(2)}</span></div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader><CardTitle>Customer Info</CardTitle></CardHeader>
            <CardContent className="space-y-4">
              <Label>Name</Label>
              <Input value={customerName} onChange={(e) => setCustomerName(e.target.value)} />
              <Label>Mobile</Label>
              <Input value={customerMobile} onChange={(e) => setCustomerMobile(e.target.value)} />
              <Label>Email</Label>
              <Input type="email" value={customerEmail} onChange={(e) => setCustomerEmail(e.target.value)} />
              <Button className="w-full" onClick={handleCheckout} disabled={isProcessing}>{isProcessing ? "Processing..." : `Checkout - ₹${total.toFixed(2)}`}</Button>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
};

export default Cart;
