import { Link } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Package } from 'lucide-react';

export function NotFoundPage() {
  return (
    <div className="min-h-screen flex items-center justify-center bg-cream px-4">
      <div className="text-center">
        <div className="flex justify-center mb-4 sm:mb-6">
          <div className="bg-primary/10 rounded-full p-4 sm:p-6">
            <Package className="h-8 w-8 sm:h-12 sm:w-12 text-primary" />
          </div>
        </div>
        <h1 className="text-5xl sm:text-6xl font-bold text-gray-900 mb-2">404</h1>
        <p className="text-lg sm:text-xl text-gray-500 mb-6 sm:mb-8">Page not found</p>
        <Button asChild>
          <Link to="/dashboard">Back to Dashboard</Link>
        </Button>
      </div>
    </div>
  );
}
