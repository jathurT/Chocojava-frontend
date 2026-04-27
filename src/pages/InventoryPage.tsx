import { useState, useEffect, useCallback, type FormEvent } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from '@/components/ui/dialog';
import { Card } from '@/components/ui/card';
import { Plus, Pencil, Trash2, Loader2, AlertCircle, Package, ChevronLeft, ChevronRight } from 'lucide-react';
import { getInventoryItems, createInventoryItem, updateInventoryItem, deleteInventoryItem } from '@/api/inventory.api';
import { getWarehouses } from '@/api/inventory.api';
import { ProductPicker } from '@/components/ProductPicker';
import type { InventoryRequest, InventoryResponse, InventoryStatus, WarehouseResponse } from '@/types/inventory.types';
import axios from 'axios';

const statusBadge: Record<InventoryStatus, string> = {
  IN_STOCK: 'bg-green-100 text-green-700',
  LOW_STOCK: 'bg-yellow-100 text-yellow-700',
  OUT_OF_STOCK: 'bg-red-100 text-red-600',
  DISCONTINUED: 'bg-gray-100 text-gray-500',
};

const emptyForm = (): InventoryRequest => ({ productId: 0, quantity: 0 });

export function InventoryPage() {
  const [items, setItems] = useState<InventoryResponse[]>([]);
  const [warehouses, setWarehouses] = useState<WarehouseResponse[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [currentPage, setCurrentPage] = useState(0);
  const [totalPages, setTotalPages] = useState(0);
  const [totalElements, setTotalElements] = useState(0);
  const [showDialog, setShowDialog] = useState(false);
  const [editing, setEditing] = useState<InventoryResponse | null>(null);
  const [form, setForm] = useState<InventoryRequest>(emptyForm());
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [deleteId, setDeleteId] = useState<number | null>(null);

  const fetch = useCallback(async (page = 0) => {
    setIsLoading(true);
    try {
      const res = await getInventoryItems(page, 10);
      setItems(res.data.content);
      setCurrentPage(res.data.number);
      setTotalPages(res.data.totalPages);
      setTotalElements(res.data.totalElements);
    } catch {
      setItems([]);
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => { fetch(); }, [fetch]);
  useEffect(() => {
    getWarehouses().then(r => setWarehouses(r.data)).catch(() => {});
  }, []);

  const openCreate = () => { setEditing(null); setForm(emptyForm()); setError(''); setShowDialog(true); };
  const openEdit = (item: InventoryResponse) => {
    setEditing(item);
    setForm({ productId: item.productId, warehouseId: item.warehouseId, quantity: item.quantity, reorderPoint: item.reorderPoint, reorderQuantity: item.reorderQuantity, userId: item.user?.id });
    setError('');
    setShowDialog(true);
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError('');
    setIsSubmitting(true);
    try {
      if (editing) { await updateInventoryItem(editing.id, form); }
      else { await createInventoryItem(form); }
      setShowDialog(false);
      fetch(currentPage);
    } catch (err) {
      setError(axios.isAxiosError(err) ? err.response?.data?.message ?? 'Failed to save inventory item' : 'Unexpected error');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDelete = async (id: number) => {
    try { await deleteInventoryItem(id); fetch(currentPage); } finally { setDeleteId(null); }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between gap-4 flex-wrap">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Inventory</h1>
          <p className="text-sm text-gray-500 mt-1">{totalElements} inventory records</p>
        </div>
        <Button onClick={openCreate} className="flex items-center gap-2"><Plus className="h-4 w-4" />Add Item</Button>
      </div>

      {isLoading ? (
        <div className="flex justify-center py-16"><Loader2 className="h-8 w-8 animate-spin text-gray-400" /></div>
      ) : items.length === 0 ? (
        <Card className="flex flex-col items-center justify-center py-16 text-center">
          <Package className="h-12 w-12 text-gray-300 mb-4" />
          <p className="text-gray-500">No inventory items yet.</p>
          <Button onClick={openCreate} className="mt-4" variant="outline"><Plus className="h-4 w-4 mr-2" />Add Item</Button>
        </Card>
      ) : (
        <>
          <div className="overflow-hidden rounded-lg border border-gray-200 bg-white">
            <table className="w-full text-sm">
              <thead className="bg-gray-50 text-gray-600">
                <tr>
                  <th className="text-left px-4 py-3 font-medium">Product</th>
                  <th className="text-left px-4 py-3 font-medium hidden sm:table-cell">Warehouse</th>
                  <th className="text-left px-4 py-3 font-medium">Qty</th>
                  <th className="text-left px-4 py-3 font-medium hidden md:table-cell">Reorder At</th>
                  <th className="text-left px-4 py-3 font-medium">Status</th>
                  <th className="px-4 py-3 font-medium text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {items.map(item => (
                  <tr key={item.id} className="hover:bg-gray-50">
                    <td className="px-4 py-3">
                      <p className="font-medium text-gray-900">{item.product?.name ?? `Product #${item.productId}`}</p>
                      {item.product?.sku && <p className="text-xs text-gray-400">SKU: {item.product.sku}</p>}
                    </td>
                    <td className="px-4 py-3 text-gray-500 hidden sm:table-cell">
                      {item.warehouseId ? (warehouses.find(w => w.id === item.warehouseId)?.name ?? `#${item.warehouseId}`) : '—'}
                    </td>
                    <td className="px-4 py-3 font-medium">{item.quantity}</td>
                    <td className="px-4 py-3 text-gray-500 hidden md:table-cell">{item.reorderPoint ?? '—'}</td>
                    <td className="px-4 py-3">
                      <span className={`px-2 py-1 rounded-full text-xs font-medium ${statusBadge[item.inventoryStatus]}`}>
                        {item.inventoryStatus.replace('_', ' ')}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex justify-end gap-1">
                        <Button size="sm" variant="ghost" onClick={() => openEdit(item)}><Pencil className="h-3.5 w-3.5" /></Button>
                        <Button size="sm" variant="ghost" className="text-red-500 hover:text-red-600 hover:bg-red-50" onClick={() => setDeleteId(item.id)}><Trash2 className="h-3.5 w-3.5" /></Button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          {totalPages > 1 && (
            <div className="flex items-center justify-between">
              <p className="text-sm text-gray-500">Page {currentPage + 1} of {totalPages}</p>
              <div className="flex gap-2">
                <Button variant="outline" size="sm" disabled={currentPage === 0} onClick={() => fetch(currentPage - 1)}><ChevronLeft className="h-4 w-4" /></Button>
                <Button variant="outline" size="sm" disabled={currentPage >= totalPages - 1} onClick={() => fetch(currentPage + 1)}><ChevronRight className="h-4 w-4" /></Button>
              </div>
            </div>
          )}
        </>
      )}

      <Dialog open={showDialog} onOpenChange={setShowDialog}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{editing ? 'Edit Inventory Item' : 'Add Inventory Item'}</DialogTitle>
            <DialogDescription>{editing ? 'Update inventory record.' : 'Create a new inventory record.'}</DialogDescription>
          </DialogHeader>
          <form onSubmit={handleSubmit} className="space-y-4 mt-2">
            {error && <div className="flex items-center gap-2 rounded-lg bg-red-50 border border-red-200 p-3 text-sm text-red-700"><AlertCircle className="h-4 w-4 shrink-0" />{error}</div>}
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-2 col-span-2">
                <Label>Product *</Label>
                <ProductPicker value={form.productId || null} onChange={pid => setForm(f => ({ ...f, productId: pid ?? 0 }))} />
              </div>
              <div className="space-y-2">
                <Label htmlFor="inv-qty">Quantity *</Label>
                <Input id="inv-qty" type="number" min="0" required value={form.quantity} onChange={e => setForm(f => ({ ...f, quantity: parseInt(e.target.value) }))} />
              </div>
              <div className="space-y-2">
                <Label htmlFor="inv-warehouse">Warehouse</Label>
                <select id="inv-warehouse" className="w-full rounded-md border border-gray-300 bg-white px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary"
                  value={form.warehouseId ?? ''} onChange={e => setForm(f => ({ ...f, warehouseId: e.target.value ? parseInt(e.target.value) : undefined }))}>
                  <option value="">No warehouse</option>
                  {warehouses.map(w => <option key={w.id} value={w.id}>{w.name} ({w.code})</option>)}
                </select>
              </div>
              <div className="space-y-2">
                <Label htmlFor="inv-reorder">Reorder Point</Label>
                <Input id="inv-reorder" type="number" min="0" value={form.reorderPoint ?? ''} onChange={e => setForm(f => ({ ...f, reorderPoint: e.target.value ? parseInt(e.target.value) : undefined }))} placeholder="e.g. 10" />
              </div>
              <div className="space-y-2">
                <Label htmlFor="inv-reorderqty">Reorder Quantity</Label>
                <Input id="inv-reorderqty" type="number" min="0" value={form.reorderQuantity ?? ''} onChange={e => setForm(f => ({ ...f, reorderQuantity: e.target.value ? parseInt(e.target.value) : undefined }))} placeholder="e.g. 50" />
              </div>
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <Button type="button" variant="outline" onClick={() => setShowDialog(false)} disabled={isSubmitting}>Cancel</Button>
              <Button type="submit" disabled={isSubmitting}>
                {isSubmitting ? <><Loader2 className="h-4 w-4 animate-spin mr-1" />Saving...</> : (editing ? 'Update' : 'Create')}
              </Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>

      <Dialog open={deleteId !== null} onOpenChange={() => setDeleteId(null)}>
        <DialogContent>
          <DialogHeader><DialogTitle>Delete Inventory Item</DialogTitle><DialogDescription>Are you sure? This cannot be undone.</DialogDescription></DialogHeader>
          <div className="flex justify-end gap-2 mt-4">
            <Button variant="outline" onClick={() => setDeleteId(null)}>Cancel</Button>
            <Button variant="destructive" onClick={() => deleteId && handleDelete(deleteId)}>Delete</Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
