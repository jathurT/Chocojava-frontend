export interface BrandRequest {
  name: string;
  description?: string;
  webSiteLink?: string;
  country?: string;
  logoKey?: string;
  isActive?: boolean;
}

export interface BrandResponse {
  id: number;
  name: string;
  description?: string;
  webSiteLink?: string;
  country?: string;
  logoKey?: string;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface CategoryRequest {
  name: string;
  description?: string;
  active?: boolean;
  imageKey?: string;
  parentCategoryId?: number;
}

export interface CategoryResponse {
  id: number;
  name: string;
  description?: string;
  active: boolean;
  imageKey?: string;
  parentCategoryId?: number;
  parentCategoryName?: string;
  createdAt: string;
  updatedAt: string;
}

export type ProductStatus = 'ACTIVE' | 'INACTIVE' | 'DISCONTINUED';
export type ProductCurrency = 'USD' | 'EUR' | 'GBP' | 'LKR';
export type UnitOfMeasure = 'KG' | 'GRAM' | 'LITRE' | 'MILLILITRE' | 'PIECE' | 'BOX' | 'PACK';

export interface ProductRequest {
  name: string;
  sku?: string;
  description?: string;
  unitPrice: number;
  currency: ProductCurrency;
  uomPrice: UnitOfMeasure;
  discount?: number;
  taxRate?: number;
  weight?: number;
  length?: number;
  width?: number;
  height?: number;
  imageKey?: string;
  status: ProductStatus;
  pressable?: boolean;
  brandId: number;
  categoryIds?: number[];
}

export interface ProductResponse {
  id: number;
  name: string;
  sku?: string;
  description?: string;
  unitPrice: number;
  currency: ProductCurrency;
  uomPrice: UnitOfMeasure;
  discount?: number;
  taxRate?: number;
  weight?: number;
  length?: number;
  width?: number;
  height?: number;
  imageKey?: string;
  status: ProductStatus;
  pressable: boolean;
  brand: BrandResponse;
  categories: CategoryResponse[];
  createdAt: string;
  updatedAt: string;
}
