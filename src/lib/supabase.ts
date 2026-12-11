import 'react-native-url-polyfill/auto';

import * as SecureStore from 'expo-secure-store';
import { createClient } from '@supabase/supabase-js';
import { AppState, Platform } from 'react-native';

import type { Database } from '../types/database.types';

// Expo Router can evaluate this module while generating the server route
// manifest. Never access browser storage during that server-side evaluation.
const webAuthStorage = {
    getItem: async (key: string): Promise<string | null> => {
        if (typeof window === 'undefined') return null;
        return window.localStorage.getItem(key);
    },
    setItem: async (key: string, value: string): Promise<void> => {
        if (typeof window === 'undefined') return;
        window.localStorage.setItem(key, value);
    },
    removeItem: async (key: string): Promise<void> => {
        if (typeof window === 'undefined') return;
        window.localStorage.removeItem(key);
    },
};

// Native: encrypted storage backed by Android Keystore / iOS Keychain.
// Web: localStorage in the browser, with a no-op fallback during SSR.
const authStorage =
    Platform.OS === 'web'
        ? webAuthStorage
        : {
              getItem: (key: string) => SecureStore.getItemAsync(key),
              setItem: (key: string, value: string) =>
                  SecureStore.setItemAsync(key, value),
              removeItem: (key: string) => SecureStore.deleteItemAsync(key),
          };

export const supabase = createClient<Database>(
    process.env.EXPO_PUBLIC_SUPABASE_URL!,
    process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY!,
    {
        auth: {
            storage: authStorage,
            flowType: 'pkce',
            autoRefreshToken: true,
            persistSession: true,
            detectSessionInUrl: false,
        },
    }
);

if (AppState.currentState === 'active') {
    supabase.auth.startAutoRefresh();
} else {
    supabase.auth.stopAutoRefresh();
}

AppState.addEventListener('change', (state) => {
    if (state === 'active') {
        supabase.auth.startAutoRefresh();
    } else {
        supabase.auth.stopAutoRefresh();
    }
});
