import React, { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Badge } from '@/components/ui/badge';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { useData } from '@/contexts/DataContext';
import { useAuth } from '@/contexts/AuthContext';
import { Return } from '@/types/order';
import { RotateCcw, Plus, DollarSign } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';

const AdminReturns = () => {
  const { orders, returns, addReturn, updateReturn } = useData();
  const { user } = useAuth();
  const { toast } = useToast();
  
  const [selectedOrderId, setSelectedOrderId] = useState('');
  const [refundType, setRefundType] = useState<'percentage' | 'fixed'>('percentage');
  const [refundValue, setRefundValue] = useState('');
  const [reason, setReason] = useState('');
  const [isDialogOpen, setIsDialogOpen] = useState(false);

  const eligibleOrders = orders.filter(order => order.status === 'completed');
  const selectedOrder = orders.find(order => order.id === selectedOrderId);

  const handleCreateReturn = () => {
    if (!selectedOrder || !refundValue || !reason.trim()) {
      toast({
        title: "Missing information",
        description: "Please fill in all required fields",
        variant: "destructive",
      });
      return;
    }

    const refundAmount = refundType === 'percentage' 
      ? (selectedOrder.total * parseFloat(refundValue)) / 100
      : parseFloat(refundValue);

    if (refundAmount > selectedOrder.total) {
      toast({
        title: "Invalid refund amount",
        description: "Refund amount cannot exceed order total",
        variant: "destructive",
      });
      return;
    }

    addReturn({
      orderId: selectedOrder.id,
      items: selectedOrder.items,
      refundType,
      refundValue: parseFloat(refundValue),
      refundAmount,
      reason: reason.trim(),
      status: 'pending',
      createdAt: new Date(),
      processedBy: user?.name || '',
    });

    // Reset form
    setSelectedOrderId('');
    setRefundValue('');
    setReason('');
    setIsDialogOpen(false);

    toast({
      title: "Return created",
      description: `Return request for order #${selectedOrder.id} has been created`,
    });
  };

  const handleUpdateReturnStatus = (returnId: string, status: Return['status']) => {
    updateReturn(returnId, { status });
    toast({
      title: "Return updated",
      description: `Return status changed to ${status}`,
    });
  };

  const getStatusVariant = (status: Return['status']) => {
    switch (status) {
      case 'completed': return 'default';
      case 'pending': return 'secondary';
      case 'approved': return 'outline';
      default: return 'secondary';
    }
  };

  const calculateRefundPreview = () => {
    if (!selectedOrder || !refundValue) return 0;
    
    return refundType === 'percentage' 
      ? (selectedOrder.total * parseFloat(refundValue)) / 100
      : parseFloat(refundValue);
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">Returns Management</h1>
          <p className="text-muted-foreground">Process returns and refunds for customer orders</p>
        </div>
        
        <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
          <DialogTrigger asChild>
            <Button>
              <Plus className="w-4 h-4 mr-2" />
              Create Return
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-2xl">
            <DialogHeader>
              <DialogTitle>Create New Return</DialogTitle>
            </DialogHeader>
            <div className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="order-select">Select Order</Label>
                <Select value={selectedOrderId} onValueChange={setSelectedOrderId}>
                  <SelectTrigger>
                    <SelectValue placeholder="Choose an order to return" />
                  </SelectTrigger>
                  <SelectContent>
                    {eligibleOrders.map(order => (
                      <SelectItem key={order.id} value={order.id}>
                        Order #{order.id} - {order.customerName} - ${order.total.toFixed(2)}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              {selectedOrder && (
                <>
                  <div className="space-y-2">
                    <Label>Refund Type</Label>
                    <RadioGroup value={refundType} onValueChange={(value: 'percentage' | 'fixed') => setRefundType(value)}>
                      <div className="flex items-center space-x-2">
                        <RadioGroupItem value="percentage" id="percentage" />
                        <Label htmlFor="percentage">Percentage of total</Label>
                      </div>
                      <div className="flex items-center space-x-2">
                        <RadioGroupItem value="fixed" id="fixed" />
                        <Label htmlFor="fixed">Fixed amount</Label>
                      </div>
                    </RadioGroup>
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="refund-value">
                      {refundType === 'percentage' ? 'Percentage (%)' : 'Amount ($)'}
                    </Label>
                    <Input
                      id="refund-value"
                      type="number"
                      placeholder={refundType === 'percentage' ? '50' : '25.00'}
                      value={refundValue}
                      onChange={(e) => setRefundValue(e.target.value)}
                      min="0"
                      max={refundType === 'percentage' ? '100' : selectedOrder.total.toString()}
                      step={refundType === 'percentage' ? '1' : '0.01'}
                    />
                  </div>

                  {refundValue && (
                    <div className="p-3 bg-muted rounded-lg">
                      <div className="flex items-center gap-2">
                        <DollarSign className="w-4 h-4" />
                        <span className="font-medium">
                          Refund Preview: ${calculateRefundPreview().toFixed(2)}
                        </span>
                      </div>
                      <p className="text-sm text-muted-foreground mt-1">
                        Original order total: ${selectedOrder.total.toFixed(2)}
                      </p>
                    </div>
                  )}

                  <div className="space-y-2">
                    <Label htmlFor="reason">Return Reason</Label>
                    <Textarea
                      id="reason"
                      placeholder="Enter the reason for return..."
                      value={reason}
                      onChange={(e) => setReason(e.target.value)}
                      rows={3}
                    />
                  </div>

                  <Button 
                    onClick={handleCreateReturn} 
                    className="w-full"
                    disabled={!refundValue || !reason.trim()}
                  >
                    Create Return Request
                  </Button>
                </>
              )}
            </div>
          </DialogContent>
        </Dialog>
      </div>

      {/* Returns List */}
      <div className="space-y-4">
        <h2 className="text-xl font-semibold">Return Requests ({returns.length})</h2>
        
        {returns.map(returnItem => {
          const originalOrder = orders.find(order => order.id === returnItem.orderId);
          return (
            <Card key={returnItem.id}>
              <CardHeader>
                <div className="flex items-center justify-between">
                  <CardTitle className="text-lg">Return #{returnItem.id}</CardTitle>
                  <Badge variant={getStatusVariant(returnItem.status)}>
                    {returnItem.status}
                  </Badge>
                </div>
                <CardDescription>
                  Order #{returnItem.orderId} • {originalOrder?.customerName}
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid gap-4 md:grid-cols-2">
                  <div>
                    <h4 className="font-medium mb-2">Refund Details</h4>
                    <p className="text-sm">
                      Type: {returnItem.refundType === 'percentage' ? 'Percentage' : 'Fixed Amount'}
                    </p>
                    <p className="text-sm">
                      Value: {returnItem.refundType === 'percentage' ? `${returnItem.refundValue}%` : `$${returnItem.refundValue}`}
                    </p>
                    <p className="text-sm font-medium">
                      Refund Amount: ${returnItem.refundAmount.toFixed(2)}
                    </p>
                  </div>
                  
                  <div>
                    <h4 className="font-medium mb-2">Return Information</h4>
                    <p className="text-sm">
                      Created: {new Date(returnItem.createdAt).toLocaleDateString()}
                    </p>
                    <p className="text-sm">
                      Processed by: {returnItem.processedBy}
                    </p>
                  </div>
                </div>

                <div>
                  <h4 className="font-medium mb-2">Reason</h4>
                  <p className="text-sm text-muted-foreground">{returnItem.reason}</p>
                </div>

                <div>
                  <h4 className="font-medium mb-2">Items</h4>
                  <div className="space-y-1">
                    {returnItem.items.map(item => (
                      <div key={item.id} className="flex justify-between text-sm">
                        <span>{item.name} x{item.quantity}</span>
                        <span>${(item.price * item.quantity).toFixed(2)}</span>
                      </div>
                    ))}
                  </div>
                </div>

                {returnItem.status === 'pending' && (
                  <div className="flex gap-2">
                    <Button 
                      size="sm" 
                      onClick={() => handleUpdateReturnStatus(returnItem.id, 'approved')}
                    >
                      Approve Return
                    </Button>
                    <Button 
                      variant="outline" 
                      size="sm"
                      onClick={() => handleUpdateReturnStatus(returnItem.id, 'completed')}
                    >
                      Mark Completed
                    </Button>
                  </div>
                )}

                {returnItem.status === 'approved' && (
                  <Button 
                    size="sm"
                    onClick={() => handleUpdateReturnStatus(returnItem.id, 'completed')}
                  >
                    Mark Completed
                  </Button>
                )}
              </CardContent>
            </Card>
          );
        })}

        {returns.length === 0 && (
          <Card>
            <CardContent className="text-center py-8">
              <RotateCcw className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
              <h3 className="text-lg font-semibold mb-2">No returns yet</h3>
              <p className="text-muted-foreground">
                Return requests will appear here when customers need refunds
              </p>
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  );
};

export default AdminReturns;