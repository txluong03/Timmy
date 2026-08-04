import { api } from './api';
import { AppConfigMap } from '@/types';

export async function fetchAppConfig(): Promise<AppConfigMap> {
  const res = await api.get('/config');
  return res.data.data;
}

export async function updateAppConfig(key: string, value: string): Promise<void> {
  await api.put(`/config/${key}`, { value });
}
