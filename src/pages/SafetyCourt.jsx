import React, { useEffect, useState } from "react";
import { listOrders, updateOrderHandover } from "../api/api";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { useToast } from "@/hooks/use-toast";
import { Loader2, Search } from "lucide-react";

const SafetyCourt = () => {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const { toast } = useToast();

  const fetchOrders = async () => {
    try {
      setLoading(true);
      const res = await listOrders();
      setOrders(res.data?.data || []);
    } catch (err) {
      console.error("Error fetching orders", err);
      toast({
        title: "Error",
        description: "Failed to load orders",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  const handleHandover = async (id, current) => {
    try {
      // ✅ Always send numeric payload (0 or 1)
      const newStatus = current == 1 ? 0 : 1;
      const res = await updateOrderHandover(id, { handover: newStatus });

      if (res.data.status) {
        toast({
          title: "Updated",
          description: `Handover set to ${newStatus == 1 ? "Handed Over" : "Pending"}`,
        });
        fetchOrders();
      } else {
        toast({
          title: "Error",
          description: res.data.message || "Update failed",
          variant: "destructive",
        });
      }
    } catch (err) {
      console.error("Error updating handover", err);
      toast({
        title: "Error",
        description: "Failed to update handover status",
        variant: "destructive",
      });
    }
  };

  useEffect(() => {
    fetchOrders();
  }, []);

  // ✅ Search filter
  const filteredOrders = orders.filter(
    (o) =>
      o.customerName?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      o.customerMobile?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      String(o.customerId).includes(searchTerm)
  );

  if (loading) {
    return (
      <div className="flex justify-center items-center h-screen">
        <Loader2 className="h-10 w-10 animate-spin" />
      </div>
    );
  }

  return (
    <div className="w-full h-screen flex flex-col p-6">
      {/* Header with Search */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between mb-4 gap-3">
        <h1 className="text-2xl font-bold">Safety Court</h1>
        <div className="relative w-full sm:w-80">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
          <Input
            placeholder="Search by ID, name or mobile..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="pl-9"
          />
        </div>
      </div>

      {/* Table */}
      <div className="flex-1 overflow-auto">
        {!filteredOrders.length ? (
          <p className="text-muted-foreground">No orders found</p>
        ) : (
          <table className="w-full border border-gray-200 rounded-lg text-sm">
            <thead className="bg-gray-100 sticky top-0">
              <tr>
                <th className="p-3 text-left">Order ID</th>
                <th className="p-3 text-left">Customer</th>
                <th className="p-3 text-left">Mobile</th>
                <th className="p-3 text-left">Total</th>
                <th className="p-3 text-left">Status</th>
                <th className="p-3 text-left">Handover</th>
                <th className="p-3 text-left">Action</th>
              </tr>
            </thead>
            <tbody>
              {filteredOrders.map((order) => (
                <tr key={order.id} className="border-t hover:bg-gray-50">
                  <td className="p-3">{order.customerId}</td>
                  <td className="p-3">{order.customerName}</td>
                  <td className="p-3">{order.customerMobile}</td>
                  <td className="p-3">₹{Number(order.total).toFixed(2)}</td>
                  <td className="p-3">
                    <Badge variant="secondary">{order.status}</Badge>
                  </td>
                  <td className="p-3">
                    {order.handover == 1 ? (
                      <Badge className="bg-green-500 text-white">Handed Over</Badge>
                    ) : (
                      <Badge className="bg-yellow-500 text-white">Pending</Badge>
                    )}
                  </td>
                  <td className="p-3">
                    <Button
                      size="sm"
                      onClick={() => handleHandover(order.id, order.handover)}
                    >
                      {order.handover == 1 ? "Revoke" : "Mark as Handed"}
                    </Button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
};

export default SafetyCourt;
