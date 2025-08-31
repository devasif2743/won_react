import React, { useState } from "react";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";

const OrdersDemo = () => {
  // ✅ Mock orders (replace later with API)
  const [orders, setOrders] = useState([
    {
      id: 1,
      customerId: "1756618354121",
      customerName: "Asif",
      customerMobile: "9876543210",
      total: 1651,
      status: "completed",
      safety_coat_handover: true,
    },
    {
      id: 2,
      customerId: "1756618354789",
      customerName: "Ravi",
      customerMobile: "9876500011",
      total: 2999,
      status: "completed",
      safety_coat_handover: false,
    },
  ]);

  // Toggle demo state
  const toggleSafety = (id: number) => {
    setOrders((prev) =>
      prev.map((o) =>
        o.id === id ? { ...o, safety_coat_handover: !o.safety_coat_handover } : o
      )
    );
  };

  return (
    <div className="space-y-6">
      <h1 className="text-3xl font-bold">Orders (Demo)</h1>
      <p className="text-muted-foreground">
        Showing test orders with safety coat handover status
      </p>

      <div className="grid gap-4">
        {orders.map((order) => (
          <Card key={order.id}>
            <CardHeader>
              <CardTitle>Order #{order.customerId}</CardTitle>
            </CardHeader>
            <CardContent className="space-y-2">
              <p>
                <strong>Name:</strong> {order.customerName}
              </p>
              <p>
                <strong>Mobile:</strong> {order.customerMobile}
              </p>
              <p>
                <strong>Total:</strong> ₹{Number(order.total).toFixed(2)}
              </p>
              <p>
                <strong>Status:</strong> {order.status}
              </p>
              <p>
                <strong>Safety Coat:</strong>{" "}
                {order.safety_coat_handover ? (
                  <Badge variant="success">Handed Over</Badge>
                ) : (
                  <Badge variant="destructive">Not Handed Over</Badge>
                )}
              </p>
              <Button onClick={() => toggleSafety(order.id)}>
                {order.safety_coat_handover
                  ? "Mark as Not Handed"
                  : "Mark as Handed"}
              </Button>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
};

export default OrdersDemo;
