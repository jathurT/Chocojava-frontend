import { useState, useEffect, useCallback, type FormEvent } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from '@/components/ui/dialog';
import { Card } from '@/components/ui/card';
import { Plus, Pencil, Trash2, Loader2, AlertCircle, Tag, ChevronRight } from 'lucide-react';
import { getCategories, createCategory, updateCategory, deleteCategory } from '@/api/product.api';
import type { CategoryRequest, CategoryResponse } from '@/types/product.types';
import axios from 'axios';

const emptyForm: CategoryRequest = { name: '', description: '', active: true, parentCategoryId: undefined };

export function CategoriesPage() {
  const [categories, setCategories] = useState<CategoryResponse[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [showDialog, setShowDialog] = useState(false);
  const [editing, setEditing] = useState<CategoryResponse | null>(null);
  const [form, setForm] = useState<CategoryRequest>(emptyForm);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [deleteId, setDeleteId] = useState<number | null>(null);

  const fetch = useCallback(async () => {
    setIsLoading(true);
    try {
      const res = await getCategories();
      setCategories(res.data);
    } catch {
      setCategories([]);
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => { fetch(); }, [fetch]);

  const rootCategories = categories.filter(c => !c.parentCategoryId);
  const childCategories = (parentId: number) => categories.filter(c => c.parentCategoryId === parentId);

  const openCreate = () => { setEditing(null); setForm(emptyForm); setError(''); setShowDialog(true); };
  const openEdit = (c: CategoryResponse) => {
    setEditing(c);
    setForm({ name: c.name, description: c.description ?? '', active: c.active, parentCategoryId: c.parentCategoryId });
    setError('');
    setShowDialog(true);
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError('');
    setIsSubmitting(true);
    try {
      if (editing) {
        await updateCategory(editing.id, form);
      } else {
        await createCategory(form);
      }
      setShowDialog(false);
      fetch();
    } catch (err) {
      setError(axios.isAxiosError(err) ? err.response?.data?.message ?? 'Failed to save category' : 'Unexpected error');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDelete = async (id: number) => {
    try { await deleteCategory(id); fetch(); } finally { setDeleteId(null); }
  };

  const CategoryCard = ({ cat }: { cat: CategoryResponse }) => (
    <div className="border border-gray-200 rounded-lg bg-white">
      <div className="flex items-center justify-between p-3 gap-2">
        <div className="flex items-center gap-2 min-w-0">
          <Tag className="h-4 w-4 text-gray-400 shrink-0" />
          <span className="font-medium text-gray-900 truncate">{cat.name}</span>
          <span className={`shrink-0 px-2 py-0.5 rounded-full text-xs font-medium ${cat.active ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-500'}`}>
            {cat.active ? 'Active' : 'Inactive'}
          </span>
        </div>
        <div className="flex gap-1 shrink-0">
          <Button size="sm" variant="ghost" onClick={() => openEdit(cat)}><Pencil className="h-3.5 w-3.5" /></Button>
          <Button size="sm" variant="ghost" className="text-red-500 hover:text-red-600 hover:bg-red-50" onClick={() => setDeleteId(cat.id)}><Trash2 className="h-3.5 w-3.5" /></Button>
        </div>
      </div>
      {childCategories(cat.id).length > 0 && (
        <div className="pl-6 pr-3 pb-3 space-y-2">
          {childCategories(cat.id).map(child => (
            <div key={child.id} className="flex items-center justify-between border border-gray-100 rounded-md bg-gray-50 p-2 gap-2">
              <div className="flex items-center gap-2 min-w-0">
                <ChevronRight className="h-3.5 w-3.5 text-gray-300 shrink-0" />
                <span className="text-sm text-gray-700 truncate">{child.name}</span>
                <span className={`shrink-0 px-1.5 py-0.5 rounded-full text-xs ${child.active ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-400'}`}>
                  {child.active ? 'Active' : 'Inactive'}
                </span>
              </div>
              <div className="flex gap-1 shrink-0">
                <Button size="sm" variant="ghost" className="h-7 w-7 p-0" onClick={() => openEdit(child)}><Pencil className="h-3 w-3" /></Button>
                <Button size="sm" variant="ghost" className="h-7 w-7 p-0 text-red-400 hover:text-red-600 hover:bg-red-50" onClick={() => setDeleteId(child.id)}><Trash2 className="h-3 w-3" /></Button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Categories</h1>
          <p className="text-sm text-gray-500 mt-1">Manage product categories</p>
        </div>
        <Button onClick={openCreate} className="flex items-center gap-2"><Plus className="h-4 w-4" />Add Category</Button>
      </div>

      {isLoading ? (
        <div className="flex justify-center py-16"><Loader2 className="h-8 w-8 animate-spin text-gray-400" /></div>
      ) : categories.length === 0 ? (
        <Card className="flex flex-col items-center justify-center py-16 text-center">
          <Tag className="h-12 w-12 text-gray-300 mb-4" />
          <p className="text-gray-500">No categories yet.</p>
          <Button onClick={openCreate} className="mt-4" variant="outline"><Plus className="h-4 w-4 mr-2" />Add Category</Button>
        </Card>
      ) : (
        <div className="space-y-3">
          {rootCategories.map(cat => <CategoryCard key={cat.id} cat={cat} />)}
        </div>
      )}

      <Dialog open={showDialog} onOpenChange={setShowDialog}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{editing ? 'Edit Category' : 'Add Category'}</DialogTitle>
            <DialogDescription>{editing ? 'Update category details.' : 'Create a new product category.'}</DialogDescription>
          </DialogHeader>
          <form onSubmit={handleSubmit} className="space-y-4 mt-2">
            {error && <div className="flex items-center gap-2 rounded-lg bg-red-50 border border-red-200 p-3 text-sm text-red-700"><AlertCircle className="h-4 w-4 shrink-0" />{error}</div>}
            <div className="space-y-2">
              <Label htmlFor="cat-name">Name *</Label>
              <Input id="cat-name" value={form.name} onChange={e => setForm(f => ({ ...f, name: e.target.value }))} required />
            </div>
            <div className="space-y-2">
              <Label htmlFor="cat-desc">Description</Label>
              <Input id="cat-desc" value={form.description ?? ''} onChange={e => setForm(f => ({ ...f, description: e.target.value }))} />
            </div>
            <div className="space-y-2">
              <Label htmlFor="cat-parent">Parent Category</Label>
              <select
                id="cat-parent"
                className="w-full rounded-md border border-gray-300 bg-white px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary"
                value={form.parentCategoryId ?? ''}
                onChange={e => setForm(f => ({ ...f, parentCategoryId: e.target.value ? Number(e.target.value) : undefined }))}
              >
                <option value="">None (root category)</option>
                {categories.filter(c => !editing || c.id !== editing.id).filter(c => !c.parentCategoryId).map(c => (
                  <option key={c.id} value={c.id}>{c.name}</option>
                ))}
              </select>
            </div>
            <div className="flex items-center gap-2">
              <input type="checkbox" id="cat-active" checked={form.active ?? true} onChange={e => setForm(f => ({ ...f, active: e.target.checked }))} className="h-4 w-4 rounded border-gray-300" />
              <Label htmlFor="cat-active">Active</Label>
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
          <DialogHeader>
            <DialogTitle>Delete Category</DialogTitle>
            <DialogDescription>Are you sure? Subcategories linked to this will lose their parent.</DialogDescription>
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
