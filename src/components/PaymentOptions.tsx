import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { Label } from '@/components/ui/label';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Smartphone, Banknote, CreditCard, CheckCircle, QrCode, Wallet } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';

interface PaymentOptionsProps {
  isOpen: boolean;
  onClose: () => void;
  total: number;
  onPaymentComplete: (method: string, details?: any) => void;
}

export function PaymentOptions({ isOpen, onClose, total, onPaymentComplete }: PaymentOptionsProps) {
  const { toast } = useToast();
  const [paymentMethod, setPaymentMethod] = useState<'upi' | 'cash' | 'card'>('upi');
  const [upiId, setUpiId] = useState('');
  const [cashAmount, setCashAmount] = useState('');
  const [cardNumber, setCardNumber] = useState('');
  const [processing, setProcessing] = useState(false);

  const getDenominationBreakdown = (amount: number) => {
    const denominations = [2000, 500, 200, 100, 50, 20, 10];
    const breakdown = [];
    let remaining = amount;
    
    for (const denom of denominations) {
      const count = Math.floor(remaining / denom);
      if (count > 0) {
        breakdown.push({ denomination: denom, count });
        remaining = remaining % denom;
      }
    }
    
    return breakdown;
  };

  const handlePayment = async () => {
    setProcessing(true);
    
    // Simulate payment processing
    await new Promise(resolve => setTimeout(resolve, 2000));
    
    let details = {};
    
    switch (paymentMethod) {
      case 'upi':
        details = { upiId, transactionId: `TXN${Date.now()}` };
        break;
      case 'cash':
        details = { 
          cashReceived: parseFloat(cashAmount),
          change: parseFloat(cashAmount) - total,
          denominations: getDenominationBreakdown(parseFloat(cashAmount))
        };
        break;
      case 'card':
        details = { cardLast4: cardNumber.slice(-4), transactionId: `TXN${Date.now()}` };
        break;
    }
    
    onPaymentComplete(paymentMethod, details);
    setProcessing(false);
    onClose();
    
    toast({
      title: "Payment Successful! 🎉",
      description: `Payment of ₹${total.toFixed(2)} completed via ${paymentMethod.toUpperCase()}`
    });
  };

  const isFormValid = () => {
    switch (paymentMethod) {
      case 'upi':
        return upiId.length > 0;
      case 'cash':
        return parseFloat(cashAmount) >= total;
      case 'card':
        return cardNumber.length >= 16;
      default:
        return false;
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <CreditCard className="w-5 h-5" />
            Payment Options
          </DialogTitle>
          <DialogDescription>
            Choose your preferred payment method for ₹{total.toFixed(2)}
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4">
          <RadioGroup value={paymentMethod} onValueChange={(value: any) => setPaymentMethod(value)}>
            {/* UPI Payment */}
            <div className="space-y-3">
              <div className="flex items-center space-x-2">
                <RadioGroupItem value="upi" id="upi" />
                <Label htmlFor="upi" className="flex items-center gap-2 cursor-pointer">
                  <Smartphone className="w-4 h-4 text-purple-400" />
                  UPI Payment
                  <Badge variant="outline" className="text-xs">Instant</Badge>
                </Label>
              </div>
              {paymentMethod === 'upi' && (
                <Card className="ml-6">
                  <CardContent className="p-4 space-y-3">
                    <div className="flex items-center gap-2 text-sm text-muted-foreground">
                      <QrCode className="w-4 h-4" />
                      <span>Scan QR or enter UPI ID</span>
                    </div>
                    <Input
                      placeholder="Enter UPI ID (e.g., user@paytm)"
                      value={upiId}
                      onChange={(e) => setUpiId(e.target.value)}
                    />
                    <div className="grid grid-cols-3 gap-2">
                      {['PhonePe', 'Google Pay', 'Paytm'].map((app) => (
                        <Button key={app} variant="outline" size="sm" className="text-xs">
                          {app}
                        </Button>
                      ))}
                    </div>
                  </CardContent>
                </Card>
              )}
            </div>

            {/* Cash Payment */}
            <div className="space-y-3">
              <div className="flex items-center space-x-2">
                <RadioGroupItem value="cash" id="cash" />
                <Label htmlFor="cash" className="flex items-center gap-2 cursor-pointer">
                  <Banknote className="w-4 h-4 text-green-400" />
                  Cash Payment
                  <Badge variant="outline" className="text-xs">Manual</Badge>
                </Label>
              </div>
              {paymentMethod === 'cash' && (
                <Card className="ml-6">
                  <CardContent className="p-4 space-y-3">
                    <div>
                      <Label className="text-sm">Cash Received</Label>
                      <Input
                        type="number"
                        placeholder={`Minimum ₹${total}`}
                        value={cashAmount}
                        onChange={(e) => setCashAmount(e.target.value)}
                        min={total}
                      />
                    </div>
                    {cashAmount && parseFloat(cashAmount) >= total && (
                      <div className="bg-secondary/20 p-3 rounded-lg space-y-2">
                        <div className="flex justify-between text-sm">
                          <span>Amount Received:</span>
                          <span>₹{parseFloat(cashAmount).toFixed(2)}</span>
                        </div>
                        <div className="flex justify-between text-sm">
                          <span>Total Bill:</span>
                          <span>₹{total.toFixed(2)}</span>
                        </div>
                        <div className="flex justify-between text-sm font-medium border-t border-border pt-2">
                          <span>Change to Return:</span>
                          <span className="text-green-400">₹{(parseFloat(cashAmount) - total).toFixed(2)}</span>
                        </div>
                        {parseFloat(cashAmount) - total > 0 && (
                          <div className="text-xs text-muted-foreground">
                            <p className="font-medium">Denomination Breakdown:</p>
                            {getDenominationBreakdown(parseFloat(cashAmount) - total).map((item, index) => (
                              <span key={index} className="mr-2">₹{item.denomination} x {item.count}</span>
                            ))}
                          </div>
                        )}
                      </div>
                    )}
                  </CardContent>
                </Card>
              )}
            </div>

            {/* Card Payment */}
            <div className="space-y-3">
              <div className="flex items-center space-x-2">
                <RadioGroupItem value="card" id="card" />
                <Label htmlFor="card" className="flex items-center gap-2 cursor-pointer">
                  <CreditCard className="w-4 h-4 text-blue-400" />
                  Card Payment
                  <Badge variant="outline" className="text-xs">Secure</Badge>
                </Label>
              </div>
              {paymentMethod === 'card' && (
                <Card className="ml-6">
                  <CardContent className="p-4 space-y-3">
                    <div>
                      <Label className="text-sm">Card Number</Label>
                      <Input
                        type="text"
                        placeholder="1234 5678 9012 3456"
                        value={cardNumber}
                        onChange={(e) => setCardNumber(e.target.value.replace(/\s/g, ''))}
                        maxLength={16}
                      />
                    </div>
                    <div className="flex items-center gap-2 text-xs text-muted-foreground">
                      <CheckCircle className="w-3 h-3 text-green-400" />
                      <span>Secured by 256-bit SSL encryption</span>
                    </div>
                  </CardContent>
                </Card>
              )}
            </div>
          </RadioGroup>
        </div>

        <DialogFooter>
          <Button variant="outline" onClick={onClose} disabled={processing}>
            Cancel
          </Button>
          <Button 
            onClick={handlePayment} 
            disabled={!isFormValid() || processing}
            className="gap-2"
          >
            {processing ? (
              <>
                <div className="w-4 h-4 border-2 border-t-transparent border-white rounded-full animate-spin" />
                Processing...
              </>
            ) : (
              <>
                <Wallet className="w-4 h-4" />
                Pay ₹{total.toFixed(2)}
              </>
            )}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}