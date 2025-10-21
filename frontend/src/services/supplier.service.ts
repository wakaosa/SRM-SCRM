import api from './api';
import { Supplier, ApiResponse } from '../types';

export const supplierService = {
  async getAll(params?: {
    page?: number;
    limit?: number;
    category?: string;
    status?: string;
    search?: string;
  }): Promise<ApiResponse<Supplier[]>> {
    const response = await api.get('/suppliers', { params });
    return response.data;
  },

  async getById(id: string): Promise<ApiResponse<Supplier>> {
    const response = await api.get(`/suppliers/${id}`);
    return response.data;
  },

  async create(data: Partial<Supplier>): Promise<ApiResponse<Supplier>> {
    const response = await api.post('/suppliers', data);
    return response.data;
  },

  async update(id: string, data: Partial<Supplier>): Promise<ApiResponse<Supplier>> {
    const response = await api.put(`/suppliers/${id}`, data);
    return response.data;
  },

  async delete(id: string): Promise<ApiResponse<void>> {
    const response = await api.delete(`/suppliers/${id}`);
    return response.data;
  },

  async getPerformance(id: string, params?: {
    startDate?: string;
    endDate?: string;
  }): Promise<ApiResponse<any>> {
    const response = await api.get(`/suppliers/${id}/performance`, { params });
    return response.data;
  },
};
