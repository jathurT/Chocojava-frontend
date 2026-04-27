import { useEffect, useRef, useState } from 'react';
import { Loader2, Search, X } from 'lucide-react';
import { getProducts, getProductById } from '@/api/product.api';
import type { ProductResponse } from '@/types/product.types';

interface ProductPickerProps {
  value: number | null | undefined;
  onChange: (productId: number | null, product?: ProductResponse) => void;
  placeholder?: string;
  disabled?: boolean;
}

export function ProductPicker({ value, onChange, placeholder = 'Search by SKU or name…', disabled }: ProductPickerProps) {
  const [query, setQuery] = useState('');
  const [results, setResults] = useState<ProductResponse[]>([]);
  const [isOpen, setIsOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [selected, setSelected] = useState<ProductResponse | null>(null);
  const containerRef = useRef<HTMLDivElement>(null);

  // Resolve current value to a label
  useEffect(() => {
    if (!value) {
      setSelected(null);
      return;
    }
    if (selected?.id === value) return;
    let cancelled = false;
    (async () => {
      try {
        const res = await getProductById(value);
        if (!cancelled) setSelected(res.data);
      } catch {
        // ignore — keep showing id
      }
    })();
    return () => { cancelled = true; };
  }, [value, selected?.id]);

  // Debounced search
  useEffect(() => {
    if (!query.trim() || query.trim().length < 2) {
      setResults([]);
      return;
    }
    const handle = setTimeout(async () => {
      setIsLoading(true);
      try {
        const res = await getProducts(0, 10, undefined, undefined, query.trim());
        setResults(res.data.content);
      } catch {
        setResults([]);
      } finally {
        setIsLoading(false);
      }
    }, 250);
    return () => clearTimeout(handle);
  }, [query]);

  // Close on outside click
  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setIsOpen(false);
      }
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);

  const handlePick = (p: ProductResponse) => {
    setSelected(p);
    onChange(p.id, p);
    setQuery('');
    setResults([]);
    setIsOpen(false);
  };

  const handleClear = () => {
    setSelected(null);
    onChange(null);
    setQuery('');
    setResults([]);
  };

  return (
    <div className="relative" ref={containerRef}>
      {selected ? (
        <div className="flex items-center justify-between gap-2 rounded-md border border-gray-300 bg-gray-50 px-3 py-2 text-sm">
          <div className="min-w-0">
            <p className="font-medium text-gray-900 truncate">{selected.name}</p>
            {selected.sku && <p className="text-xs text-gray-500 truncate">SKU: {selected.sku}</p>}
          </div>
          {!disabled && (
            <button type="button" onClick={handleClear} className="text-gray-400 hover:text-gray-600 shrink-0" aria-label="Clear">
              <X className="h-4 w-4" />
            </button>
          )}
        </div>
      ) : (
        <>
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400 pointer-events-none" />
            <input
              type="text"
              className="w-full rounded-md border border-gray-300 bg-white pl-9 pr-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary disabled:bg-gray-50 disabled:cursor-not-allowed"
              placeholder={placeholder}
              value={query}
              onChange={e => { setQuery(e.target.value); setIsOpen(true); }}
              onFocus={() => setIsOpen(true)}
              disabled={disabled}
            />
          </div>
          {isOpen && (results.length > 0 || isLoading || (query.trim().length >= 2)) && (
            <div className="absolute z-50 mt-1 w-full max-h-64 overflow-y-auto rounded-md border border-gray-200 bg-white shadow-lg">
              {isLoading ? (
                <div className="flex items-center justify-center py-3"><Loader2 className="h-4 w-4 animate-spin text-gray-400" /></div>
              ) : results.length === 0 ? (
                <p className="text-sm text-gray-500 px-3 py-2">No matches.</p>
              ) : (
                results.map(p => (
                  <button
                    type="button"
                    key={p.id}
                    onClick={() => handlePick(p)}
                    className="w-full text-left px-3 py-2 hover:bg-gray-50 border-b border-gray-50 last:border-b-0"
                  >
                    <p className="text-sm font-medium text-gray-900 truncate">{p.name}</p>
                    <p className="text-xs text-gray-500">SKU: {p.sku ?? '—'} · {p.currency} {p.unitPrice}</p>
                  </button>
                ))
              )}
            </div>
          )}
        </>
      )}
    </div>
  );
}
