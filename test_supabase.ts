import { createClient } from '@supabase/supabase-js';
import * as dotenv from 'dotenv';
import { dirname, join } from 'path';
import { fileURLToPath } from 'url';

const __dirname = dirname(fileURLToPath(import.meta.url));
dotenv.config({ path: join(__dirname, '.env') });

const supabaseUrl = process.env.VITE_SUPABASE_URL;
const supabaseAnonKey = process.env.VITE_SUPABASE_ANON_KEY;

if (!supabaseUrl || !supabaseAnonKey) {
  console.error('Missing Supabase environment variables');
  process.exit(1);
}

const supabase = createClient(supabaseUrl, supabaseAnonKey);

async function testFetch() {
  const category = 'theme-cakes';
  const subcategory = 'all'; // Let's test with 'all' first, which is what the user seems to have
  const searchQuery = '';
  const from = 0;
  const to = 19;

  let query = supabase
    .from('gallery_items')
    .select('id, name, price, image_url, category, subcategory, is_veg, weights, description, images, is_active')
    .eq('is_active', true)
    .order('created_at', { ascending: false })
    .range(from, to);

  if (category) {
    query = query.eq('category', category);
  }
  
  if (subcategory && subcategory !== 'all') {
    query = query.eq('subcategory', subcategory);
  }

  if (searchQuery.trim() !== '') {
    query = query.or(`name.ilike.%${searchQuery}%,tags.cs.{${searchQuery}}`);
  }

  const { data, error } = await query;
  if (error) {
    console.error('Error fetching:', error);
  } else {
    console.log(`Success! Fetched ${data.length} items`);
    if (data.length > 0) {
      console.log('Sample item:', data[0]);
    }
  }
}

testFetch();
