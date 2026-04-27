import { Navigate } from 'react-router-dom';
import { useAuth } from '@/hooks/useAuth';
import { RegisterForm } from '@/components/auth/RegisterForm';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Package, Warehouse, Boxes, BarChart3 } from 'lucide-react';

export function RegisterPage() {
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

          <svg className="absolute inset-0 w-full h-full" xmlns="http://www.w3.org/2000/svg">
            <defs>
              <pattern id="grid-reg" width="60" height="60" patternUnits="userSpaceOnUse">
                <path d="M 60 0 L 0 0 0 60" fill="none" stroke="white" strokeWidth="0.5" opacity="0.3" />
              </pattern>
            </defs>
            <rect width="100%" height="100%" fill="url(#grid-reg)" />
          </svg>
        </div>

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
            Get Started Today.
          </p>
          <p className="text-lg text-white/60 max-w-md leading-relaxed">
            Join ChocoJava and take control of your inventory management with powerful tools and insights.
          </p>
        </div>
      </div>

      {/* Right Panel - Register Form */}
      <div className="w-full lg:w-[40%] flex items-center justify-center px-4 py-6 sm:p-8 bg-cream min-h-screen lg:min-h-0 overflow-y-auto">
        <div className="w-full max-w-md">
          <div className="lg:hidden flex items-center justify-center gap-3 mb-6 sm:mb-8">
            <div className="bg-primary rounded-xl p-2.5">
              <Package className="h-6 w-6 text-white" />
            </div>
            <h1 className="text-xl sm:text-2xl font-bold text-primary">ChocoJava</h1>
          </div>

          <Card className="border-0 shadow-lg">
            <CardHeader className="text-center pb-2 px-4 sm:px-6">
              <CardTitle className="text-xl sm:text-2xl">Create Account</CardTitle>
              <CardDescription className="text-sm sm:text-base">
                Sign up to start managing your inventory
              </CardDescription>
            </CardHeader>
            <CardContent className="px-4 sm:px-6">
              <RegisterForm />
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
