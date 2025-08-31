import React, { useState,useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Textarea } from '@/components/ui/textarea';
import { useData } from '@/contexts/DataContext';
import { useAuth } from '@/contexts/AuthContext';
import { useToast } from '@/hooks/use-toast';
import { Package, Clock, CheckCircle, XCircle, CreditCard, Banknote, Calendar, User, Phone } from 'lucide-react';
import { Order } from '@/types/order';
import GameLoader from '@/components/GameLoader';

import {addCategorys,listCategories,
  updateCategorys,deleteCategorys
  ,addNewGame,updategames,listGames,deletegames,
  addNewProduct,listProducts,updateProducts,deleteProducts,orderList




} from '../api/api';


interface OrderWithActions extends Order {
  paymentMethod: 'cash' | 'card';
  canCancel: boolean;
  canReturn: boolean;
}

export function OrderHistory() {
   const [loading, setLoading] = useState(true);
  const { orders, addReturn } = useData();
  const { user } = useAuth();
  const { toast } = useToast();
 const [orders1, setOrders] = useState([]);

   const [selectedOrder, setSelectedOrder] = useState<OrderWithActions | null>(null);
  const [showCancelDialog, setShowCancelDialog] = useState(false);
  const [showReturnDialog, setShowReturnDialog] = useState(false);
  const [returnReason, setReturnReason] = useState('');


     const fetchOrdersData = async () => {
         try {
           
           const res = await orderList(); // If no ID needed
           console.log("orders list 2222",res.data.data);
           setOrders(res.data.data);
        
         } catch (err) {
           console.error("Failed to fetch categories", err);
         }
         finally{
            setLoading(false);
          }
       };
 
     useEffect(() => {
      
   
     
       fetchOrdersData();
     }, []);
 

  if (loading) {
        return <GameLoader />;
    }
 

  // Filter orders for current staff member
  const staffOrders = orders1.filter(order => order.staffId == user?.id);

  // Transform orders to include payment method and action flags
  const ordersWithActions: OrderWithActions[] = staffOrders.map((order, index) => ({
    ...order,
    paymentMethod: index % 2 === 0 ? 'cash' : 'card' as const,
    canCancel: order.status === 'pending',
    canReturn: order.status === 'completed' && 
               new Date().getTime() - new Date(order.createdAt).getTime() <= 7 * 24 * 60 * 60 * 1000 // 7 days
  }));

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'pending': return <Clock className="h-4 w-4" />;
      case 'completed': return <CheckCircle className="h-4 w-4" />;
      case 'cancelled': return <XCircle className="h-4 w-4" />;
      case 'returned': return <Package className="h-4 w-4" />;
      default: return <Clock className="h-4 w-4" />;
    }
  };

  const getPaymentIcon = (method: string) => {
    return method === 'cash' ? <Banknote className="h-4 w-4" /> : <CreditCard className="h-4 w-4" />;
  };

  const handleCancelOrder = () => {
    if (!selectedOrder) return;
    
    toast({
      title: "Order Cancelled",
      description: `Order #${selectedOrder.id} has been cancelled successfully.`,
    });
    
    setShowCancelDialog(false);
    setSelectedOrder(null);
  };

  const handleReturnOrder = () => {
    if (!selectedOrder || !returnReason.trim()) return;

    const returnRequest = {
      orderId: selectedOrder.id,
      items: selectedOrder.items,
      refundType: 'percentage' as const,
      refundValue: 100,
      refundAmount: selectedOrder.total,
      reason: returnReason,
      status: 'pending' as const,
      createdAt: new Date(),
    };

    addReturn(returnRequest);
    
    toast({
      title: "Return Requested",
      description: `Return request for Order #${selectedOrder.id} has been submitted for admin approval.`,
    });
    
    setShowReturnDialog(false);
    setSelectedOrder(null);
    setReturnReason('');
  };

  const getDenominationOptions = (total: number) => {
    const denominations = [100, 50, 20, 10, 5, 1];
    const breakdown = [];
    let remaining = total;

    for (const denom of denominations) {
      const count = Math.floor(remaining / denom);
      if (count > 0) {
        breakdown.push(`${count} × $${denom}`);
        remaining -= count * denom;
      }
    }

    if (remaining > 0) {
      breakdown.push(`$${ Number(remaining.toFixed(2))} coins`);
    }

    return breakdown.join(', ');
  };



  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold">Order History</h1>
        <p className="text-muted-foreground">
          View and manage your processed orders
        </p>
      </div>

      <div className="space-y-4">
        {ordersWithActions.length === 0 ? (
          <Card>
            <CardContent className="flex items-center justify-center py-12">
              <div className="text-center">
                <Package className="mx-auto h-12 w-12 text-muted-foreground mb-4" />
                <h3 className="text-lg font-semibold mb-2">No orders found</h3>
                <p className="text-muted-foreground">You haven't processed any orders yet.</p>
              </div>
            </CardContent>
          </Card>
        ) : (
          ordersWithActions.map((order) => (
            <Card key={order.id}>
              <CardHeader>
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-4">
                    <div>
                      <CardTitle className="text-lg">Order #{order.customerId}</CardTitle>
                      <div className="flex items-center space-x-4 text-sm text-muted-foreground mt-1">
                        <div className="flex items-center space-x-1">
                          <Calendar className="h-4 w-4" />
                          <span>

                        {new Date(order.created_at).toLocaleString('en-US', {
                        month: 'long',
                        day: '2-digit',
                        year: 'numeric',
                        hour: '2-digit',
                        minute: '2-digit',
                        hour12: true,
                      }).toLowerCase()}


                          </span>
                        </div>
                        <div className="flex items-center space-x-1">
                          <User className="h-4 w-4" />
                          <span>{order.customerName}</span>
                        </div>

                         <div className="flex items-center space-x-1">
                          <Phone className="h-4 w-4" />
                         
                          <span>{order.customerMobile ? `+91 ${order.customerMobile}` : "N/A"}</span>
                        </div>
                        <div className="flex items-center space-x-1">
                          {/* {getPaymentIcon(order.paymentMethod)}
                          <span className="capitalize">{order.paymentMethod}</span> */}
                        </div>
                      </div>
                    </div>
                  </div>
                  <div className="text-right">
                    <div className="flex items-center space-x-2 mb-2">
                      {getStatusIcon(order.status)}
                      <Badge variant={
                        order.status === 'completed' ? 'default' :
                        order.status === 'pending' ? 'secondary' :
                        order.status === 'cancelled' ? 'destructive' : 'outline'
                      }>
                        {order.status}
                      </Badge>
                    </div>
                    
                    <div className="text-2xl font-bold">
                        {new Intl.NumberFormat('en-IN', {
                          style: 'currency',
                          currency: 'INR',
                          maximumFractionDigits: 2,
                        }).format(order.total)}
                      </div>
                  </div>
                </div>
              </CardHeader>
              
              <CardContent>
                <div className="space-y-4">
                  <div>
                  
                      {(() => {
                        let items = [];

                        try {
                          items = typeof order.items === 'string' ? JSON.parse(order.items) : order.items;
                        } catch (e) {
                          console.error('Invalid items format:', e);
                        }

                        return (
                          <h4 className="font-semibold mb-2">
                            Items ({Array.isArray(items) ? items.length : 0})
                          </h4>
                        );
                      })()}


                    <div className="space-y-2">
                        {(() => {
                        let items = [];

                        try {
                          items = typeof order.items === 'string' ? JSON.parse(order.items) : order.items;
                        } catch (e) {
                          console.error('Failed to parse items JSON:', e);
                        }

                        return Array.isArray(items) && items.length > 0 ? (
                          items.map((item, index) => (
                            <div
                              key={item.id || index}
                              className="flex justify-between items-center py-2 border-b last:border-b-0"
                            >
                              <div>
                                <span className="font-medium">{item.name}</span>
                                <div className="text-sm text-muted-foreground">
                                  {item.type === 'product' ? 'Product' : 'Game'} • Qty: {item.quantity}
                                </div>
                              </div>
                              <span className="font-semibold">
                          
                                <span>₹{Number(item.price) * Number(item.quantity) ? (Number(item.price) * Number(item.quantity)).toFixed(2) : '0.00'}</span>

                              </span>
                            </div>
                          ))
                        ) : (
                          <p className="text-sm text-muted-foreground">No items in this order</p>
                        );
                      })()}



                    </div>
                  </div>

                  {/* {order.paymentMethod === 'cash' && (
                    <div className="bg-muted p-3 rounded-lg">
                      <h5 className="font-medium mb-1">Cash Breakdown</h5>
                      <p className="text-sm text-muted-foreground">
                        Suggested: {getDenominationOptions(order.total)}
                      </p>
                    </div>
                  )} */}

                  <div className="flex space-x-2 pt-2">
                    {order.canCancel && (
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => {
                          setSelectedOrder(order);
                          setShowCancelDialog(true);
                        }}
                      >
                        Cancel Order
                      </Button>
                    )}
                    {order.canReturn && (
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => {
                          setSelectedOrder(order);
                          setShowReturnDialog(true);
                        }}
                      >
                        Request Return
                      </Button>
                    )}
                  </div>
                </div>
              </CardContent>
            </Card>
          ))
        )}
      </div>

      {/* Cancel Order Dialog */}
      <Dialog open={showCancelDialog} onOpenChange={setShowCancelDialog}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Cancel Order</DialogTitle>
            <DialogDescription>
              Are you sure you want to cancel Order #{selectedOrder?.id}? This action cannot be undone.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button variant="outline" onClick={() => setShowCancelDialog(false)}>
              Keep Order
            </Button>
            <Button variant="destructive" onClick={handleCancelOrder}>
              Cancel Order
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Return Order Dialog */}
      <Dialog open={showReturnDialog} onOpenChange={setShowReturnDialog}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Request Return</DialogTitle>
            <DialogDescription>
              Submit a return request for Order #{selectedOrder?.id}. Admin approval is required.
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <div>
              <label className="text-sm font-medium">Return Reason</label>
              <Textarea
                placeholder="Please provide a reason for the return..."
                value={returnReason}
                onChange={(e) => setReturnReason(e.target.value)}
                className="mt-1"
              />
            </div>
            {selectedOrder && (
              <div className="bg-muted p-3 rounded-lg">
                <h5 className="font-medium mb-2">Return Details</h5>
                <div className="text-sm space-y-1">
                  <p>Order Total: ${Number( selectedOrder.total.toFixed(2))}</p>
                  <p>Expected Refund: ${Number( selectedOrder.total.toFixed(2))} (pending admin approval)</p>
                  <p className="text-muted-foreground">
                    Returns are processed within 3-5 business days after approval.
                  </p>
                </div>
              </div>
            )}
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setShowReturnDialog(false)}>
              Cancel
            </Button>
            <Button onClick={handleReturnOrder} disabled={!returnReason.trim()}>
              Submit Return Request
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}