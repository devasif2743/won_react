import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { useAuth } from '@/contexts/AuthContext';
import { useData } from '@/contexts/DataContext';
import { 
  Home, 
  ShoppingCart, 
  Package, 
  Gamepad2, 
  Settings, 
  LogOut, 
  Users,
  ClipboardList,
  ShieldCheck // ✅ NEW Safety Court Icon
} from 'lucide-react';

export const Navbar = () => {
  const { user, logout } = useAuth();
  const { cart } = useData();
  const location = useLocation();

  const isActive = (path: string) => location.pathname === path;
  const cartItemCount = cart.reduce((sum, item) => sum + item.quantity, 0);

  return (
    <nav className="border-b bg-gradient-cyber backdrop-blur-sm border-primary/20 sticky top-0 z-50">
      <div className="container mx-auto px-2 sm:px-4">
        <div className="flex items-center justify-between h-14 sm:h-16">
          {/* Logo */}




          {/* <Link to="/" className="text-base sm:text-xl font-gaming font-bold text-foreground glow-text truncate">
            <span className="hidden sm:inline">WORLD ON NEON</span>
            <span className="sm:hidden">GV POS</span>
          </Link> */}

          {/* Logo */}
<Link 
  to="/" 
  className="flex items-center gap-2 text-base sm:text-xl font-gaming font-bold text-foreground glow-text truncate"
>
  {/* Add your logo image */}
  <img 
    src="/logo.svg"   // 👈 replace with your logo path
    alt="World on Neon Logo"
    className="h-8 w-auto sm:h-10"  // responsive sizing
  />

  {/* Optional text beside logo */}
  {/* <span className="hidden sm:inline">WORLD ON NEON</span>
  <span className="sm:hidden">GV POS</span> */}
</Link>

          
          {/* Desktop Navigation */}
          <div className="hidden lg:flex items-center space-x-6">
            <div className="flex items-center space-x-2">
              <Button 
                variant={isActive('/') ? 'default' : 'ghost'} 
                size="sm" 
                asChild
              >
                <Link to="/" className="flex items-center gap-2">
                  <Home className="w-4 h-4" />
                  Dashboard
                </Link>
              </Button>
              
              <Button 
                variant={isActive('/products') ? 'default' : 'ghost'} 
                size="sm" 
                asChild
              >
                <Link to="/products" className="flex items-center gap-2">
                  <Package className="w-4 h-4" />
                  Products
                </Link>
              </Button>
              
              <Button 
                variant={isActive('/games') ? 'default' : 'ghost'} 
                size="sm" 
                asChild
              >
                <Link to="/games" className="flex items-center gap-2">
                  <Gamepad2 className="w-4 h-4" />
                  Games
                </Link>
              </Button>

              {/* ✅ Orders (for admin) */}
              {user?.role === 'admin' && (
                <Button 
                  variant={isActive('/admin/orders') ? 'default' : 'ghost'} 
                  size="sm" 
                  asChild
                >
                  <Link to="/admin/orders" className="flex items-center gap-2">
                    <ClipboardList className="w-4 h-4" />
                    Orders
                  </Link>
                </Button>
              )}

              {/* ✅ Safety Court (for ALL roles) */}
              <Button 
                variant={isActive('/safety-court') ? 'default' : 'ghost'} 
                size="sm" 
                asChild
              >
                <Link to="/safety-court" className="flex items-center gap-2">
                  <ShieldCheck className="w-4 h-4" />
                  Safety Court
                </Link>
              </Button>

              {/* ✅ Manage (for admin) */}
              {user?.role === 'admin' && (
                <Button 
                  variant={isActive('/admin/manage') ? 'default' : 'ghost'} 
                  size="sm" 
                  asChild
                >
                  <Link to="/admin/manage" className="flex items-center gap-2">
                    <Settings className="w-4 h-4" />
                    Manage
                  </Link>
                </Button>
              )}
            </div>
            
            <div className="flex items-center space-x-3">
              {/* Cart */}
              <Button 
                variant={isActive('/cart') ? 'default' : 'ghost'} 
                size="sm" 
                asChild
                className="relative"
              >
                <Link to="/cart" className="flex items-center gap-2">
                  <ShoppingCart className="w-4 h-4" />
                  Cart
                  {cartItemCount > 0 && (
                    <Badge variant="destructive" className="absolute -top-2 -right-2 h-5 w-5 flex items-center justify-center p-0 text-xs">
                      {cartItemCount}
                    </Badge>
                  )}
                </Link>
              </Button>

              {/* Staff Order History */}
              {user?.role === 'staff' && (
                <Button 
                  variant={isActive('/order-history') ? 'default' : 'ghost'} 
                  size="sm" 
                  asChild
                >
                  <Link to="/order-history" className="flex items-center gap-2">
                    <ClipboardList className="w-4 h-4" />
                    Order History
                  </Link>
                </Button>
              )}
              
              {/* User Info */}
              <div className="flex items-center gap-2">
                <Users className="w-4 h-4" />
                <span className="text-sm font-medium">
                  {user?.name} ({user?.role})
                </span>
              </div>
              
              <Button variant="ghost" size="sm" onClick={logout}>
                <LogOut className="w-4 h-4" />
              </Button>
            </div>
          </div>

          {/* Mobile Navigation */}
          <div className="flex lg:hidden items-center space-x-2">
            <Button 
              variant={isActive('/cart') ? 'default' : 'ghost'} 
              size="sm" 
              asChild
              className="relative"
            >
              <Link to="/cart">
                <ShoppingCart className="w-4 h-4" />
                {cartItemCount > 0 && (
                  <Badge variant="destructive" className="absolute -top-2 -right-2 h-5 w-5 flex items-center justify-center p-0 text-xs">
                    {cartItemCount}
                  </Badge>
                )}
              </Link>
            </Button>

            <Button variant="ghost" size="sm" onClick={logout}>
              <LogOut className="w-4 h-4" />
            </Button>
          </div>
        </div>

        {/* Mobile Bottom Navigation */}
        <div className="lg:hidden border-t border-primary/20 py-2">
          <div className="flex items-center justify-around">
            <Button 
              variant={isActive('/') ? 'default' : 'ghost'} 
              size="sm" 
              asChild
              className="flex-1"
            >
              <Link to="/" className="flex flex-col items-center gap-1">
                <Home className="w-4 h-4" />
                <span className="text-xs">Home</span>
              </Link>
            </Button>
            
            <Button 
              variant={isActive('/products') ? 'default' : 'ghost'} 
              size="sm" 
              asChild
              className="flex-1"
            >
              <Link to="/products" className="flex flex-col items-center gap-1">
                <Package className="w-4 h-4" />
                <span className="text-xs">Products</span>
              </Link>
            </Button>
            
            <Button 
              variant={isActive('/games') ? 'default' : 'ghost'} 
              size="sm" 
              asChild
              className="flex-1"
            >
              <Link to="/games" className="flex flex-col items-center gap-1">
                <Gamepad2 className="w-4 h-4" />
                <span className="text-xs">Games</span>
              </Link>
            </Button>

            {/* ✅ Safety Court for mobile */}
            <Button 
              variant={isActive('/safety-court') ? 'default' : 'ghost'} 
              size="sm" 
              asChild
              className="flex-1"
            >
              <Link to="/safety-court" className="flex flex-col items-center gap-1">
                <ShieldCheck className="w-4 h-4" />
                <span className="text-xs">Safety</span>
              </Link>
            </Button>
          </div>
        </div>
      </div>
    </nav>
  );
};
