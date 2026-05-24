const { createClient } = require('@supabase/supabase-js');

const supabaseUrl = 'https://jxukiofahutvydmpfbkp.supabase.co';
const supabaseKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Imp4dWtpb2ZhaHV0dnlkbXBmYmtwIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzE1MDYwODIsImV4cCI6MjA4NzA4MjA4Mn0.l0EK5fYT9TsUbiip4UFqTqbCKSEGeNVqabWl2ebIsCQ';
const supabase = createClient(supabaseUrl, supabaseKey);

async function check() {
  const { data, error } = await supabase
    .from('gallery_items')
    .select('*')
    .order('created_at', { ascending: false });

  if (error) {
    console.error(error);
    return;
  }

  const products = data.map((item) => ({
    id: item.id,
    name: item.name || 'Untitled',
    price: 0,
    originalPrice: 0,
    image: item.image_url,
    category: item.category,
    subcategory: item.subcategory,
    tags: [],
    isVeg: item.is_veg
  }));

  const selectedCategory = 'theme-cakes';
  const activeSubcategory = 'all';

  let filtered = products.filter(p => p.category === selectedCategory);

  if (activeSubcategory !== 'all') {
    filtered = filtered.filter(p => p.subcategory === activeSubcategory);
  }

  console.log("Filtered length:", filtered.length);
}
check();
