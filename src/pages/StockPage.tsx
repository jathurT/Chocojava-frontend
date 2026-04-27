import { useState, useEffect, useCallback, type FormEvent } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from '@/components/ui/dialog';
import { Card } from '@/components/ui/card';
import { Plus, Pencil, Trash2, Loader2, AlertCircle, ArrowDownToLine, ArrowUpFromLine, RefreshCw, RotateCcw, AlertTriangle, ChevronLeft, ChevronRight } from 'lucide-react';
import { getStock, recordStockMovement, updateStockMovement, deleteStockMovement } from '@/api/inventory.api';
import type { StockRequest, StockResponse, StockType } from '@/types/inventory.types';
import axios from 'axios';

const STOCK_TYPES: { value: StockType; label: string }[] = [
  { value: 'INBOUND', label: 'Inbound (Receive)' },
  { value: 'OUTBOUND', label: 'Outbound (Dispatch)' },
  { value: 'ADJUSTMENT', label: 'Adjustment (Set Exact)' },
  { value: 'RETURN', label: 'Return' },
  { value: 'DAMAGED', label: 'Damaged / Loss' },
];

const typeIcon: Record<StockType, React.ReactNode> = {
  INBOUND: <ArrowDownToLine className="h-4 w-4 text-green-500" />,
  OUTBOUND: <ArrowUpFromLine className="h-4 w-4 text-red-500" />,
  ADJUSTMENT: <RefreshCw className="h-4 w-4 text-blue-500" />,
  RETURN: <RotateCcw className="h-4 w-4 text-orange-500" />,
  DAMAGED: <AlertTriangle className="h-4 w-4 text-yellow-500" />,
};

const typeBadge: Record<StockType, string> = {
  INBOUND: 'bg-green-100 text-green-700',
  OUTBOUND: 'bg-red-100 text-red-700',
  ADJUSTMENT: 'bg-blue-100 text-blue-700',
  RETURN: 'bg-orange-100 text-orange-700',
  DAMAGED: 'bg-yellow-100 text-yellow-700',
};

const emptyForm = (): StockRequest => ({ inventoryId: 0, quantity: 1, stockType: 'INBOUND', reason: '', referenceNumber: '', notes: '' });

export function StockPage() {
  const [movements, setMovements] = useState<StockResponse[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [currentPage, setCurrentPage] = useState(0);
  const [totalPages, setTotalPages] = useState(0);
  const [totalElements, setTotalElements] = useState(0);
  const [showDialog, setShowDialog] = useState(false);
  const [editing, setEditing] = useState<StockResponse | null>(null);
  const [form, setForm] = useState<StockRequest>(emptyForm());
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [filterInventoryId, setFilterInventoryId] = useState('');
  const [deleteId, setDeleteId] = useState<number | null>(null);

  const fetch = useCallback(async (page = 0) => {
    setIsLoading(true);
    try {
      const inventoryId = filterInventoryId ? parseInt(filterInventoryId) : undefined;
      const res = await getStock(inventoryId, page, 20);
      setMovements(res.data.content);
      setCurrentPage(res.data.number);
      setTotalPages(res.data.totalPages);
      setTotalElements(res.data.totalElements);
    } catch {
      setMovements([]);
    } finally {
      setIsLoading(false);
    }
  }, [filterInventoryId]);

  useEffect(() => { fetch(0); }, [fetch]);

  const openCreate = () => { setEditing(null); setForm(emptyForm()); setError(''); setShowDialog(true); };
  const openEdit = (m: StockResponse) => {
    setEditing(m);
    setForm({
      inventoryId: m.inventoryId,
      quantity: m.quantity,
      stockType: m.stockType,
      reason: m.reason ?? '',
      referenceNumber: m.referenceNumber ?? '',
      notes: m.notes ?? '',
      createdBy: m.createdBy,
    });
    setError('');
    setShowDialog(true);
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError('');
    setIsSubmitting(true);
    try {
      if (editing) {
        await updateStockMovement(editing.id, form);
      } else {
        await recordStockMovement(form);
      }
      setShowDialog(false);
      setForm(emptyForm());
      setEditing(null);
      fetch(currentPage);
    } catch (err) {
      setError(axios.isAxiosError(err) ? err.response?.data?.message ?? 'Failed to save movement' : 'Unexpected error');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDelete = async (id: number) => {
    try {
      await deleteStockMovement(id);
      fetch(currentPage);
    } finally {
      setDeleteId(null);
    }
  };

  const formatDate = (iso: string) => new Date(iso).toLocaleString();

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between gap-4 flex-wrap">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Stock Movements</h1>
          <p className="text-sm text-gray-500 mt-1">{totalElements} movement records</p>
        </div>
        <div className="flex items-center gap-2">
          <Input
            placeholder="Filter by Inventory ID"
            value={filterInventoryId}
            onChange={e => setFilterInventoryId(e.target.value)}
            className="w-48"
            type="number"
          />
          <Button onClick={openCreate} className="flex items-center gap-2">
            <Plus className="h-4 w-4" />Record Movement
          </Button>
        </div>
      </div>

      {isLoading ? (
        <div className="flex justify-center py-16"><Loader2 className="h-8 w-8 animate-spin text-gray-400" /></div>
      ) : movements.length === 0 ? (
        <Card className="flex flex-col items-center justify-center py-16 text-center">
          <RefreshCw className="h-12 w-12 text-gray-300 mb-4" />
          <p className="text-gray-500">No stock movements yet.</p>
          <Button onClick={openCreate} className="mt-4" variant="outline">
            <Plus className="h-4 w-4 mr-2" />Record Movement
          </Button>
        </Card>
      ) : (
        <>
          <div className="overflow-hidden rounded-lg border border-gray-200 bg-white">
            <table className="w-full text-sm">
              <thead className="bg-gray-50 text-gray-600">
                <tr>
                  <th className="text-left px-4 py-3 font-medium">Type</th>
                  <th className="text-left px-4 py-3 font-medium">Inventory ID</th>
                  <th className="text-left px-4 py-3 font-medium">Quantity</th>
                  <th className="text-left px-4 py-3 font-medium hidden md:table-cell">Reference</th>
                  <th className="text-left px-4 py-3 font-medium hidden lg:table-cell">Reason</th>
                  <th className="text-left px-4 py-3 font-medium hidden sm:table-cell">Date</th>
                  <th className="px-4 py-3 font-medium text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {movements.map(m => (
                  <tr key={m.id} className="hover:bg-gray-50">
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-2">
                        {typeIcon[m.stockType]}
                        <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${typeBadge[m.stockType]}`}>{m.stockType}</span>
                      </div>
                    </td>
                    <td className="px-4 py-3 text-gray-600">#{m.inventoryId}</td>
                    <td className="px-4 py-3 font-semibold">
                      <span className={m.stockType === 'OUTBOUND' || m.stockType === 'DAMAGED' ? 'text-red-600' : 'text-green-600'}>
                        {m.stockType === 'OUTBOUND' || m.stockType === 'DAMAGED' ? '-' : '+'}{m.quantity}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-gray-500 hidden md:table-cell">{m.referenceNumber ?? '—'}</td>
                    <td className="px-4 py-3 text-gray-500 hidden lg:table-cell max-w-xs truncate">{m.reason ?? '—'}</td>
                    <td className="px-4 py-3 text-gray-400 text-xs hidden sm:table-cell">{formatDate(m.createdAt)}</td>
                    <td className="px-4 py-3">
                      <div className="flex justify-end gap-1">
                        <Button size="sm" variant="ghost" onClick={() => openEdit(m)}><Pencil className="h-3.5 w-3.5" /></Button>
                        <Button size="sm" variant="ghost" className="text-red-500 hover:text-red-600 hover:bg-red-50" onClick={() => setDeleteId(m.id)}><Trash2 className="h-3.5 w-3.5" /></Button>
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
            <DialogTitle>{editing ? 'Edit Stock Movement' : 'Record Stock Movement'}</DialogTitle>
            <DialogDescription>{editing ? 'Update an existing movement; inventory will be recalculated.' : 'Log an inbound, outbound, or adjustment stock movement.'}</DialogDescription>
          </DialogHeader>
          <form onSubmit={handleSubmit} className="space-y-4 mt-2">
            {error && <div className="flex items-center gap-2 rounded-lg bg-red-50 border border-red-200 p-3 text-sm text-red-700"><AlertCircle className="h-4 w-4 shrink-0" />{error}</div>}
            <div className="space-y-2">
              <Label htmlFor="sm-inventory">Inventory ID *</Label>
              <Input id="sm-inventory" type="number" min="1" required value={form.inventoryId || ''} onChange={e => setForm(f => ({ ...f, inventoryId: parseInt(e.target.value) }))} placeholder="Enter inventory record ID" />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-2">
                <Label htmlFor="sm-type">Movement Type *</Label>
                <select id="sm-type" className="w-full rounded-md border border-gray-300 bg-white px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary"
                  value={form.stockType} onChange={e => setForm(f => ({ ...f, stockType: e.target.value as StockType }))}>
                  {STOCK_TYPES.map(t => <option key={t.value} value={t.value}>{t.label}</option>)}
                </select>
              </div>
              <div className="space-y-2">
                <Label htmlFor="sm-qty">Quantity *</Label>
                <Input id="sm-qty" type="number" min="1" required value={form.quantity} onChange={e => setForm(f => ({ ...f, quantity: parseInt(e.target.value) }))} />
              </div>
            </div>
            <div className="space-y-2">
              <Label htmlFor="sm-ref">Reference Number</Label>
              <Input id="sm-ref" value={form.referenceNumber ?? ''} onChange={e => setForm(f => ({ ...f, referenceNumber: e.target.value }))} placeholder="e.g. PO-12345, SALE-99" />
            </div>
            <div className="space-y-2">
              <Label htmlFor="sm-reason">Reason</Label>
              <Input id="sm-reason" value={form.reason ?? ''} onChange={e => setForm(f => ({ ...f, reason: e.target.value }))} placeholder="e.g. Regular restocking" />
            </div>
            <div className="space-y-2">
              <Label htmlFor="sm-notes">Notes</Label>
              <Input id="sm-notes" value={form.notes ?? ''} onChange={e => setForm(f => ({ ...f, notes: e.target.value }))} />
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <Button type="button" variant="outline" onClick={() => setShowDialog(false)} disabled={isSubmitting}>Cancel</Button>
              <Button type="submit" disabled={isSubmitting}>
                {isSubmitting ? <><Loader2 className="h-4 w-4 animate-spin mr-1" />Saving...</> : (editing ? 'Update' : 'Record Movement')}
              </Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>

      <Dialog open={deleteId !== null} onOpenChange={() => setDeleteId(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Delete Stock Movement</DialogTitle>
            <DialogDescription>Deleting will reverse the inventory adjustment from this movement (except ADJUSTMENT type).</DialogDescription>
          </DialogHeader>
          <div className="flex justify-end gap-2 mt-4">
            <Button variant="outline" onClick={() => setDeleteId(null)}>Cancel</Button>
            <Button variant="destructive" onClick={() => deleteId && handleDelete(deleteId)}>Delete</Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
