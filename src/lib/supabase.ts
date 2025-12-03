import { createClient } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

if (!supabaseUrl || !supabaseAnonKey) {
  throw new Error('Missing Supabase environment variables');
}

export const supabase = createClient(supabaseUrl, supabaseAnonKey);

export interface NuGetPackage {
  id?: string;
  package_name: string;
  version: string;
  filename: string;
  download_url?: string;
  description?: string;
  authors?: string;
  total_downloads?: number;
  vulnerabilities?: Vulnerability[];
  has_vulnerabilities?: boolean;
  last_checked?: string;
  created_at?: string;
  updated_at?: string;
}

export interface Vulnerability {
  severity: string;
  advisory_url: string;
  title?: string;
}
