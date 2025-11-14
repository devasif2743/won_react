import React, { useState,useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { useData } from '@/contexts/DataContext';
import { Order } from '@/types/order';
import { ClipboardList, Eye, RotateCcw } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import GameLoader from '@/components/GameLoader';

import {addCategorys,listCategories,
  updateCategorys,deleteCategorys
  ,addNewGame,updategames,listGames,deletegames,
  addNewProduct,listProducts,updateProducts,deleteProducts,orderList,updateOrderNewStatus




} from '../../api/api';


const AdminOrders = () => {
const [loading, setLoading] = useState(true);
  const { orders, updateOrderStatus } = useData();
  const { toast } = useToast();
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);
  const [statusFilter, setStatusFilter] = useState('all');

   const [orders1, setOrders] = useState([]);


    const fetchOrdersData = async () => {
        try {
          
          const res = await orderList(); // If no ID needed
          console.log("orders list",res.data.data);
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

  const filteredOrders = orders1.filter(order => 
    statusFilter === 'all' || order.status === statusFilter
  );

  const handleStatusChange =async (orderId: string, newStatus: Order['status']) => {

  
    const res = await updateOrderNewStatus(orderId, { 
      newStatus: newStatus 
       });

    console.log("new status",res);
    // updateOrderStatus(orderId, newStatus);
    toast({
      title: "Order updated",
      description: `Order status changed to ${newStatus}`,
    });
  };

  const getStatusVariant = (status: Order['status']) => {
    switch (status) {
      case 'completed': return 'default';
      case 'pending': return 'secondary';
      case 'cancelled': return 'destructive';
      case 'returned': return 'outline';
      default: return 'secondary';
    }
  };

 
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold">Order Management</h1>
        <p className="text-muted-foreground">View and manage all customer orders</p>
      </div>

      {/* Filter */}
      <div className="flex gap-4">
        <Select value={statusFilter} onValueChange={setStatusFilter}>
          <SelectTrigger className="w-[200px]">
            <SelectValue placeholder="Filter by status" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Orders</SelectItem>
          
            <SelectItem value="completed">Completed</SelectItem>
            <SelectItem value="cancelled">Cancelled</SelectItem>
            <SelectItem value="returned">Returned</SelectItem>
          </SelectContent>
        </Select>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        {/* Orders List */}
        <div className="space-y-4">
          <h2 className="text-xl font-semibold">Orders ({filteredOrders.length})</h2>
          {filteredOrders.map(order => (
            <Card key={order.id} className="cursor-pointer hover:bg-muted/50" 
             onClick={() => {
    const items = typeof order.items === 'string'
      ? JSON.parse(order.items)
      : order.items;

    setSelectedOrder({ ...order, items });
  }}
            
            >
              <CardHeader className="pb-3">
                <div className="flex items-center justify-between">
                  <CardTitle className="text-lg">Order #{order.id}</CardTitle>
                  <Badge variant={getStatusVariant(order.status)}>
                    {order.status}
                  </Badge>
                </div>
                <CardDescription>
                  Customer: {order.customerName} • 
                   Phone:
                   {order.customerMobile ? `+91 ${order.customerMobile}` : "N/A"}
                
                  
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


                  
                  
                  
                 
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="flex items-center justify-between">
                  <span className="text-2xl font-bold"> ₹ {Number(order.total || 0).toFixed(2)}</span>
                  <div className="text-sm text-muted-foreground">
                   

                    

                        {new Date(order.created_at).toLocaleString('en-US', {
                          month: 'long',
                          day: '2-digit',
                          year: 'numeric',
                          hour: '2-digit',
                          minute: '2-digit',
                          hour12: true,
                        }).toLowerCase()}
                  </div>
                </div>
                <div className="text-sm text-muted-foreground mt-2">
                  Staff: {order.staffName}
                </div>
              </CardContent>
            </Card>
          ))}
          
          {filteredOrders.length === 0 && (
            <Card>
              <CardContent className="text-center py-8">
                <ClipboardList className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
                <h3 className="text-lg font-semibold mb-2">No orders found</h3>
                <p className="text-muted-foreground">
                  {statusFilter !== 'all' 
                    ? `No orders with status "${statusFilter}"`
                    : 'No orders have been placed yet'}
                </p>
              </CardContent>
            </Card>
          )}
        </div>

          

        {/* Order Details */}
        <div className="space-y-4">
          <h2 className="text-xl font-semibold">Order Details</h2>
          {selectedOrder ? (
            <Card>
              <CardHeader>
                <div className="flex items-center justify-between">
                  <CardTitle>Order #{selectedOrder.id}</CardTitle>
                  <Badge variant={getStatusVariant(selectedOrder.status)}>
                    {selectedOrder.status}
                  </Badge>
                </div>
                <CardDescription>
               
                   Placed on {new Date(selectedOrder.created_at).toLocaleString('en-US', {
                        month: 'long',
                        day: '2-digit',
                        year: 'numeric',
                        hour: '2-digit',
                        minute: '2-digit',
                        hour12: true,
                      }).toLowerCase()}
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <h4 className="font-medium mb-2">Customer Information</h4>
                  <p className="text-sm">Name: {selectedOrder.customerName}</p>
                 
              <p className="text-sm">
                  Phone: {selectedOrder.customerMobile ? `+91 ${selectedOrder.customerMobile}` : "N/A"}
                </p>

            <p className="text-sm">Staff: {selectedOrder.staffName}</p>

                </div>

                <div>
                  <h4 className="font-medium mb-2">Items</h4>
                  <div className="space-y-2">
                   {selectedOrder && Array.isArray(selectedOrder.items) && selectedOrder.items.length > 0 ? (
                      selectedOrder.items.map(item => (
                        <div key={item.id || item.name} className="flex justify-between text-sm">
                          <span>{item.name} x{item.quantity}</span>
                          
                          <span> ₹ {(Number(item.price || 0) * Number(item.quantity || 0)).toFixed(2)}</span>

                        </div>
                      ))
                    ) : (
                      <p className="text-muted-foreground text-sm">No items found for this order.</p>
                    )}
                  </div>
                </div>

                <div className="border-t pt-2">
                  <div className="flex justify-between font-semibold">
                    <span>Total</span>
                    {/* <span> ₹ {selectedOrder.total.toFixed(2)}</span> */}
                    <span> ₹ {Number(selectedOrder.total || 0).toFixed(2)}</span>
                  </div>
                </div>

                <div className="space-y-2">
                  <h4 className="font-medium">Actions</h4>
                  <div className="flex gap-2">
                    {selectedOrder.status === 'pending' && (
                      <Button 
                        size="sm" 
                        onClick={() => handleStatusChange(selectedOrder.id, 'completed')}
                      >
                        Mark Completed
                      </Button>
                    )}
                    {selectedOrder.status !== 'cancelled' && selectedOrder.status !== 'returned' && (
                      <Button 
                        variant="outline" 
                        size="sm"
                        onClick={() => handleStatusChange(selectedOrder.id, 'cancelled')}
                      >
                        Cancel Order
                      </Button>
                    )}
                    {selectedOrder.status === 'completed' && (
                      <Button 
                        variant="outline" 
                        size="sm"
                        onClick={() => handleStatusChange(selectedOrder.id, 'returned')}
                      >
                        <RotateCcw className="w-4 h-4 mr-2" />
                        Process Return
                      </Button>
                    )}
                  </div>
                </div>
              </CardContent>
            </Card>
          ) : (
            <Card>
              <CardContent className="text-center py-8">
                <Eye className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
                <h3 className="text-lg font-semibold mb-2">Select an order</h3>
                <p className="text-muted-foreground">
                  Click on an order from the list to view its details
                </p>
              </CardContent>
            </Card>
          )}
        </div>
      </div>
    </div>
  );
};

export default AdminOrders;