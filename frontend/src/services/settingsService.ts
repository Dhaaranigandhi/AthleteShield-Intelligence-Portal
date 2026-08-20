import api from './api';
import { SystemSetting } from '../types';

export const settingsService = {
  getSettings: async (category?: string): Promise<SystemSetting[]> => {
    const response = await api.get<SystemSetting[]>('/settings', { params: { category } });
    return response.data;
  },

  updateSettings: async (settings_dict: Record<string, string>): Promise<any> => {
    const response = await api.patch('/settings', settings_dict);
    return response.data;
  },

  getSystemInfo: async (): Promise<any> => {
    const response = await api.get('/settings/system-info');
    return response.data;
  }
};
