import React, { useState, useEffect } from "react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useAuth } from "@/contexts/AuthContext";
import { useToast } from "@/hooks/use-toast";
import GameLoader from "@/components/GameLoader";
import { orderList } from "../api/api";
import { Printer } from "lucide-react";

interface Order {
  id: number;
  customerId: string;
  customerName: string;
  customerMobile: string;
  items: any;
  total: number | string;
  status: string;
  staffId: string;
  created_at: string;
  discountAmount?: number;
  discountType?: "percent" | "value";
  discountValue?: number;
}

export default function OrderHistory() {
  const [loading, setLoading] = useState(true);
  const [orders, setOrders] = useState<Order[]>([]);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");

  const { user } = useAuth();
  const { toast } = useToast();

  useEffect(() => {
    const fetchOrders = async () => {
      try {
        const res = await orderList();
        setOrders(res.data.data || []);
      } catch (err) {
        toast({
          title: "Error",
          description: "Failed to fetch orders",
          variant: "destructive",
        });
      } finally {
        setLoading(false);
      }
    };
    fetchOrders();
  }, []);

  if (loading) return <GameLoader />;

  const staffOrders = orders.filter((o) => o.staffId == user?.id);

  // Filtering logic
  const filteredOrders = staffOrders.filter((order) => {
    const matchesSearch =
      order.customerName.toLowerCase().includes(search.toLowerCase()) ||
      order.customerMobile.includes(search) ||
      order.customerId.includes(search);

    const matchesStatus =
      statusFilter === "all" ? true : order.status === statusFilter;

    const matchesDate = (() => {
      if (!startDate && !endDate) return true;
      const orderDate = new Date(order.created_at);
      const start = startDate ? new Date(startDate + "T00:00:00") : null;
      const end = endDate ? new Date(endDate + "T23:59:59") : null;
      return (!start || orderDate >= start) && (!end || orderDate <= end);
    })();

    return matchesSearch && matchesStatus && matchesDate;
  });

  const handlePrint = (order: Order, format: "a4" | "pos" = "a4") => {
    const win = window.open("", "_blank", "width=800,height=900");
    if (!win) return;

    let items: any[] = [];
    try {
      items = typeof order.items === "string" ? JSON.parse(order.items) : order.items;
    } catch (e) {
      console.error("Invalid items JSON", e);
    }

    const itemsHtml = items.map((item: any) => `
      <tr>
        <td>${item.name}</td>
        <td>${item.quantity}</td>
        <td>₹${(Number(item.price) * Number(item.quantity)).toFixed(2)}</td>
        <td>${item?.slot?.date || ""} ${item?.slot?.time || ""}</td>
      </tr>
    `).join("");

    // Totals
    const subtotal = items.reduce((sum, it) => sum + (Number(it.price) * Number(it.quantity)), 0);
    const discountAmount = order?.discountAmount ? Number(order.discountAmount) : 0;
    const tax = (subtotal - discountAmount) * 0.18;
    const total = Number(order.total) || (subtotal - discountAmount + tax);

    const styles = format === "pos"
      ? `
        body { font-family: monospace; font-size: 12px; width: 80mm; }
        .header { text-align: center; }
        .logo { width: 50px; margin: 0 auto 6px; display:block; }
        table { width: 100%; border-collapse: collapse; margin-top: 10px; }
        td, th { padding: 4px; border-bottom: 1px dashed #000; text-align:left; }
      `
      : `
        body { font-family: Arial, sans-serif; padding: 20px; font-size: 14px; color: #333; }
        .header { text-align: center; margin-bottom: 10px; }
        .logo { width: 80px; margin: 0 auto 10px; display:block; }
        h2 { margin: 0; font-size: 20px; }
        table { width: 100%; border-collapse: collapse; margin-top: 20px; }
        td, th { border: 1px solid #ddd; padding: 8px; text-align:left; }
        th { background: #f8f9fa; font-weight: bold; }
        tfoot td { font-weight:bold; }
      `;

    win.document.write(`
      <html>
        <head>
          <title>Order Receipt</title>
          <style>${styles}</style>
        </head>
        <body>
          <div class="header">
            <img src="/logo.svg" alt="Logo" class="logo" />
            <h2>WON GAMES - Order Receipt</h2>
          </div>

          <p><b>Order ID:</b> ${order.customerId}</p>
          <p><b>Customer:</b> ${order.customerName} (+91 ${order.customerMobile})</p>
          <p><b>Date:</b> ${new Date(order.created_at).toLocaleString("en-IN")}</p>

          <table>
            <thead>
              <tr><th>Item</th><th>Qty</th><th>Price</th><th>Slot</th></tr>
            </thead>
            <tbody>${itemsHtml}</tbody>
            <tfoot>
              <tr>
                <td colspan="3" style="text-align:right;">Subtotal</td>
                <td>₹${subtotal.toFixed(2)}</td>
              </tr>
              ${discountAmount > 0 ? `
                <tr>
                  <td colspan="3" style="text-align:right;">Discount ${order?.discountType === "percent" ? `(${order.discountValue}%)` : ""}</td>
                  <td>-₹${discountAmount.toFixed(2)}</td>
                </tr>
              ` : ""}
              <tr>
                <td colspan="3" style="text-align:right;">GST (18%)</td>
                <td>₹${tax.toFixed(2)}</td>
              </tr>
              <tr>
                <td colspan="3" style="text-align:right;">TOTAL</td>
                <td>₹${total.toFixed(2)}</td>
              </tr>
            </tfoot>
          </table>

          <div class="footer">
            <p>Thank you for shopping with WON GAMES 🎮</p>
            <p>Visit Again!</p>
          </div>
        </body>
      </html>
    `);

    win.document.close();
    win.onload = () => {
      win.focus();
      win.print();
    };
  };

  return (
    <div className="p-6 w-full">
      <h1 className="text-2xl font-bold mb-4">Order History</h1>

      {/* Filters */}
      <div className="flex flex-wrap gap-3 mb-6">
        <Input placeholder="Search..." value={search} onChange={(e) => setSearch(e.target.value)} className="max-w-xs" />
        <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)} className="border rounded px-3 py-2 text-sm bg-background text-foreground">
          <option value="all">All Status</option>
          <option value="pending">Pending</option>
          <option value="completed">Completed</option>
          <option value="cancelled">Cancelled</option>
        </select>
        <Input type="date" value={startDate} onChange={(e) => setStartDate(e.target.value)} className="max-w-[160px]" />
        <Input type="date" value={endDate} onChange={(e) => setEndDate(e.target.value)} className="max-w-[160px]" />
        <Button variant="outline" onClick={() => { setSearch(""); setStatusFilter("all"); setStartDate(""); setEndDate(""); }}>Reset</Button>
      </div>

      {filteredOrders.length === 0 ? (
        <p className="text-muted-foreground">No orders found</p>
      ) : (
        <div className="overflow-x-auto bg-card shadow rounded-lg">
          <table className="min-w-full border border-border rounded-lg text-sm">
            <thead className="bg-muted">
              <tr>
                <th className="p-3 text-left">Order ID</th>
                <th className="p-3 text-left">Customer</th>
                <th className="p-3 text-left">Mobile</th>
                <th className="p-3 text-left">Date</th>
                <th className="p-3 text-left">Total</th>
                <th className="p-3 text-left">Status</th>
                <th className="p-3 text-left">Action</th>
              </tr>
            </thead>
            <tbody>
              {filteredOrders.map((order) => (
                <tr key={order.id} className="border-t hover:bg-muted/50 transition-colors">
                  <td className="p-3 font-medium">#{order.customerId}</td>
                  <td className="p-3">{order.customerName}</td>
                  <td className="p-3">+91 {order.customerMobile}</td>
                  <td className="p-3">{new Date(order.created_at).toLocaleString("en-IN")}</td>
                  <td className="p-3 font-semibold">₹{Number(order.total).toFixed(2)}</td>
                  <td className="p-3">
                    <Badge variant={order.status === "completed" ? "default" : order.status === "pending" ? "secondary" : order.status === "cancelled" ? "destructive" : "outline"}>{order.status}</Badge>
                  </td>
                  <td className="p-3 space-x-2">
                    <Button size="sm" variant="outline" onClick={() => handlePrint(order, "a4")}><Printer className="w-4 h-4 mr-1" />A4</Button>
                    <Button size="sm" variant="outline" onClick={() => handlePrint(order, "pos")}><Printer className="w-4 h-4 mr-1" />80mm</Button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
