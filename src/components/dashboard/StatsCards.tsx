import { Card, CardContent } from '@/components/ui/card';
import { Package, Layers, TrendingUp } from 'lucide-react';

interface StatsCardsProps {
  totalItems: number;
  totalQuantity: number;
  userName: string;
}

export function StatsCards({ totalItems, totalQuantity, userName }: StatsCardsProps) {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 sm:gap-4">
      <Card>
        <CardContent className="p-4 sm:p-6">
          <div className="flex items-center justify-between">
            <div className="min-w-0">
              <p className="text-xs sm:text-sm font-medium text-gray-500">Total Items</p>
              <p className="text-2xl sm:text-3xl font-bold text-gray-900 mt-1">{totalItems}</p>
            </div>
            <div className="bg-blue-50 rounded-xl p-2.5 sm:p-3 shrink-0">
              <Package className="h-5 w-5 sm:h-6 sm:w-6 text-blue-600" />
            </div>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardContent className="p-4 sm:p-6">
          <div className="flex items-center justify-between">
            <div className="min-w-0">
              <p className="text-xs sm:text-sm font-medium text-gray-500">Total Quantity</p>
              <p className="text-2xl sm:text-3xl font-bold text-gray-900 mt-1">{totalQuantity}</p>
            </div>
            <div className="bg-green-50 rounded-xl p-2.5 sm:p-3 shrink-0">
              <Layers className="h-5 w-5 sm:h-6 sm:w-6 text-green-600" />
            </div>
          </div>
        </CardContent>
      </Card>

      <Card className="sm:col-span-2 lg:col-span-1">
        <CardContent className="p-4 sm:p-6">
          <div className="flex items-center justify-between">
            <div className="min-w-0 mr-3">
              <p className="text-xs sm:text-sm font-medium text-gray-500">Welcome back</p>
              <p className="text-lg sm:text-xl font-bold text-gray-900 mt-1 truncate">{userName}</p>
            </div>
            <div className="bg-amber-50 rounded-xl p-2.5 sm:p-3 shrink-0">
              <TrendingUp className="h-5 w-5 sm:h-6 sm:w-6 text-amber-600" />
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
