import React, { useState,useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { useData } from '@/contexts/DataContext';
import { useAuth } from '@/contexts/AuthContext';
import { Package, Gamepad2, ShoppingCart, ClipboardList, TrendingUp, Users } from 'lucide-react';
import GameLoader from '@/components/GameLoader';


import {addCategorys,listCategories,
  updateCategorys,deleteCategorys
  ,addNewGame,updategames,listGames,deletegames,
  addNewProduct,listProducts,updateProducts,deleteProducts,orderList,updateOrderNewStatus,dashboardList




} from '../api/api';



const Dashboard = () => {
  const [loading, setLoading] = useState(true);
  const { products, games, cart, orders, categories } = useData();
  const { user } = useAuth();
  

     const [data, setData] = useState([]);

  
      const fetchOrdersData = async () => {
          try {
            
            const res = await dashboardList(); // If no ID needed
            console.log("dashboardList",res.data.data);
            setData(res.data.data);
         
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

  const totalRevenue = orders
    .filter(order => order.status === 'completed')
    .reduce((sum, order) => sum + order.total, 0);

  const stats = [
    {
      title: 'Total Products',
      value: data.productsCount,
      icon: Package,
      description: 'Active products in inventory',
    },
    {
      title: 'Total Games',
      value: data.gamesCount,
      icon: Gamepad2,
      description: 'Available games for sale',
    },
    {
      title: 'Cart Items',
      value: cart.reduce((sum, item) => sum + item.quantity, 0),
      icon: ShoppingCart,
      description: 'Items in current cart',
    },
    {
      title: 'Total Orders',
      value: data.ordersCount,
      icon: ClipboardList,
      description: 'All orders processed',
    },
  ];

  if (user?.role === 'admin') {
    stats.push(
      {
        title: 'Total Revenue',
        value: data.totalRevenue,
        icon: TrendingUp,
        description: 'Revenue from completed orders',
      },
      {
        title: 'Categories',
        value: data.categoriesCount,
        icon: Users,
        description: 'Product and game categories',
      }
    );
  }

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-bold">Dashboard</h1>
        <p className="text-muted-foreground">
          Welcome back, {user?.name}! Here's an overview of your POS system.
        </p>
      </div>

      {/* <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {stats.map((stat) => {
          const Icon = stat.icon;
          return (
            <Card key={stat.title}>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">{stat.title}</CardTitle>
                <Icon className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">
                  {stat.title === 'Total Revenue'
                      ? `$${Number(stat.value || 0).toFixed(2)}`
                      : stat.value}
                </div>
                <p className="text-xs text-muted-foreground">{stat.description}</p>
              </CardContent>
            </Card>
          );
        })}
      </div> */}

<div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
  {stats.map((stat) => {
    const Icon = stat.icon;
    return (
      <Card key={stat.title}>
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle className="text-sm font-medium">{stat.title}</CardTitle>
          <Icon className="h-4 w-4 text-muted-foreground" />
        </CardHeader>
        <CardContent>
          <div className="text-2xl font-bold">
            {stat.title === 'Total Revenue'
              ? `₹${Number(stat.value || 0).toFixed(2)}`
              : stat.value}
          </div>
          <p className="text-xs text-muted-foreground">{stat.description}</p>
        </CardContent>
      </Card>
    );
  })}
</div>

      <div className="grid gap-4 md:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Recent Activity</CardTitle>
            <CardDescription>Latest actions in your POS system</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {orders.slice(-5).reverse().map((order) => (
                <div key={order.id} className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium">Order #{order.id}</p>
                    <p className="text-xs text-muted-foreground">
                      {order.customerName} - {order.items.length} items
                    </p>
                  </div>
                  <div className="text-right">
                    <p className="text-sm font-medium">${order.total.toFixed(2)}</p>
                    <p className="text-xs text-muted-foreground capitalize">{order.status}</p>
                  </div>
                </div>
              ))}
              {orders.length === 0 && (
                <p className="text-sm text-muted-foreground">No orders yet</p>
              )}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Quick Actions</CardTitle>
            <CardDescription>Common tasks and shortcuts</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid gap-2">
              <p className="text-sm">• View and manage products</p>
              <p className="text-sm">• Browse available games</p>
              <p className="text-sm">• Process customer orders</p>
              {user?.role === 'admin' && (
                <>
                  <p className="text-sm">• Manage product categories</p>
                  <p className="text-sm">• Process returns and refunds</p>
                  <p className="text-sm">• View sales analytics</p>
                </>
              )}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default Dashboard;