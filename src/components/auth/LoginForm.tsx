import React, { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { useAuth } from '@/contexts/AuthContext';
import { UserRole } from '@/types/auth';
import { useToast } from '@/hooks/use-toast';
import { Shield, Users,Eye, EyeOff } from 'lucide-react';


export const LoginForm = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const { login } = useAuth();
  const { toast } = useToast();

  const handleLogin = async (role: UserRole) => {
    setIsLoading(true);
    try {
      const success = await login(email, password, role);
      if (success) {
        toast({
          title: "Login successful",
          description: `Welcome back, ${role}!`,
        });
      } else {
        toast({
          title: "Login failed",
          description: "Invalid credentials or role mismatch",
          variant: "destructive",
        });
      }
    } catch (error) {
      toast({
        title: "Error",
        description: "An error occurred during login",
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  };

  const setDemoCredentials = (role: UserRole) => {
    if (role === 'admin') {
      setEmail('admin@pos.com');
      setPassword('admin123');
    } else {
      setEmail('staff@pos.com');
      setPassword('staff123');
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-background to-muted p-4">
      <Card className="w-full max-w-md">
        {/* <CardHeader className="text-center">
          <CardTitle className="text-2xl font-bold">WON - POS System Login</CardTitle>
          <CardDescription>Choose your login type to continue</CardDescription>
        </CardHeader> */}

        <CardHeader className="text-center space-y-4">
  {/* Logo */}
  <div className="flex justify-center">
    <img 
      src="/logo.svg"   // 👈 put your logo in /public/logo.png
      alt="WON Logo"
      className="h-16 w-auto drop-shadow-md"
    />
  </div>

  <CardTitle className="text-2xl font-bold">POS System Login</CardTitle>
  <CardDescription>Choose your login type to continue</CardDescription>
</CardHeader>

        <CardContent>
          <Tabs defaultValue="staff" className="w-full">
            <TabsList className="grid w-full grid-cols-2">
              <TabsTrigger value="staff" className="flex items-center gap-2">
                <Users className="w-4 h-4" />
                Staff
              </TabsTrigger>
              <TabsTrigger value="admin" className="flex items-center gap-2">
                <Shield className="w-4 h-4" />
                Admin
              </TabsTrigger>
            </TabsList>
            
            <TabsContent value="staff" className="space-y-4 mt-6">
              <div className="space-y-2">
                <Label htmlFor="staff-email">Email</Label>
                <Input
                  id="staff-email"
                  type="email"
                  placeholder="email id"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                />
              </div>
             

               <div className="space-y-2">
                <Label htmlFor="staff-password">Password</Label>
                <div className="relative">
                  <Input
                    id="staff-password"
                    type={showPassword ? "text" : "password"}
                    placeholder="Enter password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="pr-10" // add padding for the icon
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute inset-y-0 right-0 flex items-center pr-3 text-gray-500"
                  >
                    {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                  </button>
                </div>
              </div>
              <div className="space-y-2">
                <Button 
                  className="w-full" 
                  onClick={() => handleLogin('staff')}
                  disabled={isLoading || !email || !password}
                >
                  Login as Staff
                </Button>
                {/* <Button 
                  variant="outline" 
                  className="w-full" 
                  onClick={() => setDemoCredentials('staff')}
                >
                  Use Demo Credentials ff
                </Button> */}
              </div>
            </TabsContent>
            
            <TabsContent value="admin" className="space-y-4 mt-6">
              <div className="space-y-2">
                <Label htmlFor="admin-email">Email</Label>
                <Input
                  id="admin-email"
                  type="email"
                  placeholder="email id"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                />
              </div>
              {/* <div className="space-y-2">
                <Label htmlFor="admin-password">Password</Label>
                <Input
                  id="admin-password"
                  type="password"
                  placeholder="Enter password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                />
              </div> */}

               <div className="space-y-2">
                  <Label htmlFor="staff-password">Password</Label>
                  <div className="relative">
                    <Input
                      id="admin-password"
                      type={showPassword ? "text" : "password"}
                      placeholder="Enter password"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      className="pr-10" // add padding for the icon
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      className="absolute inset-y-0 right-0 flex items-center pr-3 text-gray-500"
                    >
                      {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                    </button>
                  </div>
                </div>
              <div className="space-y-2">
                <Button 
                  className="w-full" 
                  onClick={() => handleLogin('admin')}
                  disabled={isLoading || !email || !password}
                >
                  Login as Admin
                </Button>
                {/* <Button 
                  variant="outline" 
                  className="w-full" 
                  onClick={() => setDemoCredentials('admin')}
                >
                  Use Demo Credentials
                </Button> */}
              </div>
            </TabsContent>
          </Tabs>
          
          {/* <div className="mt-6 text-center text-sm text-muted-foreground">
            <p>Demo Credentials:</p>
            <p>Staff: staff@pos.com / staff123</p>
            <p>Admin: admin@pos.com / admin123</p>
          </div> */}
        </CardContent>
      </Card>
    </div>
  );
};