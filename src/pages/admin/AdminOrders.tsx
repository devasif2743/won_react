import React, { useState, useEffect } from "react";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Input } from "@/components/ui/input";
import { useData } from "@/contexts/DataContext";
import { Order } from "@/types/order";
import { ClipboardList, Eye, RotateCcw } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import GameLoader from "@/components/GameLoader";
import {
  orderList,
  updateOrderNewStatus,
} from "../../api/api";

const AdminOrders = () => {
  const [loading, setLoading] = useState(true);
  const { toast } = useToast();
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);
  const [statusFilter, setStatusFilter] = useState("all");
  const [orders, setOrders] = useState<Order[]>([]);
  const [fromDate, setFromDate] = useState("");
  const [toDate, setToDate] = useState("");

  const fetchOrdersData = async () => {
    try {
      const res = await orderList();
      setOrders(res.data.data || []);
    } catch (err) {
      console.error("Failed to fetch orders", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchOrdersData();
  }, []);

  if (loading) {
    return <GameLoader />;
  }

  // Apply filters
  const filteredOrders = orders.filter((order) => {
    let matchesStatus =
      statusFilter === "all" || order.status === statusFilter;

    let matchesDate = true;
    const orderDate = new Date(order.created_at);

    if (fromDate) {
      matchesDate = matchesDate && orderDate >= new Date(fromDate);
    }
    if (toDate) {
      matchesDate =
        matchesDate && orderDate <= new Date(toDate + "T23:59:59");
    }

    return matchesStatus && matchesDate;
  });

  const handleStatusChange = async (
    orderId: string,
    newStatus: Order["status"]
  ) => {
    await updateOrderNewStatus(orderId, { newStatus });
    toast({
      title: "Order updated",
      description: `Order status changed to ${newStatus}`,
    });
    fetchOrdersData(); // refresh
  };

  const getStatusVariant = (status: Order["status"]) => {
    switch (status) {
      case "completed":
        return "default";
      case "pending":
        return "secondary";
      case "cancelled":
        return "destructive";
      case "returned":
        return "outline";
      default:
        return "secondary";
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold">Order Management</h1>
        <p className="text-muted-foreground">
          View and manage all customer orders
        </p>
      </div>

      {/* Filters */}
      <div className="flex flex-wrap gap-4 items-end">
        <Select value={statusFilter} onValueChange={setStatusFilter}>
          <SelectTrigger className="w-[200px]">
            <SelectValue placeholder="Filter by status" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Orders</SelectItem>
            <SelectItem value="completed">Completed</SelectItem>
            <SelectItem value="pending">Pending</SelectItem>
            <SelectItem value="cancelled">Cancelled</SelectItem>
            <SelectItem value="returned">Returned</SelectItem>
          </SelectContent>
        </Select>

        <div className="flex gap-2">
          <div>
            <label className="block text-sm font-medium">From</label>
            <Input
              type="date"
              value={fromDate}
              onChange={(e) => setFromDate(e.target.value)}
            />
          </div>
          <div>
            <label className="block text-sm font-medium">To</label>
            <Input
              type="date"
              value={toDate}
              onChange={(e) => setToDate(e.target.value)}
            />
          </div>
        </div>
      </div>

      {/* Orders Table */}
      <Card>
        <CardHeader>
          <CardTitle>Orders ({filteredOrders.length})</CardTitle>
        </CardHeader>
        <CardContent>
          {filteredOrders.length > 0 ? (
            <div className="overflow-x-auto">
              <table className="w-full border text-sm">
                <thead>
                  <tr className="bg-muted">
                    <th className="p-2 border">ID</th>
                    <th className="p-2 border">Customer</th>
                    <th className="p-2 border">Phone</th>
                    <th className="p-2 border">Total</th>
                    <th className="p-2 border">Date</th>
                    <th className="p-2 border">Staff</th>
                    <th className="p-2 border">Status</th>
                    <th className="p-2 border">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredOrders.map((order) => (
                    <tr
                      key={order.id}
                      className="hover:bg-muted/50 cursor-pointer"
                      onClick={() => {
                        const items =
                          typeof order.items === "string"
                            ? JSON.parse(order.items)
                            : order.items;
                        setSelectedOrder({ ...order, items });
                      }}
                    >
                      <td className="p-2 border">#{order.id}</td>
                      <td className="p-2 border">{order.customerName}</td>
                      <td className="p-2 border">
                        {order.customerMobile
                          ? `+91 ${order.customerMobile}`
                          : "N/A"}
                      </td>
                      <td className="p-2 border font-semibold">
                        ₹ {Number(order.total || 0).toFixed(2)}
                      </td>
                      <td className="p-2 border">
                        {new Date(order.created_at).toLocaleDateString()}
                      </td>
                      <td className="p-2 border">{order.staffName}</td>
                      <td className="p-2 border">
                        <Badge variant={getStatusVariant(order.status)}>
                          {order.status}
                        </Badge>
                      </td>
                      <td className="p-2 border space-x-2">
                        {order.status === "pending" && (
                          <Button
                            size="sm"
                            onClick={(e) => {
                              e.stopPropagation();
                              handleStatusChange(order.id, "completed");
                            }}
                          >
                            Complete
                          </Button>
                        )}
                        {order.status !== "cancelled" &&
                          order.status !== "returned" && (
                            <Button
                              variant="outline"
                              size="sm"
                              onClick={(e) => {
                                e.stopPropagation();
                                handleStatusChange(order.id, "cancelled");
                              }}
                            >
                              Cancel
                            </Button>
                          )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <div className="text-center py-8">
              <ClipboardList className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
              <h3 className="text-lg font-semibold mb-2">No orders found</h3>
              <p className="text-muted-foreground">
                No orders match the selected filters
              </p>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Order Details (Right Panel style can be added if you want split view) */}
      {selectedOrder && (
        <Card>
          <CardHeader>
            <CardTitle>Order #{selectedOrder.id} Details</CardTitle>
          </CardHeader>
          <CardContent>
            <p>Customer: {selectedOrder.customerName}</p>
            <p>Phone: {selectedOrder.customerMobile}</p>
            <p>Staff: {selectedOrder.staffName}</p>
            <p>Status: {selectedOrder.status}</p>

            <h4 className="mt-4 font-medium">Items</h4>
            {Array.isArray(selectedOrder.items) &&
              selectedOrder.items.map((item) => (
                <div
                  key={item.id || item.name}
                  className="flex justify-between text-sm"
                >
                  <span>
                    {item.name} x{item.quantity}
                  </span>
                  <span>
                    ₹{" "}
                    {(
                      Number(item.price || 0) * Number(item.quantity || 0)
                    ).toFixed(2)}
                  </span>
                </div>
              ))}

            <div className="mt-2 border-t pt-2 flex justify-between font-semibold">
              <span>Total</span>
              <span>₹ {Number(selectedOrder.total || 0).toFixed(2)}</span>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
};

export default AdminOrders;
