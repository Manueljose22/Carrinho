import 'react-native-url-polyfill/auto';

import AsyncStorage from '@react-native-async-storage/async-storage';
import { createClient } from '@supabase/supabase-js';
import { AppState, Platform } from 'react-native';

import type { Database } from '../types/database.types';

// Expo Router may evaluate the Supabase client while generating the server
// route manifest. AsyncStorage's web implementation accesses window, which
// does not exist during that server-side evaluation.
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

const authStorage = Platform.OS === 'web' ? webAuthStorage : AsyncStorage;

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
