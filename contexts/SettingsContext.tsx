import createContextHook from '@nkzw/create-context-hook';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useQuery, useMutation } from '@tanstack/react-query';
import { useState, useEffect } from 'react';
import { useColorScheme } from 'react-native';
import type { BusinessSettings } from '@/types/invoice';

const SETTINGS_STORAGE_KEY = '@business_settings';
const THEME_STORAGE_KEY = '@theme_preference';

const DEFAULT_SETTINGS: BusinessSettings = {
  companyName: 'Your Company',
  companyEmail: 'hello@company.com',
  companyPhone: '+1 (555) 000-0000',
  companyAddress: '123 Business St, Suite 100\nCity, State 12345',
  currency: 'USD',
  taxLabel: 'Tax',
  primaryColor: '#2563eb',
};

async function loadSettings(): Promise<BusinessSettings> {
  try {
    const stored = await AsyncStorage.getItem(SETTINGS_STORAGE_KEY);
    return stored ? JSON.parse(stored) : DEFAULT_SETTINGS;
  } catch (error) {
    console.error('Error loading settings:', error);
    return DEFAULT_SETTINGS;
  }
}

async function saveSettings(settings: BusinessSettings): Promise<BusinessSettings> {
  try {
    await AsyncStorage.setItem(SETTINGS_STORAGE_KEY, JSON.stringify(settings));
    return settings;
  } catch (error) {
    console.error('Error saving settings:', error);
    throw error;
  }
}

async function loadThemePreference(): Promise<'light' | 'dark' | 'system'> {
  try {
    const stored = await AsyncStorage.getItem(THEME_STORAGE_KEY);
    return (stored as 'light' | 'dark' | 'system') || 'system';
  } catch (error) {
    console.error('Error loading theme:', error);
    return 'system';
  }
}

async function saveThemePreference(theme: 'light' | 'dark' | 'system'): Promise<'light' | 'dark' | 'system'> {
  try {
    await AsyncStorage.setItem(THEME_STORAGE_KEY, theme);
    return theme;
  } catch (error) {
    console.error('Error saving theme:', error);
    throw error;
  }
}

export const [SettingsProvider, useSettings] = createContextHook(() => {
  const systemColorScheme = useColorScheme();
  const [settings, setSettings] = useState<BusinessSettings>(DEFAULT_SETTINGS);
  const [themePreference, setThemePreference] = useState<'light' | 'dark' | 'system'>('system');

  const settingsQuery = useQuery({
    queryKey: ['business_settings'],
    queryFn: loadSettings,
  });

  const themeQuery = useQuery({
    queryKey: ['theme_preference'],
    queryFn: loadThemePreference,
  });

  const saveMutation = useMutation({
    mutationFn: saveSettings,
    onSuccess: (data) => {
      setSettings(data);
    },
  });

  const themeMutation = useMutation({
    mutationFn: saveThemePreference,
    onSuccess: (data) => {
      setThemePreference(data);
    },
  });

  useEffect(() => {
    if (settingsQuery.data) {
      setSettings(settingsQuery.data);
    }
  }, [settingsQuery.data]);

  useEffect(() => {
    if (themeQuery.data) {
      setThemePreference(themeQuery.data);
    }
  }, [themeQuery.data]);

  const updateSettings = (updates: Partial<BusinessSettings>) => {
    const updated = { ...settings, ...updates };
    setSettings(updated);
    saveMutation.mutate(updated);
  };

  const updateTheme = (theme: 'light' | 'dark' | 'system') => {
    setThemePreference(theme);
    themeMutation.mutate(theme);
  };

  const isDark = themePreference === 'system' 
    ? systemColorScheme === 'dark' 
    : themePreference === 'dark';

  return {
    settings,
    updateSettings,
    themePreference,
    updateTheme,
    isDark,
    isLoading: settingsQuery.isLoading || themeQuery.isLoading,
  };
});
