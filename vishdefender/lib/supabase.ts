import 'react-native-url-polyfill/auto';
import { createClient } from '@supabase/supabase-js';
import * as SecureStore from 'expo-secure-store';
import { Database } from '../types/supabase.types';

// Use env vars if available, fallback to hardcoded (for dev builds)
const SUPABASE_URL = process.env.EXPO_PUBLIC_SUPABASE_URL || 'https://aqkoaxxietvmqimiivnf.supabase.co';
const SUPABASE_ANON_KEY = process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY || 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImFxa29heHhpZXR2bXFpbWlpdm5mIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzcxODA1NDUsImV4cCI6MjA5Mjc1NjU0NX0.dUNzbF17kbi-wTb6mLFxQJOSzq8Jzn2tDUoKhZsyanQ';

const ExpoSecureStoreAdapter = {
  getItem: (key: string) => {
    return SecureStore.getItemAsync(key);
  },
  setItem: (key: string, value: string) => {
    SecureStore.setItemAsync(key, value);
  },
  removeItem: (key: string) => {
    SecureStore.deleteItemAsync(key);
  },
};

export const supabase = createClient<Database>(SUPABASE_URL, SUPABASE_ANON_KEY, {
  auth: {
    storage: ExpoSecureStoreAdapter as any,
    autoRefreshToken: true,
    persistSession: true,
    detectSessionInUrl: false,
  },
});
