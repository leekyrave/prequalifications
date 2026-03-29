import { api } from './index';
 
export const getResult = (id: string) =>
  api.get(`/api/result/${id}`);
 
export const getAllResults = () =>
  api.get('/api/result');
 
export const updateResult = (id: string, data: Record<string, unknown>) =>
  api.patch(`/api/result/${id}`, data);
 
export const approveResult = (id: string) =>
  api.patch(`/api/result/approve/${id}`);
 
export const exportResult = (id: string) =>
  api.get(`/api/result/${id}/export`);
 
export const deleteResult = (id: string) =>
  api.delete(`/api/result/${id}`);
 