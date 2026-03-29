import { api } from './index';
 
export const uploadFile = (
  formData: FormData,
  onUploadProgress?: (percent: number) => void
) =>
  api.post('/api/upload', formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
    onUploadProgress: (e) => {
      const percent = Math.round((e.loaded * 100) / (e.total ?? 1));
      onUploadProgress?.(percent);
    },
  }
);
 