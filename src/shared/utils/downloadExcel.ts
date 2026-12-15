import { apiClient } from '@/shared/config/api.config';

/** Downloads an Excel file from the backend, named as the backend names it. */
export const downloadExcel = async (url: string, fallbackFileName: string) => {
  const response = await apiClient.get<Blob>(url, { responseType: 'blob' });
  const disposition = String(response.headers['content-disposition'] ?? '');
  const fileName =
    /filename="([^"]+)"/.exec(disposition)?.[1] ?? fallbackFileName;
  const objectUrl = URL.createObjectURL(response.data);
  const link = document.createElement('a');
  link.href = objectUrl;
  link.download = fileName;
  link.click();
  window.setTimeout(() => URL.revokeObjectURL(objectUrl), 60_000);
};
