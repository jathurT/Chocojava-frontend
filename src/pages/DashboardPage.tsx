import { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '@/hooks/useAuth';
import { Card } from '@/components/ui/card';
import { getInventoryItems, getStock } from '@/api/inventory.api';
import { getProducts } from '@/api/product.api';
import {
  ShoppingBag, Building2, Tag, Package, Warehouse, ArrowUpDown, ChevronRight,
  AlertTriangle, AlertCircle, Layers, ArrowDownToLine, ArrowUpFromLine, RefreshCw, RotateCcw, Loader2,
} from 'lucide-react';
import type { StockResponse, StockType } from '@/types/inventory.types';

const modules = [
  { to: '/products', label: 'Products', description: 'Manage your product catalog', icon: ShoppingBag, color: 'bg-blue-50 text-blue-600', border: 'border-blue-100' },
  { to: '/brands', label: 'Brands', description: 'Manage product brands', icon: Building2, color: 'bg-purple-50 text-purple-600', border: 'border-purple-100' },
  { to: '/categories', label: 'Categories', description: 'Organize into categories', icon: Tag, color: 'bg-pink-50 text-pink-600', border: 'border-pink-100' },
  { to: '/inventory', label: 'Inventory', description: 'Track stock levels', icon: Package, color: 'bg-green-50 text-green-600', border: 'border-green-100' },
  { to: '/warehouses', label: 'Warehouses', description: 'Manage storage locations', icon: Warehouse, color: 'bg-orange-50 text-orange-600', border: 'border-orange-100' },
  { to: '/stock', label: 'Stock Movements', description: 'Record in/out/adjustments', icon: ArrowUpDown, color: 'bg-teal-50 text-teal-600', border: 'border-teal-100' },
];

const stockTypeIcon: Record<StockType, React.ReactNode> = {
  INBOUND: <ArrowDownToLine className="h-3.5 w-3.5 text-green-500" />,
  OUTBOUND: <ArrowUpFromLine className="h-3.5 w-3.5 text-red-500" />,
  ADJUSTMENT: <RefreshCw className="h-3.5 w-3.5 text-blue-500" />,
  RETURN: <RotateCcw className="h-3.5 w-3.5 text-orange-500" />,
  DAMAGED: <AlertTriangle className="h-3.5 w-3.5 text-yellow-500" />,
};

interface WidgetTileProps {
  label: string;
  value: number;
  icon: React.ReactNode;
  tone: string;
  onClick?: () => void;
}

function WidgetTile({ label, value, icon, tone, onClick }: WidgetTileProps) {
  return (
    <Card className={`p-4 ${onClick ? 'cursor-pointer hover:shadow-md transition-shadow' : ''}`} onClick={onClick}>
      <div className="flex items-center justify-between">
        <div className="min-w-0">
          <p className="text-xs font-medium text-gray-500">{label}</p>
          <p className="text-2xl sm:text-3xl font-bold text-gray-900 mt-1">{value}</p>
        </div>
        <div className={`rounded-xl p-2.5 shrink-0 ${tone}`}>{icon}</div>
      </div>
    </Card>
  );
}

export function DashboardPage() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [stats, setStats] = useState({ totalProducts: 0, totalInventory: 0, lowStock: 0, outOfStock: 0 });
  const [recentMovements, setRecentMovements] = useState<StockResponse[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  const fetchStats = useCallback(async () => {
    setIsLoading(true);
    try {
      const [products, inventory, low, out, recent] = await Promise.all([
        getProducts(0, 1).catch(() => null),
        getInventoryItems(0, 1).catch(() => null),
        getInventoryItems(0, 1, 'LOW_STOCK').catch(() => null),
        getInventoryItems(0, 1, 'OUT_OF_STOCK').catch(() => null),
        getStock(undefined, 0, 5).catch(() => null),
      ]);
      setStats({
        totalProducts: products?.data.totalElements ?? 0,
        totalInventory: inventory?.data.totalElements ?? 0,
        lowStock: low?.data.totalElements ?? 0,
        outOfStock: out?.data.totalElements ?? 0,
      });
      setRecentMovements(recent?.data.content ?? []);
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => { fetchStats(); }, [fetchStats]);

  const displayName = user?.firstName
    ? `${user.firstName} ${user.lastName || ''}`.trim()
    : user?.username || 'User';

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-xl sm:text-2xl font-bold text-gray-900">Welcome back, {displayName}</h1>
        <p className="text-sm sm:text-base text-gray-500 mt-1">Here's an overview of your inventory management system.</p>
      </div>

      {/* Live tiles */}
      {isLoading ? (
        <div className="flex justify-center py-8"><Loader2 className="h-6 w-6 animate-spin text-gray-400" /></div>
      ) : (
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
          <WidgetTile
            label="Total Products"
            value={stats.totalProducts}
            icon={<ShoppingBag className="h-5 w-5 text-blue-600" />}
            tone="bg-blue-50"
            onClick={() => navigate('/products')}
          />
          <WidgetTile
            label="Inventory Items"
            value={stats.totalInventory}
            icon={<Layers className="h-5 w-5 text-green-600" />}
            tone="bg-green-50"
            onClick={() => navigate('/inventory')}
          />
          <WidgetTile
            label="Low Stock"
            value={stats.lowStock}
            icon={<AlertTriangle className="h-5 w-5 text-yellow-600" />}
            tone="bg-yellow-50"
            onClick={() => navigate('/inventory')}
          />
          <WidgetTile
            label="Out of Stock"
            value={stats.outOfStock}
            icon={<AlertCircle className="h-5 w-5 text-red-600" />}
            tone="bg-red-50"
            onClick={() => navigate('/inventory')}
          />
        </div>
      )}

      {/* Recent stock movements */}
      <div>
        <div className="flex items-center justify-between mb-3">
          <h2 className="text-lg font-semibold text-gray-800">Recent Stock Movements</h2>
          <button onClick={() => navigate('/stock')} className="text-sm text-primary hover:underline">View all</button>
        </div>
        <Card className="divide-y divide-gray-100">
          {recentMovements.length === 0 ? (
            <p className="p-4 text-sm text-gray-500">No movements yet.</p>
          ) : (
            recentMovements.map(m => (
              <div key={m.id} className="p-3 flex items-center justify-between gap-3">
                <div className="flex items-center gap-2 min-w-0">
                  {stockTypeIcon[m.stockType]}
                  <span className="text-sm font-medium text-gray-900 shrink-0">{m.stockType}</span>
                  <span className="text-xs text-gray-500 truncate">Inventory #{m.inventoryId}</span>
                </div>
                <div className="flex items-center gap-3 shrink-0">
                  <span className={`text-sm font-semibold ${m.stockType === 'OUTBOUND' || m.stockType === 'DAMAGED' ? 'text-red-600' : 'text-green-600'}`}>
                    {m.stockType === 'OUTBOUND' || m.stockType === 'DAMAGED' ? '-' : '+'}{m.quantity}
                  </span>
                  <span className="text-xs text-gray-400 hidden sm:inline">{new Date(m.createdAt).toLocaleString()}</span>
                </div>
              </div>
            ))
          )}
        </Card>
      </div>

      {/* Quick access */}
      <div>
        <h2 className="text-lg font-semibold text-gray-800 mb-3">Quick Access</h2>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {modules.map(({ to, label, description, icon: Icon, color, border }) => (
            <Card
              key={to}
              className={`p-4 cursor-pointer hover:shadow-md transition-shadow border ${border} group`}
              onClick={() => navigate(to)}
            >
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-start gap-3">
                  <div className={`p-2 rounded-lg ${color} shrink-0`}>
                    <Icon className="h-5 w-5" />
                  </div>
                  <div>
                    <p className="font-semibold text-gray-900">{label}</p>
                    <p className="text-sm text-gray-500 mt-0.5">{description}</p>
                  </div>
                </div>
                <ChevronRight className="h-5 w-5 text-gray-300 group-hover:text-gray-500 shrink-0 mt-0.5 transition-colors" />
              </div>
            </Card>
          ))}
        </div>
      </div>
    </div>
  );
}
