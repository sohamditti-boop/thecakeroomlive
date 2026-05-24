const { createClient } = require('@supabase/supabase-js');

const supabaseUrl = 'https://jxukiofahutvydmpfbkp.supabase.co';
const supabaseKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Imp4dWtpb2ZhaHV0dnlkbXBmYmtwIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzE1MDYwODIsImV4cCI6MjA4NzA4MjA4Mn0.l0EK5fYT9TsUbiip4UFqTqbCKSEGeNVqabWl2ebIsCQ';
const supabase = createClient(supabaseUrl, supabaseKey);

async function check() {
  const category = 'theme-cakes';
  const subcategory = 'all'; // Default when landing on Theme Cakes
  const searchQuery = '';
  const from = 0;
  const to = 19;

  let query = supabase
    .from('hidden_subcategories')
    .select('id')
    .order('id', { ascending: false })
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
    console.error("Supabase Error:", error);
    return;
  }
  console.log("Total items fetched successfully:", data.length);
  if (data.length > 0) {
    console.log("Sample item:", data[0].name, data[0].subcategory);
  }
}
check();
