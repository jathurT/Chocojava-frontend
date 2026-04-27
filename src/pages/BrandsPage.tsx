import { useState, useEffect, useCallback, type FormEvent } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from '@/components/ui/dialog';
import { Card } from '@/components/ui/card';
import { Plus, Pencil, Trash2, Loader2, AlertCircle, Globe, Building2 } from 'lucide-react';
import { getBrands, createBrand, updateBrand, deleteBrand } from '@/api/product.api';
import type { BrandRequest, BrandResponse } from '@/types/product.types';
import axios from 'axios';

const emptyForm: BrandRequest = { name: '', description: '', webSiteLink: '', country: '', isActive: true };

export function BrandsPage() {
  const [brands, setBrands] = useState<BrandResponse[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [showDialog, setShowDialog] = useState(false);
  const [editing, setEditing] = useState<BrandResponse | null>(null);
  const [form, setForm] = useState<BrandRequest>(emptyForm);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [deleteId, setDeleteId] = useState<number | null>(null);

  const fetch = useCallback(async () => {
    setIsLoading(true);
    try {
      const res = await getBrands(0, 100);
      setBrands(res.data.content);
    } catch {
      setBrands([]);
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => { fetch(); }, [fetch]);

  const openCreate = () => { setEditing(null); setForm(emptyForm); setError(''); setShowDialog(true); };
  const openEdit = (b: BrandResponse) => {
    setEditing(b);
    setForm({ name: b.name, description: b.description ?? '', webSiteLink: b.webSiteLink ?? '', country: b.country ?? '', isActive: b.isActive });
    setError('');
    setShowDialog(true);
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError('');
    setIsSubmitting(true);
    try {
      if (editing) {
        await updateBrand(editing.id, form);
      } else {
        await createBrand(form);
      }
      setShowDialog(false);
      fetch();
    } catch (err) {
      setError(axios.isAxiosError(err) ? err.response?.data?.message ?? 'Failed to save brand' : 'Unexpected error');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDelete = async (id: number) => {
    try {
      await deleteBrand(id);
      fetch();
    } finally {
      setDeleteId(null);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Brands</h1>
          <p className="text-sm text-gray-500 mt-1">Manage product brands</p>
        </div>
        <Button onClick={openCreate} className="flex items-center gap-2">
          <Plus className="h-4 w-4" /> Add Brand
        </Button>
      </div>

      {isLoading ? (
        <div className="flex justify-center py-16"><Loader2 className="h-8 w-8 animate-spin text-gray-400" /></div>
      ) : brands.length === 0 ? (
        <Card className="flex flex-col items-center justify-center py-16 text-center">
          <Building2 className="h-12 w-12 text-gray-300 mb-4" />
          <p className="text-gray-500">No brands yet. Create your first brand.</p>
          <Button onClick={openCreate} className="mt-4" variant="outline"><Plus className="h-4 w-4 mr-2" />Add Brand</Button>
        </Card>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {brands.map(b => (
            <Card key={b.id} className="p-4 flex flex-col gap-3">
              <div className="flex items-start justify-between gap-2">
                <div className="min-w-0">
                  <p className="font-semibold text-gray-900 truncate">{b.name}</p>
                  {b.country && <p className="text-xs text-gray-400 flex items-center gap-1 mt-0.5"><Globe className="h-3 w-3" />{b.country}</p>}
                </div>
                <span className={`shrink-0 px-2 py-0.5 rounded-full text-xs font-medium ${b.isActive ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-500'}`}>
                  {b.isActive ? 'Active' : 'Inactive'}
                </span>
              </div>
              {b.description && <p className="text-sm text-gray-500 line-clamp-2">{b.description}</p>}
              {b.webSiteLink && (
                <a href={b.webSiteLink} target="_blank" rel="noreferrer" className="text-xs text-blue-500 hover:underline truncate">{b.webSiteLink}</a>
              )}
              <div className="flex gap-2 mt-auto pt-2 border-t border-gray-100">
                <Button size="sm" variant="outline" className="flex-1" onClick={() => openEdit(b)}>
                  <Pencil className="h-3.5 w-3.5 mr-1" />Edit
                </Button>
                <Button size="sm" variant="outline" className="text-red-600 hover:text-red-700 hover:bg-red-50 border-red-200" onClick={() => setDeleteId(b.id)}>
                  <Trash2 className="h-3.5 w-3.5" />
                </Button>
              </div>
            </Card>
          ))}
        </div>
      )}

      {/* Create/Edit Dialog */}
      <Dialog open={showDialog} onOpenChange={setShowDialog}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{editing ? 'Edit Brand' : 'Add Brand'}</DialogTitle>
            <DialogDescription>{editing ? 'Update brand information.' : 'Fill in the details to create a new brand.'}</DialogDescription>
          </DialogHeader>
          <form onSubmit={handleSubmit} className="space-y-4 mt-2">
            {error && <div className="flex items-center gap-2 rounded-lg bg-red-50 border border-red-200 p-3 text-sm text-red-700"><AlertCircle className="h-4 w-4 shrink-0" />{error}</div>}
            <div className="space-y-2">
              <Label htmlFor="brand-name">Name *</Label>
              <Input id="brand-name" value={form.name} onChange={e => setForm(f => ({ ...f, name: e.target.value }))} required />
            </div>
            <div className="space-y-2">
              <Label htmlFor="brand-desc">Description</Label>
              <Input id="brand-desc" value={form.description ?? ''} onChange={e => setForm(f => ({ ...f, description: e.target.value }))} />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-2">
                <Label htmlFor="brand-country">Country</Label>
                <Input id="brand-country" value={form.country ?? ''} onChange={e => setForm(f => ({ ...f, country: e.target.value }))} />
              </div>
              <div className="space-y-2">
                <Label htmlFor="brand-website">Website</Label>
                <Input id="brand-website" value={form.webSiteLink ?? ''} onChange={e => setForm(f => ({ ...f, webSiteLink: e.target.value }))} />
              </div>
            </div>
            <div className="flex items-center gap-2">
              <input type="checkbox" id="brand-active" checked={form.isActive ?? true} onChange={e => setForm(f => ({ ...f, isActive: e.target.checked }))} className="h-4 w-4 rounded border-gray-300" />
              <Label htmlFor="brand-active">Active</Label>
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

      {/* Delete Confirm */}
      <Dialog open={deleteId !== null} onOpenChange={() => setDeleteId(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Delete Brand</DialogTitle>
            <DialogDescription>Are you sure you want to delete this brand? This action cannot be undone.</DialogDescription>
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
