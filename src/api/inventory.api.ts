import api from './axios';
import type { ApiResponse, PageResponse } from '@/types/api.types';
import type {
  InventoryRequest, InventoryResponse, InventoryStatus,
  WarehouseRequest, WarehouseResponse,
  StockRequest, StockResponse,
} from '@/types/inventory.types';

// ─── Inventory ────────────────────────────────────────────────────────────────

export async function getInventoryItems(
  pageNo = 0,
  pageSize = 10,
  status?: InventoryStatus
): Promise<ApiResponse<PageResponse<InventoryResponse>>> {
  const res = await api.get<ApiResponse<PageResponse<InventoryResponse>>>('/inventory', {
    params: { pageNo, pageSize, status },
  });
  return res.data;
}

export async function getInventoryItemById(id: number): Promise<ApiResponse<InventoryResponse>> {
  const res = await api.get<ApiResponse<InventoryResponse>>(`/inventory/${id}`);
  return res.data;
}

export async function createInventoryItem(data: InventoryRequest): Promise<ApiResponse<InventoryResponse>> {
  const res = await api.post<ApiResponse<InventoryResponse>>('/inventory', data);
  return res.data;
}

export async function updateInventoryItem(id: number, data: InventoryRequest): Promise<ApiResponse<InventoryResponse>> {
  const res = await api.put<ApiResponse<InventoryResponse>>(`/inventory/${id}`, data);
  return res.data;
}

export async function deleteInventoryItem(id: number): Promise<ApiResponse<void>> {
  const res = await api.delete<ApiResponse<void>>(`/inventory/${id}`);
  return res.data;
}

// ─── Warehouses ───────────────────────────────────────────────────────────────

export async function getWarehouses(): Promise<ApiResponse<WarehouseResponse[]>> {
  const res = await api.get<ApiResponse<WarehouseResponse[]>>('/warehouses');
  return res.data;
}

export async function getWarehouseById(id: number): Promise<ApiResponse<WarehouseResponse>> {
  const res = await api.get<ApiResponse<WarehouseResponse>>(`/warehouses/${id}`);
  return res.data;
}

export async function createWarehouse(data: WarehouseRequest): Promise<ApiResponse<WarehouseResponse>> {
  const res = await api.post<ApiResponse<WarehouseResponse>>('/warehouses', data);
  return res.data;
}

export async function updateWarehouse(id: number, data: WarehouseRequest): Promise<ApiResponse<WarehouseResponse>> {
  const res = await api.put<ApiResponse<WarehouseResponse>>(`/warehouses/${id}`, data);
  return res.data;
}

export async function deleteWarehouse(id: number): Promise<ApiResponse<void>> {
  const res = await api.delete<ApiResponse<void>>(`/warehouses/${id}`);
  return res.data;
}

// ─── Stock ────────────────────────────────────────────────────────────────────

export async function getStock(
  inventoryId?: number,
  pageNo = 0,
  pageSize = 20
): Promise<ApiResponse<PageResponse<StockResponse>>> {
  const res = await api.get<ApiResponse<PageResponse<StockResponse>>>('/stock', {
    params: { inventoryId, pageNo, pageSize },
  });
  return res.data;
}

export async function getStockById(id: number): Promise<ApiResponse<StockResponse>> {
  const res = await api.get<ApiResponse<StockResponse>>(`/stock/${id}`);
  return res.data;
}

export async function recordStockMovement(data: StockRequest): Promise<ApiResponse<StockResponse>> {
  const res = await api.post<ApiResponse<StockResponse>>('/stock', data);
  return res.data;
}

export async function updateStockMovement(id: number, data: StockRequest): Promise<ApiResponse<StockResponse>> {
  const res = await api.put<ApiResponse<StockResponse>>(`/stock/${id}`, data);
  return res.data;
}

export async function deleteStockMovement(id: number): Promise<ApiResponse<void>> {
  const res = await api.delete<ApiResponse<void>>(`/stock/${id}`);
  return res.data;
}
