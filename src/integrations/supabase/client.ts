import { createClient } from '@supabase/supabase-js'

const supabaseUrl =
  import.meta.env.VITE_SUPABASE_URL ||
  'https://dsgssvmazrvdvxqdlfxh.supabase.co'

const supabaseAnonKey =
  import.meta.env.VITE_SUPABASE_ANON_KEY ||
  'sb_publishable_B94KmBPj7r1Coisyu2j68Q_OFuPM2z4'

export const supabase = createClient(supabaseUrl, supabaseAnonKey)
