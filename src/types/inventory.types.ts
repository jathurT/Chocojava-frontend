export type InventoryStatus = 'IN_STOCK' | 'LOW_STOCK' | 'OUT_OF_STOCK' | 'DISCONTINUED';
export type StockType = 'INBOUND' | 'OUTBOUND' | 'ADJUSTMENT' | 'RETURN' | 'DAMAGED';

export interface InventoryRequest {
  productId: number;
  warehouseId?: number;
  quantity: number;
  reorderPoint?: number;
  reorderQuantity?: number;
  userId?: number;
}

export interface InventoryResponse {
  id: number;
  productId: number;
  warehouseId?: number;
  quantity: number;
  reorderPoint?: number;
  reorderQuantity?: number;
  inventoryStatus: InventoryStatus;
  product?: {
    id: number;
    name: string;
    sku?: string;
    unitPrice: number;
    currency: string;
    status: string;
  };
  user?: {
    id: number;
    userName: string;
    email: string;
  };
  createdAt: string;
  updatedAt: string;
}

export interface WarehouseRequest {
  name: string;
  code: string;
  city?: string;
  state?: string;
  country?: string;
  zipCode?: string;
  capacity?: number;
  managerId?: number;
  isActive?: boolean;
}

export interface WarehouseResponse {
  id: number;
  name: string;
  code: string;
  city?: string;
  state?: string;
  country?: string;
  zipCode?: string;
  capacity?: number;
  managerId?: number;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface StockRequest {
  inventoryId: number;
  quantity: number;
  stockType: StockType;
  reason?: string;
  referenceNumber?: string;
  notes?: string;
  createdBy?: number;
}

export interface StockResponse {
  id: number;
  inventoryId: number;
  quantity: number;
  stockType: StockType;
  reason?: string;
  referenceNumber?: string;
  notes?: string;
  createdBy?: number;
  createdAt: string;
}
