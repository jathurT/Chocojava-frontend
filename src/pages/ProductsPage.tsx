import { useState, useEffect, useCallback, type FormEvent } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from '@/components/ui/dialog';
import { Card } from '@/components/ui/card';
import { Plus, Pencil, Trash2, Loader2, AlertCircle, ShoppingBag, ChevronLeft, ChevronRight } from 'lucide-react';
import { getProducts, createProduct, updateProduct, deleteProduct } from '@/api/product.api';
import { getActiveBrands, getCategories } from '@/api/product.api';
import type { ProductRequest, ProductResponse, BrandResponse, CategoryResponse, ProductStatus, ProductCurrency, UnitOfMeasure } from '@/types/product.types';
import axios from 'axios';

const STATUSES: ProductStatus[] = ['ACTIVE', 'INACTIVE', 'DISCONTINUED'];
const CURRENCIES: ProductCurrency[] = ['USD', 'EUR', 'GBP', 'LKR'];
const UOMS: UnitOfMeasure[] = ['KG', 'GRAM', 'LITRE', 'MILLILITRE', 'PIECE', 'BOX', 'PACK'];

const statusColor: Record<ProductStatus, string> = {
  ACTIVE: 'bg-green-100 text-green-700',
  INACTIVE: 'bg-gray-100 text-gray-500',
  DISCONTINUED: 'bg-red-100 text-red-600',
};

const emptyForm = (): ProductRequest => ({
  name: '', sku: '', description: '', unitPrice: 0, currency: 'USD', uomPrice: 'PIECE',
  status: 'ACTIVE', pressable: false, brandId: 0, categoryIds: [],
});

export function ProductsPage() {
  const [products, setProducts] = useState<ProductResponse[]>([]);
  const [brands, setBrands] = useState<BrandResponse[]>([]);
  const [categories, setCategories] = useState<CategoryResponse[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [currentPage, setCurrentPage] = useState(0);
  const [totalPages, setTotalPages] = useState(0);
  const [totalElements, setTotalElements] = useState(0);
  const [showDialog, setShowDialog] = useState(false);
  const [editing, setEditing] = useState<ProductResponse | null>(null);
  const [form, setForm] = useState<ProductRequest>(emptyForm());
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [deleteId, setDeleteId] = useState<number | null>(null);
  const [filterStatus, setFilterStatus] = useState<ProductStatus | ''>('');

  const fetchProducts = useCallback(async (page = 0) => {
    setIsLoading(true);
    try {
      const res = await getProducts(page, 10, undefined, filterStatus || undefined);
      setProducts(res.data.content);
      setCurrentPage(res.data.number);
      setTotalPages(res.data.totalPages);
      setTotalElements(res.data.totalElements);
    } catch {
      setProducts([]);
    } finally {
      setIsLoading(false);
    }
  }, [filterStatus]);

  const fetchMeta = useCallback(async () => {
    try {
      const [br, cat] = await Promise.all([getActiveBrands(), getCategories()]);
      setBrands(br.data);
      setCategories(cat.data);
    } catch { /* non-critical */ }
  }, []);

  useEffect(() => { fetchProducts(0); }, [fetchProducts]);
  useEffect(() => { fetchMeta(); }, [fetchMeta]);

  const openCreate = () => { setEditing(null); setForm(emptyForm()); setError(''); setShowDialog(true); };
  const openEdit = (p: ProductResponse) => {
    setEditing(p);
    setForm({
      name: p.name, sku: p.sku ?? '', description: p.description ?? '',
      unitPrice: p.unitPrice, currency: p.currency, uomPrice: p.uomPrice,
      discount: p.discount, taxRate: p.taxRate, weight: p.weight,
      length: p.length, width: p.width, height: p.height,
      status: p.status, pressable: p.pressable, brandId: p.brand.id,
      categoryIds: p.categories.map(c => c.id),
    });
    setError('');
    setShowDialog(true);
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError('');
    setIsSubmitting(true);
    try {
      if (editing) { await updateProduct(editing.id, form); }
      else { await createProduct(form); }
      setShowDialog(false);
      fetchProducts(currentPage);
    } catch (err) {
      setError(axios.isAxiosError(err) ? err.response?.data?.message ?? 'Failed to save product' : 'Unexpected error');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDelete = async (id: number) => {
    try { await deleteProduct(id); fetchProducts(currentPage); } finally { setDeleteId(null); }
  };

  const toggleCategory = (id: number) => {
    setForm(f => ({ ...f, categoryIds: f.categoryIds?.includes(id) ? f.categoryIds.filter(x => x !== id) : [...(f.categoryIds ?? []), id] }));
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between gap-4 flex-wrap">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Products</h1>
          <p className="text-sm text-gray-500 mt-1">{totalElements} products total</p>
        </div>
        <div className="flex items-center gap-2">
          <select
            className="rounded-md border border-gray-300 bg-white px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary"
            value={filterStatus}
            onChange={e => setFilterStatus(e.target.value as ProductStatus | '')}
          >
            <option value="">All statuses</option>
            {STATUSES.map(s => <option key={s} value={s}>{s}</option>)}
          </select>
          <Button onClick={openCreate} className="flex items-center gap-2"><Plus className="h-4 w-4" />Add Product</Button>
        </div>
      </div>

      {isLoading ? (
        <div className="flex justify-center py-16"><Loader2 className="h-8 w-8 animate-spin text-gray-400" /></div>
      ) : products.length === 0 ? (
        <Card className="flex flex-col items-center justify-center py-16 text-center">
          <ShoppingBag className="h-12 w-12 text-gray-300 mb-4" />
          <p className="text-gray-500">No products found.</p>
          <Button onClick={openCreate} className="mt-4" variant="outline"><Plus className="h-4 w-4 mr-2" />Add Product</Button>
        </Card>
      ) : (
        <>
          <div className="overflow-hidden rounded-lg border border-gray-200 bg-white">
            <table className="w-full text-sm">
              <thead className="bg-gray-50 text-gray-600">
                <tr>
                  <th className="text-left px-4 py-3 font-medium">Product</th>
                  <th className="text-left px-4 py-3 font-medium hidden md:table-cell">Brand</th>
                  <th className="text-left px-4 py-3 font-medium hidden sm:table-cell">Price</th>
                  <th className="text-left px-4 py-3 font-medium">Status</th>
                  <th className="px-4 py-3 font-medium text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {products.map(p => (
                  <tr key={p.id} className="hover:bg-gray-50">
                    <td className="px-4 py-3">
                      <p className="font-medium text-gray-900">{p.name}</p>
                      {p.sku && <p className="text-xs text-gray-400">SKU: {p.sku}</p>}
                    </td>
                    <td className="px-4 py-3 text-gray-600 hidden md:table-cell">{p.brand?.name}</td>
                    <td className="px-4 py-3 hidden sm:table-cell">
                      <span className="font-medium">{p.currency} {p.unitPrice?.toFixed(2)}</span>
                      {p.discount ? <span className="text-xs text-orange-500 ml-1">-{p.discount}%</span> : null}
                    </td>
                    <td className="px-4 py-3">
                      <span className={`px-2 py-1 rounded-full text-xs font-medium ${statusColor[p.status]}`}>{p.status}</span>
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex justify-end gap-1">
                        <Button size="sm" variant="ghost" onClick={() => openEdit(p)}><Pencil className="h-3.5 w-3.5" /></Button>
                        <Button size="sm" variant="ghost" className="text-red-500 hover:text-red-600 hover:bg-red-50" onClick={() => setDeleteId(p.id)}><Trash2 className="h-3.5 w-3.5" /></Button>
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
                <Button variant="outline" size="sm" disabled={currentPage === 0} onClick={() => fetchProducts(currentPage - 1)}><ChevronLeft className="h-4 w-4" /></Button>
                <Button variant="outline" size="sm" disabled={currentPage >= totalPages - 1} onClick={() => fetchProducts(currentPage + 1)}><ChevronRight className="h-4 w-4" /></Button>
              </div>
            </div>
          )}
        </>
      )}

      {/* Create/Edit Dialog */}
      <Dialog open={showDialog} onOpenChange={setShowDialog}>
        <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>{editing ? 'Edit Product' : 'Add Product'}</DialogTitle>
            <DialogDescription>{editing ? 'Update product details.' : 'Fill in the details to create a new product.'}</DialogDescription>
          </DialogHeader>
          <form onSubmit={handleSubmit} className="space-y-4 mt-2">
            {error && <div className="flex items-center gap-2 rounded-lg bg-red-50 border border-red-200 p-3 text-sm text-red-700"><AlertCircle className="h-4 w-4 shrink-0" />{error}</div>}
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-2 col-span-2">
                <Label htmlFor="p-name">Name *</Label>
                <Input id="p-name" value={form.name} onChange={e => setForm(f => ({ ...f, name: e.target.value }))} required />
              </div>
              <div className="space-y-2">
                <Label htmlFor="p-sku">SKU</Label>
                <Input id="p-sku" value={form.sku ?? ''} onChange={e => setForm(f => ({ ...f, sku: e.target.value }))} />
              </div>
              <div className="space-y-2">
                <Label htmlFor="p-brand">Brand *</Label>
                <select id="p-brand" required className="w-full rounded-md border border-gray-300 bg-white px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary"
                  value={form.brandId || ''} onChange={e => setForm(f => ({ ...f, brandId: Number(e.target.value) }))}>
                  <option value="">Select brand</option>
                  {brands.map(b => <option key={b.id} value={b.id}>{b.name}</option>)}
                </select>
              </div>
              <div className="space-y-2">
                <Label htmlFor="p-price">Unit Price *</Label>
                <Input id="p-price" type="number" step="0.01" min="0" required value={form.unitPrice} onChange={e => setForm(f => ({ ...f, unitPrice: parseFloat(e.target.value) }))} />
              </div>
              <div className="space-y-2">
                <Label htmlFor="p-currency">Currency *</Label>
                <select id="p-currency" className="w-full rounded-md border border-gray-300 bg-white px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary"
                  value={form.currency} onChange={e => setForm(f => ({ ...f, currency: e.target.value as ProductCurrency }))}>
                  {CURRENCIES.map(c => <option key={c} value={c}>{c}</option>)}
                </select>
              </div>
              <div className="space-y-2">
                <Label htmlFor="p-uom">Unit of Measure *</Label>
                <select id="p-uom" className="w-full rounded-md border border-gray-300 bg-white px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary"
                  value={form.uomPrice} onChange={e => setForm(f => ({ ...f, uomPrice: e.target.value as UnitOfMeasure }))}>
                  {UOMS.map(u => <option key={u} value={u}>{u}</option>)}
                </select>
              </div>
              <div className="space-y-2">
                <Label htmlFor="p-status">Status *</Label>
                <select id="p-status" className="w-full rounded-md border border-gray-300 bg-white px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary"
                  value={form.status} onChange={e => setForm(f => ({ ...f, status: e.target.value as ProductStatus }))}>
                  {STATUSES.map(s => <option key={s} value={s}>{s}</option>)}
                </select>
              </div>
              <div className="space-y-2">
                <Label htmlFor="p-discount">Discount %</Label>
                <Input id="p-discount" type="number" step="0.01" min="0" max="100" value={form.discount ?? ''} onChange={e => setForm(f => ({ ...f, discount: e.target.value ? parseFloat(e.target.value) : undefined }))} />
              </div>
              <div className="space-y-2">
                <Label htmlFor="p-tax">Tax Rate %</Label>
                <Input id="p-tax" type="number" step="0.01" min="0" value={form.taxRate ?? ''} onChange={e => setForm(f => ({ ...f, taxRate: e.target.value ? parseFloat(e.target.value) : undefined }))} />
              </div>
              <div className="space-y-2 col-span-2">
                <Label htmlFor="p-desc">Description</Label>
                <Input id="p-desc" value={form.description ?? ''} onChange={e => setForm(f => ({ ...f, description: e.target.value }))} />
              </div>
              {categories.length > 0 && (
                <div className="space-y-2 col-span-2">
                  <Label>Categories</Label>
                  <div className="flex flex-wrap gap-2 p-3 border border-gray-200 rounded-md bg-gray-50">
                    {categories.map(c => (
                      <label key={c.id} className="flex items-center gap-1.5 cursor-pointer">
                        <input type="checkbox" checked={form.categoryIds?.includes(c.id) ?? false} onChange={() => toggleCategory(c.id)} className="h-3.5 w-3.5 rounded border-gray-300" />
                        <span className="text-sm text-gray-700">{c.name}</span>
                      </label>
                    ))}
                  </div>
                </div>
              )}
              <div className="flex items-center gap-2 col-span-2">
                <input type="checkbox" id="p-pressable" checked={form.pressable ?? false} onChange={e => setForm(f => ({ ...f, pressable: e.target.checked }))} className="h-4 w-4 rounded border-gray-300" />
                <Label htmlFor="p-pressable">Pressable</Label>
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
          <DialogHeader><DialogTitle>Delete Product</DialogTitle><DialogDescription>Are you sure? This cannot be undone.</DialogDescription></DialogHeader>
          <div className="flex justify-end gap-2 mt-4">
            <Button variant="outline" onClick={() => setDeleteId(null)}>Cancel</Button>
            <Button variant="destructive" onClick={() => deleteId && handleDelete(deleteId)}>Delete</Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
