import { useState, useEffect, useCallback, type FormEvent } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from '@/components/ui/dialog';
import { Card } from '@/components/ui/card';
import { Plus, Pencil, Trash2, Loader2, AlertCircle, Warehouse, MapPin } from 'lucide-react';
import { getWarehouses, createWarehouse, updateWarehouse, deleteWarehouse } from '@/api/inventory.api';
import type { WarehouseRequest, WarehouseResponse } from '@/types/inventory.types';
import axios from 'axios';

const emptyForm: WarehouseRequest = { name: '', code: '', city: '', state: '', country: '', zipCode: '', isActive: true };

export function WarehousesPage() {
  const [warehouses, setWarehouses] = useState<WarehouseResponse[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [showDialog, setShowDialog] = useState(false);
  const [editing, setEditing] = useState<WarehouseResponse | null>(null);
  const [form, setForm] = useState<WarehouseRequest>(emptyForm);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [deleteId, setDeleteId] = useState<number | null>(null);

  const fetch = useCallback(async () => {
    setIsLoading(true);
    try {
      const res = await getWarehouses();
      setWarehouses(res.data);
    } catch {
      setWarehouses([]);
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => { fetch(); }, [fetch]);

  const openCreate = () => { setEditing(null); setForm(emptyForm); setError(''); setShowDialog(true); };
  const openEdit = (w: WarehouseResponse) => {
    setEditing(w);
    setForm({ name: w.name, code: w.code, city: w.city ?? '', state: w.state ?? '', country: w.country ?? '', zipCode: w.zipCode ?? '', capacity: w.capacity, managerId: w.managerId, isActive: w.isActive });
    setError('');
    setShowDialog(true);
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError('');
    setIsSubmitting(true);
    try {
      if (editing) { await updateWarehouse(editing.id, form); }
      else { await createWarehouse(form); }
      setShowDialog(false);
      fetch();
    } catch (err) {
      setError(axios.isAxiosError(err) ? err.response?.data?.message ?? 'Failed to save warehouse' : 'Unexpected error');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDelete = async (id: number) => {
    try { await deleteWarehouse(id); fetch(); } finally { setDeleteId(null); }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Warehouses</h1>
          <p className="text-sm text-gray-500 mt-1">Manage storage locations</p>
        </div>
        <Button onClick={openCreate} className="flex items-center gap-2"><Plus className="h-4 w-4" />Add Warehouse</Button>
      </div>

      {isLoading ? (
        <div className="flex justify-center py-16"><Loader2 className="h-8 w-8 animate-spin text-gray-400" /></div>
      ) : warehouses.length === 0 ? (
        <Card className="flex flex-col items-center justify-center py-16 text-center">
          <Warehouse className="h-12 w-12 text-gray-300 mb-4" />
          <p className="text-gray-500">No warehouses yet.</p>
          <Button onClick={openCreate} className="mt-4" variant="outline"><Plus className="h-4 w-4 mr-2" />Add Warehouse</Button>
        </Card>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {warehouses.map(w => (
            <Card key={w.id} className="p-4 flex flex-col gap-3">
              <div className="flex items-start justify-between gap-2">
                <div className="min-w-0">
                  <p className="font-semibold text-gray-900 truncate">{w.name}</p>
                  <p className="text-xs font-mono text-gray-400 mt-0.5">{w.code}</p>
                </div>
                <span className={`shrink-0 px-2 py-0.5 rounded-full text-xs font-medium ${w.isActive ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-500'}`}>
                  {w.isActive ? 'Active' : 'Inactive'}
                </span>
              </div>
              {(w.city || w.country) && (
                <p className="text-sm text-gray-500 flex items-center gap-1">
                  <MapPin className="h-3.5 w-3.5 shrink-0" />
                  {[w.city, w.state, w.country].filter(Boolean).join(', ')}
                </p>
              )}
              {w.capacity && <p className="text-xs text-gray-400">Capacity: {w.capacity.toLocaleString()} units</p>}
              <div className="flex gap-2 mt-auto pt-2 border-t border-gray-100">
                <Button size="sm" variant="outline" className="flex-1" onClick={() => openEdit(w)}><Pencil className="h-3.5 w-3.5 mr-1" />Edit</Button>
                <Button size="sm" variant="outline" className="text-red-600 hover:text-red-700 hover:bg-red-50 border-red-200" onClick={() => setDeleteId(w.id)}><Trash2 className="h-3.5 w-3.5" /></Button>
              </div>
            </Card>
          ))}
        </div>
      )}

      <Dialog open={showDialog} onOpenChange={setShowDialog}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{editing ? 'Edit Warehouse' : 'Add Warehouse'}</DialogTitle>
            <DialogDescription>{editing ? 'Update warehouse details.' : 'Create a new warehouse.'}</DialogDescription>
          </DialogHeader>
          <form onSubmit={handleSubmit} className="space-y-4 mt-2">
            {error && <div className="flex items-center gap-2 rounded-lg bg-red-50 border border-red-200 p-3 text-sm text-red-700"><AlertCircle className="h-4 w-4 shrink-0" />{error}</div>}
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-2 col-span-2">
                <Label htmlFor="w-name">Name *</Label>
                <Input id="w-name" value={form.name} onChange={e => setForm(f => ({ ...f, name: e.target.value }))} required />
              </div>
              <div className="space-y-2">
                <Label htmlFor="w-code">Code * <span className="text-xs text-gray-400">(uppercase)</span></Label>
                <Input id="w-code" value={form.code} onChange={e => setForm(f => ({ ...f, code: e.target.value.toUpperCase() }))} required pattern="[A-Z0-9_-]+" />
              </div>
              <div className="space-y-2">
                <Label htmlFor="w-cap">Capacity (units)</Label>
                <Input id="w-cap" type="number" min="0" value={form.capacity ?? ''} onChange={e => setForm(f => ({ ...f, capacity: e.target.value ? parseInt(e.target.value) : undefined }))} />
              </div>
              <div className="space-y-2">
                <Label htmlFor="w-city">City</Label>
                <Input id="w-city" value={form.city ?? ''} onChange={e => setForm(f => ({ ...f, city: e.target.value }))} />
              </div>
              <div className="space-y-2">
                <Label htmlFor="w-state">State</Label>
                <Input id="w-state" value={form.state ?? ''} onChange={e => setForm(f => ({ ...f, state: e.target.value }))} />
              </div>
              <div className="space-y-2">
                <Label htmlFor="w-country">Country</Label>
                <Input id="w-country" value={form.country ?? ''} onChange={e => setForm(f => ({ ...f, country: e.target.value }))} />
              </div>
              <div className="space-y-2">
                <Label htmlFor="w-zip">Zip Code</Label>
                <Input id="w-zip" value={form.zipCode ?? ''} onChange={e => setForm(f => ({ ...f, zipCode: e.target.value }))} />
              </div>
            </div>
            <div className="flex items-center gap-2">
              <input type="checkbox" id="w-active" checked={form.isActive ?? true} onChange={e => setForm(f => ({ ...f, isActive: e.target.checked }))} className="h-4 w-4 rounded border-gray-300" />
              <Label htmlFor="w-active">Active</Label>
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
          <DialogHeader><DialogTitle>Delete Warehouse</DialogTitle><DialogDescription>Are you sure? Inventory items linked to this warehouse will lose their location reference.</DialogDescription></DialogHeader>
          <div className="flex justify-end gap-2 mt-4">
            <Button variant="outline" onClick={() => setDeleteId(null)}>Cancel</Button>
            <Button variant="destructive" onClick={() => deleteId && handleDelete(deleteId)}>Delete</Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
