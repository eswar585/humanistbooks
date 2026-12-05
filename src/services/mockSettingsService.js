import { defaultSettings } from '../data/defaultSettings';
import { STORAGE_KEYS } from './storageKeys';

export const mockSettingsService = {
  getSettings() {
    try {
      const raw = localStorage.getItem(STORAGE_KEYS.SETTINGS);
      if (!raw) {
        localStorage.setItem(STORAGE_KEYS.SETTINGS, JSON.stringify(defaultSettings));
        return { ...defaultSettings };
      }
      return { ...defaultSettings, ...JSON.parse(raw) };
    } catch {
      return { ...defaultSettings };
    }
  },

  saveSettings(newSettings) {
    const merged = {
      ...this.getSettings(),
      ...newSettings,
      deliveryCharge: Math.max(0, Number(newSettings.deliveryCharge) || 0),
    };
    localStorage.setItem(STORAGE_KEYS.SETTINGS, JSON.stringify(merged));
    return merged;
  },

  resetSettings() {
    localStorage.setItem(STORAGE_KEYS.SETTINGS, JSON.stringify(defaultSettings));
    return { ...defaultSettings };
  },
};
