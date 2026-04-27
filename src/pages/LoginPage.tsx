import { Navigate } from 'react-router-dom';
import { useAuth } from '@/hooks/useAuth';
import { LoginForm } from '@/components/auth/LoginForm';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Package, Warehouse, Boxes, BarChart3 } from 'lucide-react';

export function LoginPage() {
  const { isAuthenticated, isLoading } = useAuth();

  if (isLoading) return null;
  if (isAuthenticated) return <Navigate to="/dashboard" replace />;

  return (
    <div className="min-h-screen flex">
      {/* Left Panel - Branding */}
      <div className="hidden lg:flex lg:w-[60%] relative overflow-hidden"
        style={{
          background: 'linear-gradient(135deg, #5D4037 0%, #3E2723 50%, #1B0E06 100%)',
        }}
      >
        {/* Decorative elements */}
        <div className="absolute inset-0 opacity-10">
          <div className="absolute top-20 left-20 transform rotate-12">
            <Package className="h-24 w-24 text-white" strokeWidth={1} />
          </div>
          <div className="absolute top-40 right-32 transform -rotate-6">
            <Warehouse className="h-32 w-32 text-white" strokeWidth={1} />
          </div>
          <div className="absolute bottom-32 left-40 transform rotate-3">
            <Boxes className="h-28 w-28 text-white" strokeWidth={1} />
          </div>
          <div className="absolute bottom-48 right-20 transform -rotate-12">
            <BarChart3 className="h-20 w-20 text-white" strokeWidth={1} />
          </div>
          <div className="absolute top-1/2 left-1/4 transform -rotate-45">
            <Package className="h-16 w-16 text-white" strokeWidth={1} />
          </div>
          <div className="absolute top-72 left-2/3 transform rotate-45">
            <Boxes className="h-20 w-20 text-white" strokeWidth={1} />
          </div>

          {/* Grid pattern */}
          <svg className="absolute inset-0 w-full h-full" xmlns="http://www.w3.org/2000/svg">
            <defs>
              <pattern id="grid" width="60" height="60" patternUnits="userSpaceOnUse">
                <path d="M 60 0 L 0 0 0 60" fill="none" stroke="white" strokeWidth="0.5" opacity="0.3" />
              </pattern>
            </defs>
            <rect width="100%" height="100%" fill="url(#grid)" />
          </svg>
        </div>

        {/* Content */}
        <div className="relative z-10 flex flex-col justify-center px-16 xl:px-24">
          <div className="flex items-center gap-3 mb-8">
            <div className="bg-amber-500 rounded-xl p-3">
              <Package className="h-8 w-8 text-white" />
            </div>
            <h1 className="text-4xl xl:text-5xl font-bold text-white tracking-tight">
              ChocoJava
            </h1>
          </div>
          <p className="text-2xl xl:text-3xl text-amber-200 font-light mb-6">
            Inventory Management,<br />Simplified.
          </p>
          <p className="text-lg text-white/60 max-w-md leading-relaxed">
            Streamline your warehouse operations with real-time inventory tracking, smart analytics, and seamless team collaboration.
          </p>

          {/* Feature highlights */}
          <div className="mt-12 space-y-4">
            {[
              { icon: Boxes, text: 'Real-time inventory tracking' },
              { icon: BarChart3, text: 'Smart analytics & reporting' },
              { icon: Warehouse, text: 'Multi-warehouse management' },
            ].map(({ icon: Icon, text }) => (
              <div key={text} className="flex items-center gap-3 text-white/70">
                <div className="bg-white/10 rounded-lg p-2">
                  <Icon className="h-5 w-5 text-amber-400" />
                </div>
                <span className="text-sm">{text}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Right Panel - Login Form */}
      <div className="w-full lg:w-[40%] flex items-center justify-center px-4 py-6 sm:p-8 bg-cream min-h-screen lg:min-h-0">
        <div className="w-full max-w-md">
          {/* Mobile brand */}
          <div className="lg:hidden flex items-center justify-center gap-3 mb-6 sm:mb-8">
            <div className="bg-primary rounded-xl p-2.5">
              <Package className="h-6 w-6 text-white" />
            </div>
            <h1 className="text-xl sm:text-2xl font-bold text-primary">ChocoJava</h1>
          </div>

          <Card className="border-0 shadow-lg">
            <CardHeader className="text-center pb-2 px-4 sm:px-6">
              <CardTitle className="text-xl sm:text-2xl">Welcome Back</CardTitle>
              <CardDescription className="text-sm sm:text-base">
                Sign in to your account to continue
              </CardDescription>
            </CardHeader>
            <CardContent className="px-4 sm:px-6">
              <LoginForm />
            </CardContent>
          </Card>

          <p className="text-center text-xs text-gray-400 mt-4 sm:mt-6">
            Secured with Keycloak Authentication
          </p>
        </div>
      </div>
    </div>
  );
}
