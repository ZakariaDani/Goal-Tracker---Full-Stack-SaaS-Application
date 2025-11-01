import axios from 'axios';

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001/api';

export async function exportToPDF(token: string): Promise<Blob> {
  const response = await axios.get(`${API_BASE_URL}/export/pdf`, {
    headers: {
      Authorization: `Bearer ${token}`,
    },
    responseType: 'blob',
  });
  return response.data;
}

export async function exportToCSV(token: string, type: 'goals' | 'deposits' = 'goals'): Promise<Blob> {
  const response = await axios.get(`${API_BASE_URL}/export/csv?type=${type}`, {
    headers: {
      Authorization: `Bearer ${token}`,
    },
    responseType: 'blob',
  });
  return response.data;
}

export function downloadFile(blob: Blob, filename: string) {
  const url = window.URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  window.URL.revokeObjectURL(url);
}

