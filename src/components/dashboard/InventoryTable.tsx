import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { ChevronLeft, ChevronRight, Package } from 'lucide-react';
import type { InventoryResponse } from '@/types/inventory.types';

interface InventoryTableProps {
  items: InventoryResponse[];
  currentPage: number;
  totalPages: number;
  totalElements: number;
  isLoading: boolean;
  onPageChange: (page: number) => void;
  onAddClick: () => void;
}

export function InventoryTable({
  items,
  currentPage,
  totalPages,
  totalElements,
  isLoading,
  onPageChange,
  onAddClick,
}: InventoryTableProps) {
  return (
    <Card>
      <CardHeader className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 px-4 sm:px-6">
        <div>
          <CardTitle className="text-lg sm:text-xl">Inventory Items</CardTitle>
          <p className="text-sm text-gray-500 mt-1">{totalElements} total items</p>
        </div>
        <Button onClick={onAddClick} size="sm" className="w-full sm:w-auto">
          <Package className="h-4 w-4 mr-1" />
          Add Item
        </Button>
      </CardHeader>
      <CardContent className="px-4 sm:px-6">
        {/* Desktop table view */}
        <div className="hidden sm:block overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b border-gray-200">
                <th className="text-left py-3 px-4 text-sm font-medium text-gray-500">ID</th>
                <th className="text-left py-3 px-4 text-sm font-medium text-gray-500">Name</th>
                <th className="text-left py-3 px-4 text-sm font-medium text-gray-500">Quantity</th>
                <th className="text-left py-3 px-4 text-sm font-medium text-gray-500">User</th>
              </tr>
            </thead>
            <tbody>
              {isLoading ? (
                <tr>
                  <td colSpan={4} className="text-center py-12 text-gray-400">
                    Loading...
                  </td>
                </tr>
              ) : items.length === 0 ? (
                <tr>
                  <td colSpan={4} className="text-center py-12">
                    <div className="flex flex-col items-center gap-2">
                      <Package className="h-10 w-10 text-gray-300" />
                      <p className="text-gray-400">No inventory items found</p>
                      <Button variant="outline" size="sm" onClick={onAddClick}>
                        Add your first item
                      </Button>
                    </div>
                  </td>
                </tr>
              ) : (
                items.map((item) => (
                  <tr key={item.id} className="border-b border-gray-100 hover:bg-gray-50 transition-colors">
                    <td className="py-3 px-4 text-sm text-gray-600">#{item.id}</td>
                    <td className="py-3 px-4 text-sm font-medium text-gray-900">{item.product?.name || 'N/A'}</td>
                    <td className="py-3 px-4">
                      <span className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium ${
                        item.quantity > 50
                          ? 'bg-green-50 text-green-700'
                          : item.quantity > 10
                          ? 'bg-amber-50 text-amber-700'
                          : 'bg-red-50 text-red-700'
                      }`}>
                        {item.quantity}
                      </span>
                    </td>
                    <td className="py-3 px-4 text-sm text-gray-600">
                      {item.user?.userName || 'N/A'}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {/* Mobile card view */}
        <div className="sm:hidden space-y-3">
          {isLoading ? (
            <div className="text-center py-12 text-gray-400">Loading...</div>
          ) : items.length === 0 ? (
            <div className="text-center py-12">
              <div className="flex flex-col items-center gap-2">
                <Package className="h-10 w-10 text-gray-300" />
                <p className="text-gray-400">No inventory items found</p>
                <Button variant="outline" size="sm" onClick={onAddClick}>
                  Add your first item
                </Button>
              </div>
            </div>
          ) : (
            items.map((item) => (
              <div key={item.id} className="border border-gray-100 rounded-lg p-4 hover:bg-gray-50 transition-colors">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-sm font-medium text-gray-900">{item.product?.name || 'N/A'}</span>
                  <span className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium ${
                    item.quantity > 50
                      ? 'bg-green-50 text-green-700'
                      : item.quantity > 10
                      ? 'bg-amber-50 text-amber-700'
                      : 'bg-red-50 text-red-700'
                  }`}>
                    {item.quantity}
                  </span>
                </div>
                <div className="flex items-center justify-between text-xs text-gray-500">
                  <span>ID: #{item.id}</span>
                  <span>{item.user?.userName || 'N/A'}</span>
                </div>
              </div>
            ))
          )}
        </div>

        {/* Pagination */}
        {totalPages > 1 && (
          <div className="flex flex-col sm:flex-row items-center justify-between gap-3 mt-4 pt-4 border-t border-gray-100">
            <p className="text-sm text-gray-500">
              Page {currentPage + 1} of {totalPages}
            </p>
            <div className="flex gap-2 w-full sm:w-auto">
              <Button
                variant="outline"
                size="sm"
                onClick={() => onPageChange(currentPage - 1)}
                disabled={currentPage === 0}
                className="flex-1 sm:flex-initial"
              >
                <ChevronLeft className="h-4 w-4" />
                <span className="hidden xs:inline">Previous</span>
              </Button>
              <Button
                variant="outline"
                size="sm"
                onClick={() => onPageChange(currentPage + 1)}
                disabled={currentPage >= totalPages - 1}
                className="flex-1 sm:flex-initial"
              >
                <span className="hidden xs:inline">Next</span>
                <ChevronRight className="h-4 w-4" />
              </Button>
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
