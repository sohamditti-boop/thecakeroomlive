import { createClient } from '@supabase/supabase-js';
import * as dotenv from 'dotenv';

dotenv.config({ path: 'c:/Users/soham/Downloads/Kimi_Agent_CakeRoom/app/.env' });

const supabaseUrl = process.env.VITE_SUPABASE_URL;
const supabaseAnonKey = process.env.VITE_SUPABASE_ANON_KEY;

if (!supabaseUrl || !supabaseAnonKey) {
  console.error('Missing Supabase environment variables');
  process.exit(1);
}

const supabase = createClient(supabaseUrl, supabaseAnonKey);

async function checkCakes() {
  const { data, error } = await supabase.from('cakes').select('*').limit(1);
  if (error) {
    console.error('Error fetching cakes:', error.message);
  } else {
    console.log('Successfully fetched from cakes table:', data);
  }
}

checkCakes();
