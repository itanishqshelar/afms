import { createClient } from '@supabase/supabase-js';

console.log('Supabase Config Debug:', {
    hasUrl: !!import.meta.env.VITE_SUPABASE_URL,
    urlStart: import.meta.env.VITE_SUPABASE_URL?.substring(0, 8),
    hasKey: !!import.meta.env.VITE_SUPABASE_ANON_KEY
});

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

if (!supabaseUrl || !supabaseAnonKey) {
    console.error('Supabase credentials MISSING. URL:', !!supabaseUrl, 'Key:', !!supabaseAnonKey);
    console.warn('Please check your .env file in the project root.');
}

export const supabase = createClient(
    supabaseUrl || 'https://placeholder.supabase.co',
    supabaseAnonKey || 'placeholder-key'
);

export default supabase;
