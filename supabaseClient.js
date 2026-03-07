import { createClient } from '@supabase/supabase-js';

// Ce code va chercher automatiquement tes deux clés dans le fichier .env.local
const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

// On crée la connexion
export const supabase = createClient(supabaseUrl, supabaseAnonKey);