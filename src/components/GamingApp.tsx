import { useState } from 'react';
import { LoginPage } from './LoginPage';
import { AdminPanel } from './AdminPanel';
import { StoreFront } from './StoreFront';
import { Button } from '@/components/ui/button';
import { Settings, Store, LogOut, Gamepad2 } from 'lucide-react';

type AppView = 'login' | 'store' | 'admin';

export function GamingApp() {
  const [currentView, setCurrentView] = useState<AppView>('login');
  const [isLoggedIn, setIsLoggedIn] = useState(false);

  const handleLogin = () => {
    setIsLoggedIn(true);
    setCurrentView('store');
  };

  const handleLogout = () => {
    setIsLoggedIn(false);
    setCurrentView('login');
  };

  if (!isLoggedIn) {
    return <LoginPage onLogin={handleLogin} />;
  }

  return (
    <div className="min-h-screen bg-background">
      {/* Navigation Header */}
      <div className="border-b border-border/50 bg-card/50 backdrop-blur-sm sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-6 py-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-6">
              <div className="flex items-center gap-3">
                <div className="p-2 bg-gradient-to-r from-primary to-primary-glow rounded-lg">
                  <Gamepad2 className="w-6 h-6 text-primary-foreground" />
                </div>
                <div>
                  <h1 className="text-lg font-bold glow-text">Gaming Platform</h1>
                  <p className="text-xs text-muted-foreground">Welcome back, Gamer!</p>
                </div>
              </div>
              
              <div className="flex items-center gap-2">
                <Button
                  variant={currentView === 'store' ? 'gaming' : 'ghost'}
                  size="sm"
                  onClick={() => setCurrentView('store')}
                  className="gap-2"
                >
                  <Store className="w-4 h-4" />
                  Store
                </Button>
                <Button
                  variant={currentView === 'admin' ? 'gaming' : 'ghost'}
                  size="sm"
                  onClick={() => setCurrentView('admin')}
                  className="gap-2"
                >
                  <Settings className="w-4 h-4" />
                  Admin
                </Button>
              </div>
            </div>

            <Button variant="outline" size="sm" onClick={handleLogout} className="gap-2">
              <LogOut className="w-4 h-4" />
              Logout
            </Button>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="pt-0">
        {currentView === 'store' && <StoreFront />}
        {currentView === 'admin' && <AdminPanel />}
      </div>
    </div>
  );
}