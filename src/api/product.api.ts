import api from './axios';
import type { ApiResponse, PageResponse } from '@/types/api.types';
import type {
  BrandRequest, BrandResponse,
  CategoryRequest, CategoryResponse,
  ProductRequest, ProductResponse,
  ProductStatus,
} from '@/types/product.types';

// ─── Brands ───────────────────────────────────────────────────────────────────

export async function getBrands(pageNo = 0, pageSize = 20): Promise<ApiResponse<PageResponse<BrandResponse>>> {
  const res = await api.get<ApiResponse<PageResponse<BrandResponse>>>('/brands', { params: { pageNo, pageSize } });
  return res.data;
}

export async function getActiveBrands(): Promise<ApiResponse<BrandResponse[]>> {
  const res = await api.get<ApiResponse<BrandResponse[]>>('/brands/active');
  return res.data;
}

export async function getBrandById(id: number): Promise<ApiResponse<BrandResponse>> {
  const res = await api.get<ApiResponse<BrandResponse>>(`/brands/${id}`);
  return res.data;
}

export async function createBrand(data: BrandRequest): Promise<ApiResponse<BrandResponse>> {
  const res = await api.post<ApiResponse<BrandResponse>>('/brands', data);
  return res.data;
}

export async function updateBrand(id: number, data: BrandRequest): Promise<ApiResponse<BrandResponse>> {
  const res = await api.put<ApiResponse<BrandResponse>>(`/brands/${id}`, data);
  return res.data;
}

export async function deleteBrand(id: number): Promise<ApiResponse<void>> {
  const res = await api.delete<ApiResponse<void>>(`/brands/${id}`);
  return res.data;
}

// ─── Categories ───────────────────────────────────────────────────────────────

export async function getCategories(parentId?: number): Promise<ApiResponse<CategoryResponse[]>> {
  const res = await api.get<ApiResponse<CategoryResponse[]>>('/categories', {
    params: parentId ? { parentId } : {},
  });
  return res.data;
}

export async function getCategoryById(id: number): Promise<ApiResponse<CategoryResponse>> {
  const res = await api.get<ApiResponse<CategoryResponse>>(`/categories/${id}`);
  return res.data;
}

export async function createCategory(data: CategoryRequest): Promise<ApiResponse<CategoryResponse>> {
  const res = await api.post<ApiResponse<CategoryResponse>>('/categories', data);
  return res.data;
}

export async function updateCategory(id: number, data: CategoryRequest): Promise<ApiResponse<CategoryResponse>> {
  const res = await api.put<ApiResponse<CategoryResponse>>(`/categories/${id}`, data);
  return res.data;
}

export async function deleteCategory(id: number): Promise<ApiResponse<void>> {
  const res = await api.delete<ApiResponse<void>>(`/categories/${id}`);
  return res.data;
}

// ─── Products ─────────────────────────────────────────────────────────────────

export async function getProducts(
  pageNo = 0,
  pageSize = 10,
  brandId?: number,
  status?: ProductStatus,
  q?: string
): Promise<ApiResponse<PageResponse<ProductResponse>>> {
  const res = await api.get<ApiResponse<PageResponse<ProductResponse>>>('/products', {
    params: { pageNo, pageSize, brandId, status, q },
  });
  return res.data;
}

export async function getProductById(id: number): Promise<ApiResponse<ProductResponse>> {
  const res = await api.get<ApiResponse<ProductResponse>>(`/products/${id}`);
  return res.data;
}

export async function createProduct(data: ProductRequest): Promise<ApiResponse<ProductResponse>> {
  const res = await api.post<ApiResponse<ProductResponse>>('/products', data);
  return res.data;
}

export async function updateProduct(id: number, data: ProductRequest): Promise<ApiResponse<ProductResponse>> {
  const res = await api.put<ApiResponse<ProductResponse>>(`/products/${id}`, data);
  return res.data;
}

export async function deleteProduct(id: number): Promise<ApiResponse<void>> {
  const res = await api.delete<ApiResponse<void>>(`/products/${id}`);
  return res.data;
}
