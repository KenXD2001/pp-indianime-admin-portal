import apiClient from './api';

interface ApiResponse<T> {
  data: T;
  timestamp: string;
  path: string;
}

export interface UploadResult {
  url: string;
  key: string;
  filename: string;
  size: number;
  mimetype: string;
}

export interface PresignedUrlResult {
  uploadUrl: string;
  key: string;
  publicUrl: string;
  expiresAt: string;
}

export const uploadsService = {
  async requestPresignedUrl(
    folder: string,
    filename: string,
    contentType: string,
    expiresIn?: number,
  ): Promise<PresignedUrlResult> {
    const response = await apiClient.post<ApiResponse<PresignedUrlResult>>(
      '/api/v1/uploads/presign',
      { folder, filename, contentType, expiresIn },
    );
    return response.data.data;
  },

  async uploadViaPresignedUrl(presignedUrl: string, file: File): Promise<void> {
    await fetch(presignedUrl, {
      method: 'PUT',
      headers: { 'Content-Type': file.type },
      body: file,
    });
  },

  async uploadFile(file: File, folder: string): Promise<UploadResult> {
    const formData = new FormData();
    formData.append('file', file);
    const response = await apiClient.post<ApiResponse<UploadResult>>(
      `/api/v1/uploads/${folder}`,
      formData,
      { headers: { 'Content-Type': 'multipart/form-data' } },
    );
    return response.data.data;
  },

  async uploadMultiple(files: File[], folder: string): Promise<UploadResult[]> {
    const formData = new FormData();
    files.forEach((file) => formData.append('files', file));
    const response = await apiClient.post<ApiResponse<UploadResult[]>>(
      `/api/v1/uploads/${folder}/multiple`,
      formData,
      { headers: { 'Content-Type': 'multipart/form-data' } },
    );
    return response.data.data;
  },

  async deleteFile(url: string): Promise<{ deleted: boolean }> {
    const response = await apiClient.delete<ApiResponse<{ deleted: boolean }>>('/api/v1/uploads', {
      data: { url },
    });
    return response.data.data;
  },
};
